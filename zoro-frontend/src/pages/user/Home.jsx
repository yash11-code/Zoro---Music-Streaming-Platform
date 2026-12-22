import { useEffect, useState } from 'react'
import SongCard from '../../components/SongCard'
import { useAuth } from '../../context/AuthContext'
import { fetchSongs } from '../../services/songService'

export default function Home() {
  const { user } = useAuth()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSongs()
      .then(setSongs)
      .catch(() => setError('Could not reach the server. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <div className="page-header-pre">
          <span className="live-status-dot" />
          <span className="live-status-text">MASTER REPOSITORY // LOSSLESS AUDIO</span>
        </div>
        <h2>{user ? `Welcome back, ${user.name}` : 'Discover Music'}</h2>
        <p>Calibrated for studio-grade playback and lossless acoustic precision.</p>
      </div>

      {loading ? (
        <div className="empty-state">
          <span className="material-symbols-outlined spin-icon">progress_activity</span>
          <span>Loading tracks...</span>
        </div>
      ) : error ? (
        <div className="empty-state" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : songs.length === 0 ? (
        <div className="empty-state">No tracks found. An admin can add some to the master repository.</div>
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
