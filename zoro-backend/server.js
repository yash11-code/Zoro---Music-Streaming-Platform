require('dotenv').config()
const path = require('path')
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')

const app = express()

app.use(cors())          // lets the React app (port 5173) call this API (port 5000)
app.use(express.json())  // lets us read JSON sent in request bodies

// Serves uploaded audio/cover files, e.g. http://localhost:5000/uploads/songs/169...-track.mp3
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => res.send('Zoro API is running'))
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/songs', require('./routes/songRoutes'))
app.use('/api/users', require('./routes/userRoutes'))
app.use('/api/admin', require('./routes/adminRoutes'))
app.use('/api/playlists', require('./routes/playlistRoutes'))
app.use('/api/liked', require('./routes/likedRoutes'))

// Catches errors passed via next(err) — most notably from Multer (wrong file
// type, file too large) — and returns clean JSON instead of an HTML crash page.
app.use((err, req, res, next) => {
  if (err) return res.status(400).json({ message: err.message || 'Something went wrong' })
  next()
})

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
})
