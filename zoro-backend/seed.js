// Run with: npm run seed
// Wipes the songs collection and inserts sample songs.
// Also creates one superadmin account (if it doesn't already exist) so you
// have an admin login to test with, using the credentials from .env.
require('dotenv').config()
const mongoose = require('mongoose')
const Song = require('./models/Song')
const Admin = require('./models/Admin')
const User = require('./models/User')
const Playlist = require('./models/Playlist')

const songs = [
  { title: 'Midnight Drive', artist: 'Nova Single', album: 'Night Tapes', duration: 214, fileUrl: 'https://www2.cs.uic.edu/~i101/SoundFiles/BabyElephantWalk60.wav', mood: ['chill', 'night'] },
  { title: 'Sunday Reset', artist: 'Warm Static', album: 'Slow Mornings', duration: 189, fileUrl: 'https://www2.cs.uic.edu/~i101/SoundFiles/CantinaBand60.wav', mood: ['chill', 'focus'] },
  { title: 'Turn It Up', artist: 'Crowd Theory', album: 'Loudspeaker', duration: 201, fileUrl: 'https://www2.cs.uic.edu/~i101/SoundFiles/PinkPanther60.wav', mood: ['party', 'energy'] },
  { title: 'Glass Rain', artist: 'Nova Single', album: 'Night Tapes', duration: 176, fileUrl: 'https://www2.cs.uic.edu/~i101/SoundFiles/StarWars60.wav', mood: ['sad', 'night'] },
  { title: 'Deep Focus', artist: 'Study Theory', album: 'Library', duration: 240, fileUrl: 'https://www2.cs.uic.edu/~i101/SoundFiles/ImperialMarch60.wav', mood: ['focus'] },
]

async function seed() {
  await mongoose.connect(process.env.MONGO_URI)

  // Playlists and liked songs point at song ids, which all change when songs
  // are re-seeded, so clear them too instead of leaving broken references.
  await Playlist.deleteMany({})
  await User.updateMany({}, { $set: { likedSongs: [] } })
  await Admin.updateMany({}, { $set: { likedSongs: [] } })

  await Song.deleteMany({})
  const createdSongs = await Song.insertMany(songs)
  console.log(`Seeded ${songs.length} songs`)

  const email = process.env.SUPERADMIN_EMAIL
  const existing = await Admin.findOne({ email })
  if (!existing) {
    // .create() triggers the pre('save') hook in Admin.js, so the password is hashed here too
    await Admin.create({ name: 'Super Admin', email, password: process.env.SUPERADMIN_PASSWORD, role: 'superadmin' })
    console.log(`Created superadmin: ${email} / ${process.env.SUPERADMIN_PASSWORD}`)
  } else {
    console.log(`Superadmin already exists: ${email}`)
  }

  const owner = await Admin.findOne({ email })
  await Playlist.create({
    name: 'Starter Mix',
    description: 'A default playlist to get you started.',
    songs: createdSongs.slice(0, 3).map((song) => song._id),
    createdBy: owner?._id,
  })
  console.log('Created default playlist: Starter Mix')

  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
