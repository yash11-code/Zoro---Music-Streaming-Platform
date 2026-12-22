import { useEffect, useState } from 'react'
import { allMoods, moodColor } from '../../theme/crew'
import { fetchSongs, createSong, removeSong } from '../../services/songService'

const emptyForm = { title: '', artist: '', album: '', fileUrl: '', moods: [] }

export default function AdminSongs() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [audioFile, setAudioFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  // Bumped after a successful save to remount the (uncontrolled) file inputs,
  // since you can't "clear" a file input's value directly from React state.
  const [fileInputKey, setFileInputKey] = useState(0)

  useEffect(() => {
    fetchSongs()
      .then(setSongs)
      .catch(() => setError('Could not reach the server. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const toggleMood = (mood) => {
    setForm((f) => ({
      ...f,
      moods: f.moods.includes(mood) ? f.moods.filter((m) => m !== mood) : [...f.moods, mood],
    }))
  }

  const addSong = async (e) => {
    e.preventDefault()
    setError('')

    if (!audioFile && !form.fileUrl) {
      setError('Upload an audio file, or paste an audio URL.')
      return
    }

    setSubmitting(true)
    try {
      const saved = await createSong({
        title: form.title,
        artist: form.artist,
        album: form.album,
        fileUrl: form.fileUrl || undefined,
        mood: form.moods,
        audioFile,
        coverFile,
      })
      setSongs([saved, ...songs])
      setForm(emptyForm)
      setAudioFile(null)
      setCoverFile(null)
      setFileInputKey((k) => k + 1)
      setShowForm(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the song.')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteSong = async (id) => {
    if (!window.confirm('Delete this song? This also removes its uploaded file.')) return
    try {
      await removeSong(id)
      setSongs(songs.filter((s) => s._id !== id))
    } catch {
      setError('Could not delete the song.')
    }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>Songs</h2>
          <p>Add new tracks or remove existing ones.</p>
        </div>
        <button className="btn-primary" style={{ width: 160 }} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add song'}
        </button>
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      {showForm && (
        <form onSubmit={addSong} className="admin-form-card admin-form-grid">
          <div className="form-field">
            <label>Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Artist</label>
            <input required value={form.artist} onChange={(e) => setForm({ ...form, artist: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Album</label>
            <input value={form.album} onChange={(e) => setForm({ ...form, album: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Cover image (optional)</label>
            <input key={`cover-${fileInputKey}`} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setCoverFile(e.target.files[0] || null)} />
          </div>

          <div className="form-field span-2">
            <label>Audio file</label>
            <input key={`audio-${fileInputKey}`} type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,.m4a" onChange={(e) => setAudioFile(e.target.files[0] || null)} />
            <p className="form-hint">MP3, WAV, OGG or M4A, up to 15 MB.</p>
          </div>

          <div className="form-field span-2">
            <label>...or paste an audio URL instead</label>
            <input
              placeholder="https://.../song.mp3"
              value={form.fileUrl}
              disabled={!!audioFile}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
            />
          </div>

          <div className="form-field span-2">
            <label>Moods (pick any)</label>
            <div className="mood-filter-row" style={{ margin: 0 }}>
              {allMoods.map((m) => (
                <button
                  type="button"
                  key={m}
                  className={'mood-filter-btn' + (form.moods.includes(m) ? ' active' : '')}
                  style={{ '--chip': moodColor(m) }}
                  onClick={() => toggleMood(m)}
                >
                  <span className="dot" />{m}
                </button>
              ))}
            </div>
          </div>

          <div className="span-2">
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Uploading...' : 'Save song'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="empty-state">Loading songs...</div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Artist</th>
                <th>Album</th>
                <th>Mood</th>
                <th>Audio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {songs.map((s) => (
                <tr key={s._id}>
                  <td>{s.title}</td>
                  <td>{s.artist}</td>
                  <td>{s.album}</td>
                  <td>{s.mood.join(', ')}</td>
                  <td>{s.fileUrl?.startsWith('/uploads/') ? 'Uploaded' : 'External link'}</td>
                  <td>
                    <button className="icon-btn danger" onClick={() => deleteSong(s._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
