const express = require('express')
const router = express.Router()
const {
  getProfile, updateProfile, getUsers, deleteUser, getAdmins, deleteAdmin,
} = require('../controllers/adminController')
const { registerAdmin } = require('../controllers/authController')
const { protect, adminOnly, superAdminOnly } = require('../middleware/auth')

// Every route here needs a valid token belonging to an admin or superadmin.
router.use(protect, adminOnly)

router.get('/me', getProfile)
router.put('/me', updateProfile)

router.get('/users', getUsers)
router.delete('/users/:id', deleteUser)

router.get('/admins', getAdmins)
// Creating a new admin needs the stronger superAdminOnly check, layered on
// top of the adminOnly check already applied to the whole router above.
// The same action is also reachable at POST /api/auth/register-admin.
router.post('/admins', superAdminOnly, registerAdmin)
router.delete('/admins/:id', superAdminOnly, deleteAdmin)

module.exports = router
