import Logo from './Logo'

export default function Brand({ size = 40 }) {
  return (
    <div className="brand">
      <Logo size={size} />
      <div className="brand-text">
        <span className="brand-name">ZORO</span>
        <span className="brand-tag">HI-RES AUDIO</span>
      </div>
    </div>
  )
}
