const Admin = require('../models/Admin')
const User = require('../models/User')
const generateToken = require('../utils/generateToken')

// ---- An admin managing their own account ----

// GET /api/admin/me
exports.getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password')
    if (!admin) return res.status(404).json({ message: 'Admin not found' })
    res.json(admin)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// PUT /api/admin/me
exports.updateProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id)
    if (!admin) return res.status(404).json({ message: 'Admin not found' })

    const { name, email, password, currentPassword } = req.body

    // role is deliberately ignored here - an admin can never promote themselves
    if ((email && email.toLowerCase() !== admin.email) || password) {
      if (!currentPassword || !(await admin.matchPassword(currentPassword))) {
        return res.status(401).json({ message: 'Current password is incorrect' })
      }
    }

    if (email && email.toLowerCase() !== admin.email) {
      const taken = await Admin.findOne({ email: email.toLowerCase(), _id: { $ne: admin._id } })
      if (taken) return res.status(400).json({ message: 'That email is already in use' })
      admin.email = email
    }

    if (name) admin.name = name
    if (password) admin.password = password // re-hashed by the pre('save') hook

    await admin.save()

    const token = generateToken({ id: admin._id, name: admin.name, email: admin.email, role: admin.role })
    res.json({ token, user: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// ---- Managing other accounts (Admin panel pages) ----

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ message: 'User deleted' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid user id' })
  }
}

// GET /api/admin/admins  (any admin can view the list)
exports.getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select('-password').sort({ createdAt: -1 })
    res.json(admins)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// DELETE /api/admin/admins/:id  (superadmin only, see adminRoutes)
exports.deleteAdmin = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: "You can't remove your own account" })
    }

    const admin = await Admin.findById(req.params.id)
    if (!admin) return res.status(404).json({ message: 'Admin not found' })

    if (admin.role === 'superadmin') {
      return res.status(400).json({ message: 'A superadmin account cannot be removed from here' })
    }

    await admin.deleteOne()
    res.json({ message: 'Admin removed' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid admin id' })
  }
}
