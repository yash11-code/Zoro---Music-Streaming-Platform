const User = require('../models/User')
const generateToken = require('../utils/generateToken')
const { isValidPhone } = require('../utils/phone')

// GET /api/users/me
exports.getProfile = async (req, res) => {
  try {
    // req.user.id comes from the verified JWT (see middleware/auth.js)
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// PUT /api/users/me
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    const { name, email, phone, dob, password, currentPassword } = req.body

    // Changing the email or password is treated as sensitive, so we require
    // the current password to confirm it's really the account owner typing.
    if ((email && email.toLowerCase() !== user.email) || password) {
      if (!currentPassword || !(await user.matchPassword(currentPassword))) {
        return res.status(401).json({ message: 'Current password is incorrect' })
      }
    }

    if (email && email.toLowerCase() !== user.email) {
      const taken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } })
      if (taken) return res.status(400).json({ message: 'That email is already in use' })
      user.email = email
    }

    if (name) user.name = name
    if (phone !== undefined) {
      if (!isValidPhone(phone)) {
        return res.status(400).json({ message: 'A valid phone number is required (10 to 15 digits)' })
      }
      user.phone = phone.trim()
    }
    if (dob) user.dob = dob
    if (password) user.password = password // pre('save') hook in User.js re-hashes it

    await user.save()

    // The old token still has the old name/email baked in, so issue a fresh one.
    const token = generateToken({ id: user._id, name: user.name, email: user.email, role: 'user' })
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: 'user', phone: user.phone, dob: user.dob },
    })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
