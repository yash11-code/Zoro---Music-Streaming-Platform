const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 6 },
    // Phone is compulsory at registration. That rule is enforced in the controllers
    // (not as a schema "required") so older accounts without a phone can still be saved.
    phone: { type: String, trim: true, default: '' },
    dob: { type: Date },
    // The user's personal "Liked Songs" collection
    likedSongs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  },
  { timestamps: true }
)

// Runs automatically before .save(): hashes the plain password once, on create
// or whenever it changes. Skips hashing if password wasn't touched (e.g. updating just the name).
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Instance method: compares a plain-text password against the stored hash
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

module.exports = mongoose.model('User', userSchema)
