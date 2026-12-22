const User = require('../models/User')
const Admin = require('../models/Admin')
const generateToken = require('../utils/generateToken')
const { isValidPhone, samePhone } = require('../utils/phone')

// POST /api/auth/register  (user signup)
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, dob } = req.body

    // Phone number is compulsory: it's what lets a user reset a forgotten password.
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'A valid phone number is required (10 to 15 digits)' })
    }

    const exists = await User.findOne({ email: email?.toLowerCase() })
    if (exists) return res.status(400).json({ message: 'An account with this email already exists' })

    // Password hashing happens automatically in User.js via the pre('save') hook
    const user = await User.create({ name, email, password, phone: phone.trim(), dob })
    const token = generateToken({ id: user._id, name: user.name, email: user.email, role: 'user' })
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: 'user' } })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// POST /api/auth/login  (user login)
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: email?.toLowerCase() })
    // Same error for "no such user" and "wrong password" on purpose,
    // so an attacker can't tell which emails are registered.
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    const token = generateToken({ id: user._id, name: user.name, email: user.email, role: 'user' })
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: 'user' } })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// POST /api/auth/admin-login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body
    const admin = await Admin.findOne({ email: email?.toLowerCase() })
    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    const token = generateToken({ id: admin._id, name: admin.name, email: admin.email, role: admin.role })
    res.json({ token, user: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// POST /api/auth/register-admin  (superadmin only, see adminRoutes/authRoutes)
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body
    const exists = await Admin.findOne({ email: email?.toLowerCase() })
    if (exists) return res.status(400).json({ message: 'An admin with this email already exists' })

    const admin = await Admin.create({ name, email, password, role: 'admin' })
    res.status(201).json({ id: admin._id, name: admin.name, email: admin.email, role: admin.role })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// GET /api/auth/me  (whoever the token belongs to)
exports.getMe = async (req, res) => {
  res.json(req.user)
}

// --- Forgot password -------------------------------------------------------
// There is no email service (SMTP) in this project, so a reset link can't be
// emailed. Instead the user proves who they are by entering the email AND the
// phone number they registered with, then picks a new password straight away.
// This is weaker than an emailed link (anyone who knows both details could
// reset the password), so attempts are rate-limited below.

const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const resetAttempts = new Map() // email -> { count, resetAt }  (kept in memory, cleared on restart)

function tooManyAttempts(key) {
  const now = Date.now()
  const entry = resetAttempts.get(key)
  if (!entry || entry.resetAt < now) {
    resetAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > MAX_ATTEMPTS
}

// POST /api/auth/forgot-password   body: { email, phone, newPassword }
exports.forgotPassword = async (req, res) => {
  try {
    const { email, phone, newPassword } = req.body
    if (!email || !phone || !newPassword) {
      return res.status(400).json({ message: 'Email, phone number and a new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' })
    }

    const key = email.toLowerCase()
    if (tooManyAttempts(key)) {
      return res.status(429).json({ message: 'Too many attempts. Please try again in 15 minutes.' })
    }

    const user = await User.findOne({ email: key })

    // One shared message for "no such email" and "wrong phone", so this
    // endpoint can't be used to find out which emails are registered.
    if (!user || !samePhone(user.phone, phone)) {
      return res.status(400).json({ message: "Those details don't match any account. Check your email and the phone number you registered with." })
    }

    user.password = newPassword // re-hashed by the pre('save') hook in User.js
    await user.save()
    resetAttempts.delete(key)

    res.json({ message: 'Password updated. You can log in with your new password now.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
