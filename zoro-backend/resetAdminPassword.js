// Resets an admin's (or superadmin's) password directly in the database.
//
// Usage:
//   node resetAdminPassword.js <admin-email> <new-password>
// Example:
//   node resetAdminPassword.js admin@zoro.com MyNewPass123
//
// Run this on the machine that hosts the database. Anyone who can run it
// can take over an admin account, so keep it out of any public deployment.
require('dotenv').config()
const mongoose = require('mongoose')
const Admin = require('./models/Admin')

async function main() {
  const [email, newPassword] = process.argv.slice(2)

  if (!email || !newPassword) {
    console.log('Usage: node resetAdminPassword.js <admin-email> <new-password>')
    process.exit(1)
  }
  if (newPassword.length < 6) {
    console.log('Password must be at least 6 characters.')
    process.exit(1)
  }

  await mongoose.connect(process.env.MONGO_URI)

  const admin = await Admin.findOne({ email: email.toLowerCase() })
  if (!admin) {
    console.log(`No admin found with email: ${email}`)
    await mongoose.disconnect()
    process.exit(1)
  }

  // Must use .save() (not updateOne) so the pre('save') hook in Admin.js hashes the password.
  admin.password = newPassword
  await admin.save()

  console.log(`Password updated for ${admin.email} (${admin.role}). You can log in now.`)
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
