import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { mediaUrl } from '../services/api'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio())

  const [currentSong, setCurrentSong] = useState(null)
  const [queue, setQueue] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0) // seconds
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)

  // Wire up the single <audio> element's events once
  useEffect(() => {
    const audio = audioRef.current
    audio.volume = volume

    const onTimeUpdate = () => setProgress(audio.currentTime)
    const onLoadedMetadata = () => setDuration(audio.duration || 0)
    const onEnded = () => playNext()

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('ended', onEnded)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, currentSong])

  const playSong = (song, songQueue = null) => {
    const audio = audioRef.current
    if (songQueue) setQueue(songQueue)

    if (currentSong?._id === song._id) {
      togglePlay()
      return
    }

    if (!song.fileUrl) return
    audio.src = mediaUrl(song.fileUrl) // turns "/uploads/songs/xyz.mp3" into a full backend URL
    audio.play().catch(() => setIsPlaying(false))
    setCurrentSong(song)
    setIsPlaying(true)
  }

  const togglePlay = () => {
    const audio = audioRef.current
    if (!currentSong) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play()
    }
    setIsPlaying(!isPlaying)
  }

  const playNext = () => {
    if (!currentSong || queue.length === 0) return
    const idx = queue.findIndex((s) => s._id === currentSong._id)
    const next = queue[idx + 1]
    if (next) playSong(next, queue)
  }

  const playPrev = () => {
    if (!currentSong || queue.length === 0) return
    const idx = queue.findIndex((s) => s._id === currentSong._id)
    const prev = queue[idx - 1]
    if (prev) playSong(prev, queue)
  }

  const seek = (time) => {
    audioRef.current.currentTime = time
    setProgress(time)
  }

  const changeVolume = (v) => {
    audioRef.current.volume = v
    setVolume(v)
  }

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        progress,
        duration,
        volume,
        playSong,
        togglePlay,
        playNext,
        playPrev,
        seek,
        changeVolume,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  return useContext(PlayerContext)
}
