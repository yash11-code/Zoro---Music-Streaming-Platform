const express = require('express')
const router = express.Router()
const {
  registerUser, loginUser, loginAdmin, registerAdmin, getMe, forgotPassword,
} = require('../controllers/authController')
const { protect, superAdminOnly } = require('../middleware/auth')

router.post('/register', registerUser)
router.post('/login', loginUser)
router.post('/admin-login', loginAdmin)
router.post('/register-admin', protect, superAdminOnly, registerAdmin)
router.post('/forgot-password', forgotPassword)
router.get('/me', protect, getMe)

module.exports = router
