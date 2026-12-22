import { mediaUrl } from '../services/api'

// Shows the song's real uploaded cover image if it has one. Otherwise falls
// back to a placeholder: three slashes (Three Sword Style), the middle one
// tinted with the song's mood colour.
export default function CoverArt({ coverUrl, color = '#e04a3f' }) {
  if (coverUrl) {
    return <img className="cover-art" src={mediaUrl(coverUrl)} alt="" />
  }

  return (
    <svg className="cover-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="skewX(-24) translate(22 0)">
        <rect x="26" y="-10" width="6" height="120" rx="1" fill="#5dbb63" />
        <rect x="42" y="-10" width="6" height="120" rx="1" fill={color} />
        <rect x="58" y="-10" width="6" height="120" rx="1" fill="#e6c05a" opacity="0.7" />
      </g>
    </svg>
  )
}
