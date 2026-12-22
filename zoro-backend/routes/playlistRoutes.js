const express = require('express')
const router = express.Router()
const {
  getPlaylists, getPlaylistById, createPlaylist, updatePlaylist, deletePlaylist,
} = require('../controllers/playlistController')
const { protect, adminOnly } = require('../middleware/auth')

// Everyone can see the default playlists. Only admins can change them.
router.get('/', getPlaylists)
router.get('/:id', getPlaylistById)

router.post('/', protect, adminOnly, createPlaylist)
router.put('/:id', protect, adminOnly, updatePlaylist)
router.delete('/:id', protect, adminOnly, deletePlaylist)

module.exports = router
