import { usePlayer } from '../context/PlayerContext'
import { useLiked } from '../context/LikedContext'
import CoverArt from './CoverArt'
import { moodColor, crewFor } from '../theme/crew'

export default function SongCard({ song, queue }) {
  const { playSong, currentSong, isPlaying } = usePlayer()
  const { isLiked, toggleLike } = useLiked()
  const isCurrent = currentSong?._id === song._id
  const liked = isLiked(song._id)

  return (
    <div className={`song-card ${isCurrent ? 'is-playing' : ''}`}>
      <div className="song-card-art">
        <CoverArt coverUrl={song.coverUrl} color={moodColor(song.mood?.[0])} />
        <span className="card-spec-tag">FLAC</span>
        <button
          type="button"
          className={`like-btn card-like-btn ${liked ? 'liked' : ''}`}
          onClick={() => toggleLike(song)}
          title={liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
          aria-label={liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
          aria-pressed={liked}
        >
          <span className="material-symbols-outlined">favorite</span>
        </button>
        <button
          type="button"
          className={`card-hover-play ${isCurrent && isPlaying ? 'playing' : ''}`}
          onClick={() => playSong(song, queue)}
          disabled={!song.fileUrl}
          title={song.fileUrl ? (isCurrent && isPlaying ? 'Pause' : 'Play') : 'No audio file yet'}
          aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}
        >
          <span className="material-symbols-outlined">
            {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
          </span>
        </button>
      </div>
      <h4>{song.title}</h4>
      <div className="artist">{song.artist}</div>
      <div className="song-card-footer">
        <div className="card-mood-chips">
          {song.mood?.slice(0, 2).map((m) => (
            <span key={m} className="mood-chip" style={{ '--chip': moodColor(m) }} title={crewFor(m) ? `${crewFor(m)}'s vibe` : m}>
              <span className="chip-dot" />
              {m}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="play-btn"
          onClick={() => playSong(song, queue)}
          disabled={!song.fileUrl}
          title={song.fileUrl ? '' : 'No audio file yet'}
          aria-label="Play song"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
          </span>
        </button>
      </div>
    </div>
  )
}
