const Playlist = require('../models/Playlist')

// Removes duplicates and empty values from a list of song ids sent by the client
const cleanIds = (ids) => [...new Set([].concat(ids || []).filter(Boolean))]

const TYPES = ['playlist', 'album']

// GET /api/playlists            -> playlists and albums together
// GET /api/playlists?type=album -> albums only  (or ?type=playlist)
exports.getPlaylists = async (req, res) => {
  try {
    const filter = {}
    if (req.query.type === 'album') filter.type = 'album'
    // Anything that isn't an album counts as a playlist. This also covers
    // older documents saved before the `type` field existed.
    if (req.query.type === 'playlist') filter.type = { $ne: 'album' }

    // populate('songs') swaps the stored song ids for the full song documents
    const playlists = await Playlist.find(filter).populate('songs').sort({ createdAt: -1 })
    res.json(playlists)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// GET /api/playlists/:id
exports.getPlaylistById = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate('songs')
    if (!playlist) return res.status(404).json({ message: 'Not found' })
    res.json(playlist)
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' })
  }
}

// POST /api/playlists  (admin only)  body: { type, name, description, artist, songs: [ids] }
exports.createPlaylist = async (req, res) => {
  try {
    const { type, name, description, artist, songs } = req.body
    if (type !== undefined && !TYPES.includes(type)) {
      return res.status(400).json({ message: 'Type must be "playlist" or "album"' })
    }

    const playlist = await Playlist.create({
      type: type || 'playlist',
      name,
      description,
      artist: type === 'album' ? artist : '',
      songs: cleanIds(songs),
      createdBy: req.user.id,
    })
    await playlist.populate('songs')
    res.status(201).json(playlist)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// PUT /api/playlists/:id  (admin only)
exports.updatePlaylist = async (req, res) => {
  try {
    const { type, name, description, artist, songs } = req.body
    if (type !== undefined && !TYPES.includes(type)) {
      return res.status(400).json({ message: 'Type must be "playlist" or "album"' })
    }

    const updates = {}
    if (type !== undefined) updates.type = type
    if (name !== undefined) updates.name = name
    if (description !== undefined) updates.description = description
    if (artist !== undefined) updates.artist = artist
    if (songs !== undefined) updates.songs = cleanIds(songs)
    if (type === 'playlist') updates.artist = '' // an artist only belongs on albums

    const playlist = await Playlist.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('songs')
    if (!playlist) return res.status(404).json({ message: 'Not found' })
    res.json(playlist)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// DELETE /api/playlists/:id  (admin only)
exports.deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findByIdAndDelete(req.params.id)
    if (!playlist) return res.status(404).json({ message: 'Not found' })
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' })
  }
}
