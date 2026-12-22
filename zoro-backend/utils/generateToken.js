const jwt = require('jsonwebtoken')

// Everything the app needs to know about who's logged in is embedded directly
// in the token (id, name, email, role). This keeps the middleware simple: it
// only has to verify the signature, not hit the database on every request.
// Trade-off: if a user's name/role changes, they must log in again to see it
// reflected in the token. Fine for a mini project.
function generateToken({ id, name, email, role }) {
  return jwt.sign({ id, name, email, role }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

module.exports = generateToken
