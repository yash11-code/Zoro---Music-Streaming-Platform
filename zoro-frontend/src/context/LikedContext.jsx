import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { fetchLiked, likeSong, unlikeSong } from '../services/likedService'

const LikedContext = createContext(null)

// Holds the logged-in account's Liked Songs so the heart button in the player
// bar, the Liked Songs list and anything else stay in sync from one place.
export function LikedProvider({ children }) {
  const { user } = useAuth()
  const [likedSongs, setLikedSongs] = useState([])

  // Load the liked songs whenever someone logs in; clear them on logout.
  useEffect(() => {
    if (!user) {
      setLikedSongs([])
      return undefined
    }
    let cancelled = false
    fetchLiked()
      .then((songs) => { if (!cancelled) setLikedSongs(songs) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const likedIds = useMemo(() => new Set(likedSongs.map((s) => s._id)), [likedSongs])
  const isLiked = (songId) => likedIds.has(songId)

  // Optimistic update: the heart changes instantly, and is rolled back if the
  // server rejects the request (e.g. the backend is down).
  const toggleLike = async (song) => {
    if (!song) return
    const wasLiked = likedIds.has(song._id)

    setLikedSongs((prev) => (wasLiked ? prev.filter((s) => s._id !== song._id) : [song, ...prev]))

    try {
      if (wasLiked) await unlikeSong(song._id)
      else await likeSong(song._id)
    } catch {
      setLikedSongs((prev) => (wasLiked ? [song, ...prev] : prev.filter((s) => s._id !== song._id)))
    }
  }

  return (
    <LikedContext.Provider value={{ likedSongs, isLiked, toggleLike }}>
      {children}
    </LikedContext.Provider>
  )
}

export function useLiked() {
  return useContext(LikedContext)
}
