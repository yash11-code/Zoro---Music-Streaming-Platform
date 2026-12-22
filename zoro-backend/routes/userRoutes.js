const express = require('express')
const router = express.Router()
const { getProfile, updateProfile } = require('../controllers/userController')
const { protect } = require('../middleware/auth')

// Every route here requires a valid token, and only ever acts on the
// logged-in user's own document (req.user.id) - never an id from the URL,
// so one user can't edit another user's account.
router.get('/me', protect, getProfile)
router.put('/me', protect, updateProfile)

module.exports = router
