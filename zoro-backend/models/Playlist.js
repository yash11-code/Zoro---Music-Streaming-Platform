const mongoose = require('mongoose')

// Admin-curated collections of songs, shown to every listener.
// One model covers both kinds, told apart by `type`:
//   - 'playlist': a themed mix of songs (name, description, songs)
//   - 'album':    a release by an artist (same fields, plus the artist's name)
// Listeners can't create either kind; they get their own "Liked Songs" instead.
const playlistSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['playlist', 'album'], default: 'playlist' },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    description: { type: String, trim: true, default: '' },
    artist: { type: String, trim: true, default: '' }, // only meaningful for albums
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Playlist', playlistSchema)
