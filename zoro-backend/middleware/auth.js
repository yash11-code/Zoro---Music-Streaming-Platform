const jwt = require('jsonwebtoken')

// Reads "Authorization: Bearer <token>", verifies it, and attaches the
// decoded payload to req.user. Any route that needs a logged-in user goes
// through this first.
function protect(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' })
  }
  const token = header.split(' ')[1]
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET) // { id, name, email, role }
    next()
  } catch (err) {
    res.status(401).json({ message: 'Not authorized, token invalid or expired' })
  }
}

// Must run AFTER protect(). Only lets admins/superadmins through.
function adminOnly(req, res, next) {
  if (req.user?.role === 'admin' || req.user?.role === 'superadmin') return next()
  res.status(403).json({ message: 'Admin access required' })
}

// Must run AFTER protect(). Only the superadmin can add other admins.
function superAdminOnly(req, res, next) {
  if (req.user?.role === 'superadmin') return next()
  res.status(403).json({ message: 'Superadmin access required' })
}

module.exports = { protect, adminOnly, superAdminOnly }
