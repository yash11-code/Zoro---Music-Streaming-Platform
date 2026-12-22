import { useRef } from 'react'
import { usePlayer } from '../context/PlayerContext'
import { useLiked } from '../context/LikedContext'
import CoverArt from './CoverArt'
import { moodColor } from '../theme/crew'

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function PlayerBar() {
  const {
    currentSong, isPlaying, progress, duration, volume,
    togglePlay, playNext, playPrev, seek, changeVolume,
  } = usePlayer()

  const { isLiked, toggleLike } = useLiked()
  const liked = currentSong ? isLiked(currentSong._id) : false

  const lastVolumeRef = useRef(volume > 0 ? volume : 0.8)

  const toggleMute = () => {
    if (volume > 0) {
      lastVolumeRef.current = volume
      changeVolume(0)
    } else {
      changeVolume(lastVolumeRef.current || 0.8)
    }
  }

  return (
    <div className="player-bar">
      <div className="player-now-playing">
        <div className="player-art">
          {currentSong ? (
            <CoverArt coverUrl={currentSong.coverUrl} color={moodColor(currentSong.mood?.[0])} />
          ) : (
            <span className="material-symbols-outlined" style={{ fontSize: 22, opacity: 0.4 }}>music_note</span>
          )}
        </div>
        <div className="player-track-info">
          <div className="player-track-title-row">
            <h5>{currentSong ? currentSong.title : 'Nothing playing'}</h5>
            {currentSong && <span className="player-res-tag">96kHz</span>}
          </div>
          <span>{currentSong ? currentSong.artist : 'Pick a song to start'}</span>
        </div>
        {currentSong && (
          <button
            type="button"
            className={`like-btn player-like-btn ${liked ? 'liked' : ''}`}
            onClick={() => toggleLike(currentSong)}
            title={liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
            aria-label={liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
            aria-pressed={liked}
          >
            <span className="material-symbols-outlined">favorite</span>
          </button>
        )}
      </div>

      <div className="player-controls">
        <div className="player-buttons">
          <button
            type="button"
            className="player-btn-icon"
            onClick={playPrev}
            disabled={!currentSong}
            aria-label="Previous track"
          >
            <span className="material-symbols-outlined">skip_previous</span>
          </button>
          <button
            type="button"
            className="play-pause"
            onClick={togglePlay}
            disabled={!currentSong}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <span className="material-symbols-outlined">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            type="button"
            className="player-btn-icon"
            onClick={playNext}
            disabled={!currentSong}
            aria-label="Next track"
          >
            <span className="material-symbols-outlined">skip_next</span>
          </button>
        </div>
        <div className="player-seek">
          <span className="player-time">{formatTime(progress)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={progress}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek track"
          />
          <span className="player-time">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-volume">
        <div className="player-volume-control">
          <button
            type="button"
            className="volume-btn"
            onClick={toggleMute}
            title={volume === 0 ? 'Unmute' : 'Mute'}
            aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          >
            <span className="material-symbols-outlined volume-icon">
              {volume === 0 ? 'volume_off' : volume < 0.5 ? 'volume_down' : 'volume_up'}
            </span>
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  )
}
