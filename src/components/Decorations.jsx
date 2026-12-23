/**
 * Delicate vintage floral, wax seal, and subtle F1 stationery SVG decorations.
 */

export function FlowerSticker({ variant = 0, className = 'w-7 h-7' }) {
  const palettes = [
    { petal: '#d99b96', center: '#d4a656', leaf: '#7d8c6d' },
    { petal: '#e4b8a5', center: '#9e1b24', leaf: '#7b8a6c' },
    { petal: '#c97a7e', center: '#f2d388', leaf: '#6d7c60' },
  ]
  const p = palettes[variant % palettes.length]

  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <g transform="translate(20 20)">
        <ellipse cx="-10" cy="8" rx="6" ry="3" transform="rotate(-28 -10 8)" fill={p.leaf} opacity="0.78" />
        <ellipse cx="10" cy="9" rx="6" ry="3" transform="rotate(26 10 9)" fill={p.leaf} opacity="0.78" />
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-8.5"
            rx="5.2"
            ry="7.8"
            transform={`rotate(${deg})`}
            fill={p.petal}
            stroke="#fffdf8"
            strokeWidth="0.9"
          />
        ))}
        <circle r="4.3" fill={p.center} />
        <circle cx="-1.1" cy="-1.1" r="1.2" fill="#fffdf8" opacity="0.6" />
      </g>
    </svg>
  )
}

export function FloralCorner({ className = 'w-16 h-16', flipX = false, flipY = false }) {
  const scale = `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true" style={{ transform: scale }}>
      <path
        d="M10 68 C16 44, 28 24, 62 12"
        fill="none"
        stroke="#8d997c"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M24 44 C15 39, 12 31, 18 25 C25 27, 29 35, 24 44Z"
        fill="#8d997c"
        opacity="0.45"
      />
      <path
        d="M38 28 C39 18, 47 14, 54 19 C49 26, 43 30, 38 28Z"
        fill="#8d997c"
        opacity="0.45"
      />
      <g transform="translate(26 42) scale(0.55)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform={`rotate(${deg})`}
            fill="#d48c8a"
            opacity="0.88"
          />
        ))}
        <circle r="4.2" fill="#d8ab5a" />
      </g>
      <g transform="translate(52 19) scale(0.4)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform={`rotate(${deg})`}
            fill="#e4b7a3"
            opacity="0.92"
          />
        ))}
        <circle r="4" fill="#9e1b24" opacity="0.85" />
      </g>
    </svg>
  )
}

export function FlowerWaxSeal({ half = 'full', className = 'w-16 h-16' }) {
  const clipStyle =
    half === 'left'
      ? { clipPath: 'polygon(0 0, 53% 0, 46% 36%, 57% 62%, 48% 100%, 0 100%)' }
      : half === 'right'
        ? { clipPath: 'polygon(53% 0, 100% 0, 100% 100%, 48% 100%, 57% 62%, 46% 36%)' }
        : undefined

  return (
    <svg viewBox="0 0 80 80" className={className} style={clipStyle} aria-hidden="true">
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d95860" />
          <stop offset="55%" stopColor="#9e1b24" />
          <stop offset="100%" stopColor="#5e0a11" />
        </radialGradient>
      </defs>
      {/* Organic scalloped wax flower edge */}
      <g transform="translate(40 40)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={deg}
            cx="0"
            cy="-22"
            r="13.5"
            transform={`rotate(${deg})`}
            fill="url(#waxGrad)"
          />
        ))}
        <circle r="27" fill="url(#waxGrad)" />
        {/* Recessed embossed ring */}
        <circle r="21" fill="none" stroke="#5b0910" strokeWidth="2.5" opacity="0.55" />
        <circle r="19.5" fill="none" stroke="#f0b6b0" strokeWidth="1" opacity="0.4" />
        {/* Embossed delicate 5-petal flower in center */}
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7.5"
            rx="4.2"
            ry="6.6"
            transform={`rotate(${deg})`}
            fill="#f4cfc5"
            opacity="0.88"
          />
        ))}
        <circle r="3.6" fill="#9e1b24" stroke="#f4cfc5" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

export function TinyRacingFlag({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M7 28V6" stroke="#6c5749" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(8 6)">
        <rect width="18" height="12" rx="1.5" fill="#fffdf8" stroke="#322823" strokeWidth="1" />
        <rect x="0" y="0" width="4.5" height="4" fill="#322823" />
        <rect x="9" y="0" width="4.5" height="4" fill="#322823" />
        <rect x="4.5" y="4" width="4.5" height="4" fill="#322823" />
        <rect x="13.5" y="4" width="4.5" height="4" fill="#322823" />
        <rect x="0" y="8" width="4.5" height="4" fill="#322823" />
        <rect x="9" y="8" width="4.5" height="4" fill="#322823" />
      </g>
    </svg>
  )
}
