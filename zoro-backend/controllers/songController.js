const fs = require('fs')
const path = require('path')
const Song = require('../models/Song')
const Playlist = require('../models/Playlist')
const User = require('../models/User')
const Admin = require('../models/Admin')

// Escape special regex characters so user search text can't break the query
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Deletes an uploaded file from disk if the given URL points at our own
// /uploads folder. Ignores anything else (external URLs) and ignores a
// missing file instead of throwing, since the DB record is what matters.
function deleteUploadedFile(fileUrl) {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return
  const fullPath = path.join(__dirname, '..', fileUrl)
  fs.unlink(fullPath, () => {}) // fire-and-forget; errors (e.g. already gone) are fine to ignore
}

// GET /api/songs?query=night&mood=chill
exports.getSongs = async (req, res) => {
  try {
    const { query, mood } = req.query
    const filter = {}

    if (query) {
      const regex = new RegExp(escapeRegex(query), 'i')
      filter.$or = [{ title: regex }, { artist: regex }, { album: regex }]
    }
    if (mood) filter.mood = mood.toLowerCase()

    const songs = await Song.find(filter).sort({ createdAt: -1 })
    res.json(songs)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// GET /api/songs/:id
exports.getSongById = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id)
    if (!song) return res.status(404).json({ message: 'Song not found' })
    res.json(song)
  } catch (err) {
    res.status(400).json({ message: 'Invalid song id' })
  }
}

// POST /api/songs  (multipart/form-data: fields + optional "audio"/"cover" files)
exports.createSong = async (req, res) => {
  try {
    const { title, artist, album, fileUrl } = req.body
    const mood = [].concat(req.body.mood || []).filter(Boolean) // normalise to an array either way

    const audioFile = req.files?.audio?.[0]
    const coverFile = req.files?.cover?.[0]

    // An admin must either upload a file or paste a URL — not neither.
    if (!audioFile && !fileUrl) {
      return res.status(400).json({ message: 'Upload an audio file or provide an audio URL' })
    }

    const song = await Song.create({
      title,
      artist,
      album,
      fileUrl: audioFile ? `/uploads/songs/${audioFile.filename}` : fileUrl,
      coverUrl: coverFile ? `/uploads/covers/${coverFile.filename}` : '',
      mood,
    })
    res.status(201).json(song)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// PUT /api/songs/:id  (same shape as create; a new file replaces the old one)
exports.updateSong = async (req, res) => {
  try {
    const existing = await Song.findById(req.params.id)
    if (!existing) return res.status(404).json({ message: 'Song not found' })

    const { title, artist, album, fileUrl } = req.body
    const updates = { title, artist, album }
    if (req.body.mood !== undefined) updates.mood = [].concat(req.body.mood).filter(Boolean)

    const audioFile = req.files?.audio?.[0]
    const coverFile = req.files?.cover?.[0]

    if (audioFile) {
      deleteUploadedFile(existing.fileUrl) // remove the old file so uploads/ doesn't fill up with orphans
      updates.fileUrl = `/uploads/songs/${audioFile.filename}`
    } else if (fileUrl) {
      updates.fileUrl = fileUrl
    }

    if (coverFile) {
      deleteUploadedFile(existing.coverUrl)
      updates.coverUrl = `/uploads/covers/${coverFile.filename}`
    }

    const song = await Song.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
    res.json(song)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// DELETE /api/songs/:id
exports.deleteSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id)
    if (!song) return res.status(404).json({ message: 'Song not found' })
    deleteUploadedFile(song.fileUrl)
    deleteUploadedFile(song.coverUrl)

    // Don't leave dangling references to a song that no longer exists
    const id = song._id
    await Promise.all([
      Playlist.updateMany({ songs: id }, { $pull: { songs: id } }),
      User.updateMany({ likedSongs: id }, { $pull: { likedSongs: id } }),
      Admin.updateMany({ likedSongs: id }, { $pull: { likedSongs: id } }),
    ])

    res.json({ message: 'Song deleted' })
  } catch (err) {
    res.status(400).json({ message: 'Invalid song id' })
  }
}
