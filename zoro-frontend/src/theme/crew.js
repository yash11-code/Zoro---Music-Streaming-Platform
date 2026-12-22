// Each mood is tied to a Straw Hat crew member's signature color.
// Moods not listed here (e.g. ones an admin invents later) fall back to Zoro green.
export const crewMoods = {
  energy: { color: '#e04a3f', crew: 'Luffy' },
  party: { color: '#f39a2b', crew: 'Nami' },
  chill: { color: '#3f8fd6', crew: 'Sanji' },
  sad: { color: '#9b6bc9', crew: 'Robin' },
  focus: { color: '#5dbb63', crew: 'Zoro' },
  night: { color: '#e6c05a', crew: 'Usopp' },
}

export const moodColor = (mood) => crewMoods[mood]?.color || '#5dbb63'
export const crewFor = (mood) => crewMoods[mood]?.crew

// Master list of moods offered in the UI (filters, admin form)
export const allMoods = Object.keys(crewMoods)
