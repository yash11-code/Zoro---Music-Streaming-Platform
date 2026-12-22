// Original emblem: a skull in a green bandana in front of two crossed swords.
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Zoro logo" className="logo">
      {[45, -45].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 32 32)`}>
          <polygon points="32,1 35,7 35,40 29,40 29,7" fill="#dfe6dc" />
          <line x1="32" y1="7" x2="32" y2="39" stroke="#9fb0a4" strokeWidth="0.9" />
          <rect x="23" y="40" width="18" height="4" rx="1.5" fill="#e6c05a" />
          <rect x="29.5" y="44" width="5" height="11" rx="1" fill="#2f7a3a" />
          <circle cx="32" cy="58" r="3" fill="#e6c05a" />
        </g>
      ))}
      <path
        d="M32 14 C21 14 16 21 16 29 C16 34 18.5 37 22 39 V45 H42 V39 C45.5 37 48 34 48 29 C48 21 43 14 32 14 Z"
        fill="#eef1e8" stroke="#0b1210" strokeWidth="2"
      />
      <ellipse cx="26" cy="31" rx="4" ry="4.5" fill="#0b1210" />
      <ellipse cx="38" cy="31" rx="4" ry="4.5" fill="#0b1210" />
      <path d="M32 35 L29.5 40 H34.5 Z" fill="#0b1210" />
      <path d="M26 45 V41 M32 45 V42 M38 45 V41" stroke="#0b1210" strokeWidth="1.6" />
      <path d="M46 24 L55 19 L52.5 26.5 L57 30 L47.5 29.5 Z" fill="#5dbb63" stroke="#0b1210" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M16.2 24.5 C24 19 40 19 47.8 24.5 L47 29.5 C40 25 24 25 17 29.5 Z" fill="#5dbb63" stroke="#0b1210" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}
