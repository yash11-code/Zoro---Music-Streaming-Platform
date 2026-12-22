const mongoose = require('mongoose')

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    artist: { type: String, required: [true, 'Artist is required'], trim: true },
    album: { type: String, trim: true, default: '' },
    duration: { type: Number, default: 0 }, // seconds
    fileUrl: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    mood: { type: [String], default: [], set: (arr) => arr.map((m) => String(m).trim().toLowerCase()) },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
)

module.exports = mongoose.model('Song', songSchema)
