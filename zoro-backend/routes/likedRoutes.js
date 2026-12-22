const express = require('express')
const router = express.Router()
const { getLiked, likeSong, unlikeSong } = require('../controllers/likedController')
const { protect } = require('../middleware/auth')

// Any logged-in account (user or admin) manages its own liked songs.
router.get('/', protect, getLiked)
router.post('/:songId', protect, likeSong)
router.delete('/:songId', protect, unlikeSong)

module.exports = router
