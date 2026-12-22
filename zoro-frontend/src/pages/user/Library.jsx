import { useEffect, useMemo, useState } from 'react'
import SongCard from '../../components/SongCard'
import CoverArt from '../../components/CoverArt'
import { usePlayer } from '../../context/PlayerContext'
import { useLiked } from '../../context/LikedContext'
import { fetchPlaylists } from '../../services/playlistService'
import { moodColor } from '../../theme/crew'

const TABS = [
  { id: 'liked', label: 'Liked Songs', icon: 'favorite' },
  { id: 'playlist', label: 'Playlists', icon: 'queue_music' },
  { id: 'album', label: 'Albums', icon: 'album' },
]

// A deleted song can leave a null behind in a populated list, so drop those.
const cleanSongs = (songs) => (songs || []).filter(Boolean)

// Cover for a collection: the first song that has uploaded artwork, otherwise
// the drawn placeholder tinted with the first song's mood.
function CollectionCover({ songs }) {
  const withCover = songs.find((s) => s.coverUrl)
  return <CoverArt coverUrl={withCover?.coverUrl} color={moodColor(songs[0]?.mood?.[0])} />
}

// The list of tracks shown for Liked Songs and for an opened playlist/album.
function TrackList({ songs, emptyText }) {
  if (songs.length === 0) return <div className="empty-state">{emptyText}</div>
  return (
    <div className="song-grid">
      {songs.map((song) => (
        <SongCard key={song._id} song={song} queue={songs} />
      ))}
    </div>
  )
}

function PlayAllButton({ songs }) {
  const { playSong } = usePlayer()
  // Skip songs that have no audio yet, otherwise "next" would get stuck on them
  const playable = songs.filter((s) => s.fileUrl)
  return (
    <button
      type="button"
      className="btn-primary btn-inline"
      disabled={playable.length === 0}
      onClick={() => playSong(playable[0], playable)}
    >
      <span className="material-symbols-outlined">play_arrow</span>
      Play all
    </button>
  )
}

export default function Library() {
  const { likedSongs } = useLiked()
  const [tab, setTab] = useState('liked')
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null) // id of the playlist/album being viewed

  useEffect(() => {
    fetchPlaylists()
      .then(setCollections)
      .catch(() => setError('Could not load playlists and albums. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const switchTab = (id) => {
    setTab(id)
    setOpenId(null)
  }

  const shown = useMemo(
    () => collections.filter((c) => (c.type === 'album' ? 'album' : 'playlist') === tab),
    [collections, tab],
  )
  const countFor = (id) => collections.filter((c) => (c.type === 'album' ? 'album' : 'playlist') === id).length
  const opened = shown.find((c) => c._id === openId)

  return (
    <div>
      <div className="page-header">
        <h2>Your Library</h2>
        <p>Songs you've liked, plus the playlists and albums curated for you.</p>
      </div>

      <div className="library-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={'library-tab' + (tab === t.id ? ' active' : '')}
            onClick={() => switchTab(t.id)}
          >
            <span className="material-symbols-outlined">{t.icon}</span>
            {t.label}
            <span className="tab-count">{t.id === 'liked' ? likedSongs.length : countFor(t.id)}</span>
          </button>
        ))}
      </div>

      {tab === 'liked' && (
        <>
          {likedSongs.length > 0 && (
            <div className="library-actions">
              <PlayAllButton songs={likedSongs} />
            </div>
          )}
          <TrackList
            songs={likedSongs}
            emptyText="No liked songs yet. Tap the heart on any song to save it here."
          />
        </>
      )}

      {tab !== 'liked' && (
        <>
          {error && <p className="form-error">{error}</p>}

          {loading ? (
            <div className="empty-state">
              <span className="material-symbols-outlined spin-icon">progress_activity</span>
              <span>Loading...</span>
            </div>
          ) : opened ? (
            <div>
              <button type="button" className="back-link" onClick={() => setOpenId(null)}>
                <span className="material-symbols-outlined">arrow_back</span>
                Back to {tab === 'album' ? 'albums' : 'playlists'}
              </button>

              <div className="collection-hero">
                <div className="hero-art"><CollectionCover songs={cleanSongs(opened.songs)} /></div>
                <div className="hero-text">
                  <span className="hero-type">{opened.type === 'album' ? 'Album' : 'Playlist'}</span>
                  <h3>{opened.name}</h3>
                  {opened.type === 'album' && opened.artist && <p className="hero-artist">{opened.artist}</p>}
                  {opened.description && <p className="hero-desc">{opened.description}</p>}
                  <p className="hero-meta">{cleanSongs(opened.songs).length} tracks</p>
                  <PlayAllButton songs={cleanSongs(opened.songs)} />
                </div>
              </div>

              <TrackList songs={cleanSongs(opened.songs)} emptyText="This one has no songs yet." />
            </div>
          ) : shown.length === 0 ? (
            <div className="empty-state">
              {tab === 'album' ? 'No albums yet.' : 'No playlists yet.'} Check back soon, new ones are added by the admins.
            </div>
          ) : (
            <div className="collection-grid">
              {shown.map((c) => {
                const songs = cleanSongs(c.songs)
                return (
                  <button key={c._id} type="button" className="collection-card" onClick={() => setOpenId(c._id)}>
                    <div className="collection-art">
                      <CollectionCover songs={songs} />
                      <span className="card-spec-tag">{c.type === 'album' ? 'ALBUM' : 'PLAYLIST'}</span>
                    </div>
                    <span className="collection-name">{c.name}</span>
                    <span className="collection-meta">
                      {c.type === 'album' && c.artist ? `${c.artist} • ` : ''}
                      {songs.length} track{songs.length !== 1 ? 's' : ''}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
