import { useEffect, useState } from 'react'
import SongCard from '../../components/SongCard'
import { allMoods, moodColor } from '../../theme/crew'
import { fetchSongs } from '../../services/songService'

export default function Search() {
  const [query, setQuery] = useState('')
  const [activeMood, setActiveMood] = useState(null)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Ask the backend to do the searching/filtering.
  // The 300ms delay (debounce) avoids sending a request on every single keystroke.
  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => {
      fetchSongs({ query: query || undefined, mood: activeMood || undefined })
        .then((data) => { setSongs(data); setError('') })
        .catch(() => setError('Could not reach the server. Is the backend running?'))
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [query, activeMood])

  return (
    <div>
      <div className="page-header">
        <h2>Search</h2>
        <p>Find a song by title, artist, or mood.</p>
      </div>

      <div className="search-bar-container">
        <div className="search-input-wrapper">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            className="search-input"
            placeholder="Search tracks, artists, soundscapes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="search-shortcut">⌘K</span>
        </div>
      </div>

      <div className="mood-filter-row">
        {allMoods.map((mood) => (
          <button
            key={mood}
            className={'mood-filter-btn' + (activeMood === mood ? ' active' : '')}
            style={{ '--chip': moodColor(mood) }}
            onClick={() => setActiveMood(activeMood === mood ? null : mood)}
          >
            <span className="dot" />{mood}
          </button>
        ))}
      </div>

      {error ? (
        <div className="empty-state" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : loading ? (
        <div className="empty-state">Searching...</div>
      ) : songs.length === 0 ? (
        <div className="empty-state">No songs found. Lost again? Try a different search or mood.</div>
      ) : (
        <div className="song-grid">
          {songs.map((song) => (
            <SongCard key={song._id} song={song} queue={songs} />
          ))}
        </div>
      )}
    </div>
  )
}
