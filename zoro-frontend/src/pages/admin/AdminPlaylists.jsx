import { useEffect, useMemo, useState } from 'react'
import { fetchSongs } from '../../services/songService'
import {
  fetchPlaylists, createPlaylist, updatePlaylist, removePlaylist,
} from '../../services/playlistService'

const emptyForm = { type: 'playlist', name: '', artist: '', description: '' }

// Admins build the playlists and albums that every listener sees in their Library.
export default function AdminPlaylists() {
  const [items, setItems] = useState([])
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null) // null = creating something new
  const [form, setForm] = useState(emptyForm)
  const [selected, setSelected] = useState([]) // ids of the songs in the item being edited
  const [filter, setFilter] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([fetchPlaylists(), fetchSongs()])
      .then(([list, allSongs]) => { setItems(list); setSongs(allSongs) })
      .catch(() => setError('Could not load data. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const visibleSongs = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return songs
    return songs.filter((s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q))
  }, [songs, filter])

  const isAlbum = form.type === 'album'
  const noun = isAlbum ? 'album' : 'playlist'

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setSelected([])
    setFilter('')
    setError('')
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditingId(item._id)
    setForm({
      type: item.type === 'album' ? 'album' : 'playlist',
      name: item.name,
      artist: item.artist || '',
      description: item.description || '',
    })
    setSelected((item.songs || []).filter(Boolean).map((s) => s._id))
    setFilter('')
    setError('')
    setShowForm(true)
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
  }

  const toggleSong = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const payload = {
        type: form.type,
        name: form.name,
        description: form.description,
        artist: isAlbum ? form.artist : '',
        songs: selected,
      }
      if (editingId) {
        const updated = await updatePlaylist(editingId, payload)
        setItems((prev) => prev.map((p) => (p._id === editingId ? updated : p)))
      } else {
        const created = await createPlaylist(payload)
        setItems((prev) => [created, ...prev])
      }
      closeForm()
    } catch (err) {
      setError(err.response?.data?.message || `Could not save the ${noun}.`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (item) => {
    const kind = item.type === 'album' ? 'album' : 'playlist'
    if (!window.confirm(`Delete this ${kind}? Listeners will no longer see it. The songs themselves stay.`)) return
    try {
      await removePlaylist(item._id)
      setItems((prev) => prev.filter((p) => p._id !== item._id))
    } catch {
      setError(`Could not delete the ${kind}.`)
    }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>Playlists &amp; Albums</h2>
          <p>Create the playlists and albums every listener sees in their Library.</p>
        </div>
        <button className="btn-primary" style={{ width: 190 }} onClick={showForm ? closeForm : openCreate}>
          {showForm ? 'Cancel' : '+ New'}
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="admin-form-card">
          <h3 className="form-title">{editingId ? `Edit ${noun}` : `New ${noun}`}</h3>

          <div className="form-field">
            <label>What are you making?</label>
            <div className="segmented">
              <button
                type="button"
                className={'segmented-btn' + (!isAlbum ? ' active' : '')}
                onClick={() => setForm({ ...form, type: 'playlist' })}
              >
                <span className="material-symbols-outlined">queue_music</span> Playlist
              </button>
              <button
                type="button"
                className={'segmented-btn' + (isAlbum ? ' active' : '')}
                onClick={() => setForm({ ...form, type: 'album' })}
              >
                <span className="material-symbols-outlined">album</span> Album
              </button>
            </div>
          </div>

          <div className="admin-form-grid">
            <div className="form-field">
              <label>{isAlbum ? 'Album name' : 'Playlist name'}</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            {isAlbum && (
              <div className="form-field">
                <label>Artist</label>
                <input required value={form.artist} onChange={(e) => setForm({ ...form, artist: e.target.value })} />
              </div>
            )}
            <div className="form-field span-2">
              <label>Description (optional)</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>

          <div className="form-field">
            <label>Songs ({selected.length} selected)</label>
            <input
              className="picker-filter"
              placeholder="Filter songs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <div className="song-picker">
              {songs.length === 0 ? (
                <div className="empty-state" style={{ padding: 20 }}>Add some songs first, then come back.</div>
              ) : visibleSongs.length === 0 ? (
                <div className="empty-state" style={{ padding: 20 }}>No songs match that filter.</div>
              ) : (
                visibleSongs.map((s) => (
                  <label key={s._id} className="picker-row">
                    <input type="checkbox" checked={selected.includes(s._id)} onChange={() => toggleSong(s._id)} />
                    <span>{s.title} <small>- {s.artist}</small></span>
                  </label>
                ))
              )}
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : editingId ? 'Save changes' : `Create ${noun}`}
          </button>
        </form>
      )}

      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">Nothing here yet. Click "+ New" to make the first playlist or album.</div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Artist</th>
                <th>Songs</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td><span className={'type-badge ' + (p.type === 'album' ? 'is-album' : 'is-playlist')}>{p.type === 'album' ? 'Album' : 'Playlist'}</span></td>
                  <td>{p.type === 'album' ? (p.artist || '-') : '-'}</td>
                  <td>{(p.songs || []).filter(Boolean).length}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="icon-btn" onClick={() => openEdit(p)}>Edit</button>
                    <button className="icon-btn danger" onClick={() => handleDelete(p)}>Delete</button>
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
