const multer = require('multer')
const path = require('path')
const fs = require('fs')

const songsDir = path.join(__dirname, '..', 'uploads', 'songs')
const coversDir = path.join(__dirname, '..', 'uploads', 'covers')
fs.mkdirSync(songsDir, { recursive: true })
fs.mkdirSync(coversDir, { recursive: true })

// Files are written to disk with a unique name so two uploads with the same
// original filename (e.g. two different people uploading "song.mp3") never
// collide. Which folder a file goes in depends on its field name.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, file.fieldname === 'cover' ? coversDir : songsDir)
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    cb(null, `${unique}${path.extname(file.originalname)}`)
  },
})

const allowedAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a']
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

function fileFilter(req, file, cb) {
  if (file.fieldname === 'audio' && !allowedAudioTypes.includes(file.mimetype)) {
    return cb(new Error('Unsupported audio format. Use MP3, WAV, M4A.'))
  }
  if (file.fieldname === 'cover' && !allowedImageTypes.includes(file.mimetype)) {
    return cb(new Error('Unsupported image format. Use JPG, PNG or WEBP.'))
  }
  cb(null, true)
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB — generous for a mini project, keeps the repo small
})

module.exports = upload
