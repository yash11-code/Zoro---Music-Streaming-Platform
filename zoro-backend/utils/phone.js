// Helpers for comparing phone numbers that people type in different ways.

// "+91 98765-43210" -> "919876543210"
const digitsOnly = (value) => String(value || '').replace(/\D/g, '')

// Valid if it has 10 to 15 digits (a local number, or one with a country code)
const isValidPhone = (value) => {
  const d = digitsOnly(value)
  return d.length >= 10 && d.length <= 15
}

// Two numbers count as the same if their last 10 digits match, so
// "+91 98765 43210" and "9876543210" are treated as one number.
const samePhone = (a, b) => {
  const x = digitsOnly(a)
  const y = digitsOnly(b)
  return x.length >= 10 && y.length >= 10 && x.slice(-10) === y.slice(-10)
}

module.exports = { digitsOnly, isValidPhone, samePhone }
