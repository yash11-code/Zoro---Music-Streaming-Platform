const User = require('../models/User')
const Admin = require('../models/Admin')
const Song = require('../models/Song')

// Users and admins live in different collections, and both can like songs,
// so pick the right model from the role stored in the login token.
const accountModel = (req) => (req.user.role === 'user' ? User : Admin)

// GET /api/liked  -> the logged-in account's liked songs, most recently liked first
exports.getLiked = async (req, res) => {
  try {
    const account = await accountModel(req).findById(req.user.id).populate('likedSongs')
    if (!account) return res.status(404).json({ message: 'Account not found' })
    res.json([...account.likedSongs].reverse())
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// POST /api/liked/:songId
exports.likeSong = async (req, res) => {
  try {
    const { songId } = req.params
    if (!(await Song.exists({ _id: songId }))) return res.status(404).json({ message: 'Song not found' })

    // $addToSet only adds the id if it isn't already there, so liking twice is harmless
    await accountModel(req).findByIdAndUpdate(req.user.id, { $addToSet: { likedSongs: songId } })
    res.json({ message: 'Added to Liked Songs' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid song id' })
  }
}

// DELETE /api/liked/:songId
exports.unlikeSong = async (req, res) => {
  try {
    await accountModel(req).findByIdAndUpdate(req.user.id, { $pull: { likedSongs: req.params.songId } })
    res.json({ message: 'Removed from Liked Songs' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid song id' })
  }
}
