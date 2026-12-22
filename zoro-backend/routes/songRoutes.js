const express = require('express')
const router = express.Router()
const {
  getSongs, getSongById, createSong, updateSong, deleteSong,
} = require('../controllers/songController')
const { protect, adminOnly } = require('../middleware/auth')
const upload = require('../middleware/upload')

// Accepts an "audio" file and an optional "cover" image alongside the text fields.
const songFiles = upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }])

// Anyone (logged in or not) can browse and search songs.
router.get('/', getSongs)
router.get('/:id', getSongById)

// Only logged-in admins can add, edit or remove songs.
router.post('/', protect, adminOnly, songFiles, createSong)
router.put('/:id', protect, adminOnly, songFiles, updateSong)
router.delete('/:id', protect, adminOnly, deleteSong)

module.exports = router
