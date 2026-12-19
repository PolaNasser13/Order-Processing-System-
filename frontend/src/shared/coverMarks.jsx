const HALFTONE_DOTS = (() => {
  const dots = []
  const cx = 68
  const cy = 98
  const discR = 35
  const step = 7.4
  for (let y = cy - discR; y <= cy + discR; y += step) {
    for (let x = cx - discR; x <= cx + discR; x += step) {
      const dx = x - cx
      const dy = y - cy
      if (dx * dx + dy * dy <= (discR - 1.5) * (discR - 1.5)) {
        const t = Math.max(0, Math.min(1, (dx + dy + discR * 1.4) / (discR * 2.8)))
        dots.push({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), r: Number((1.15 + t * 2.3).toFixed(2)) })
      }
    }
  }
  return dots
})()

export function CoverDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
      <defs>
        <filter id="obs-paper-grain" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="7" stitchTiles="stitch" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" />
        </filter>
      </defs>
    </svg>
  )
}

function ScienceMark({ ink, cream, spot }) {
  return (
    <g>
      <g transform="translate(1.4, 1.4)" opacity="0.6" style={{ mixBlendMode: 'multiply' }}>
        {HALFTONE_DOTS.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={spot} />
        ))}
      </g>
      <g>
        {HALFTONE_DOTS.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={cream} />
        ))}
      </g>
      <line x1="22" y1="138" x2="106" y2="54" stroke={ink} strokeWidth="2.1" />
      <circle cx="80" cy="80" r="6.8" fill={spot} />
    </g>
  )
}

function ArtMark({ ink, cream, spot }) {
  return (
    <g>
      <g transform="translate(1.4, 1.2)" opacity="0.6" style={{ mixBlendMode: 'multiply' }}>
        <path d="M40 122 C24 102, 34 66, 62 68 C88 70, 96 96, 80 120 C68 136, 52 134, 40 122 Z" fill={spot} />
      </g>
      <g transform="rotate(-11 68 96)">
        <path
          d="M42 124 C26 102, 35 66, 64 68 C90 70, 98 96, 82 120 C70 138, 54 136, 42 124 Z"
          fill={cream}
          opacity="0.92"
        />
        <circle cx="62" cy="84" r="24" fill={cream} />
        <circle cx="84" cy="100" r="24" fill={spot} style={{ mixBlendMode: 'multiply' }} />
        <circle cx="60" cy="112" r="22" fill={ink} style={{ mixBlendMode: 'multiply' }} />
      </g>
    </g>
  )
}

function ReligionMark({ ink, cream, spot }) {
  return (
    <g>
      <g transform="translate(1.4, 1.3)" opacity="0.6" style={{ mixBlendMode: 'multiply' }}>
        <path d="M36 154 L36 102 A31 31 0 0 1 98 102 L98 154 Z" fill={spot} />
      </g>
      <path d="M36 154 L36 102 A31 31 0 0 1 98 102 L98 154 Z" fill={ink} />
      <path d="M51 154 L51 108 A16 16 0 0 1 83 108 L83 154 Z" fill={cream} />
      <circle cx="67" cy="59" r="7.5" fill={spot} />
      <g stroke={ink} strokeWidth="1.6" strokeLinecap="square">
        <line x1="67" y1="44" x2="67" y2="30" />
        <line x1="56" y1="48" x2="56" y2="36" />
        <line x1="78" y1="48" x2="78" y2="36" />
        <line x1="46" y1="54" x2="46" y2="44" />
        <line x1="88" y1="54" x2="88" y2="44" />
      </g>
    </g>
  )
}

function HistoryMark({ ink, cream, spot }) {
  const bars = (fill) => (
    <g fill={fill}>
      <rect x="38" y="96" width="11" height="58" />
      <rect x="54" y="76" width="11" height="78" />
      <rect x="70" y="60" width="11" height="94" />
      <rect x="86" y="84" width="11" height="70" />
    </g>
  )
  return (
    <g>
      <g transform="translate(1.5, 1.3)" opacity="0.6" style={{ mixBlendMode: 'multiply' }}>
        {bars(spot)}
      </g>
      {bars(cream)}
      <rect x="33" y="148" width="69" height="6" fill={ink} />
      <polygon points="75.5,38 85,54 66,54" fill={spot} />
    </g>
  )
}

function GeographyMark({ ink, cream, spot }) {
  return (
    <g>
      <g transform="translate(1.5, 1.2)" opacity="0.6" style={{ mixBlendMode: 'multiply' }}>
        <path d="M24 152 A48 48 0 0 1 114 152 Z" fill={spot} />
      </g>
      <path d="M26 152 A46 46 0 0 1 112 152 Z" fill={cream} />
      <path d="M35 152 A37 37 0 0 1 103 152" fill="none" stroke={ink} strokeWidth="1.5" />
      <path d="M44 152 A28 28 0 0 1 94 152" fill="none" stroke={ink} strokeWidth="1.5" />
      <path d="M53 152 A19 19 0 0 1 85 152" fill="none" stroke={ink} strokeWidth="1.5" />
      <path d="M53 152 A16 16 0 0 1 85 152 Z" fill={spot} />
      <polygon points="24,132 110,92 110,101 24,141" fill={ink} />
    </g>
  )
}

export function CoverMark({ category, palette, className = '' }) {
  const { ink, cream, spot } = palette
  const mod = (category || 'Geography').toLowerCase()
  return (
    <svg
      className={`obs-cover__mark ${className}`.trim()}
      data-mark={mod}
      viewBox="0 0 100 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {category === 'Science' && <ScienceMark ink={ink} cream={cream} spot={spot} />}
      {category === 'Art' && <ArtMark ink={ink} cream={cream} spot={spot} />}
      {category === 'Religion' && <ReligionMark ink={ink} cream={cream} spot={spot} />}
      {category === 'History' && <HistoryMark ink={ink} cream={cream} spot={spot} />}
      {category !== 'Science' && category !== 'Art' && category !== 'Religion' && category !== 'History' && (
        <GeographyMark ink={ink} cream={cream} spot={spot} />
      )}
    </svg>
  )
}

export function SpineTinyMark({ category, color }) {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
      {category === 'Science' && <circle cx="8" cy="8" r="4.5" fill={color} />}
      {category === 'Art' && (
        <>
          <circle cx="6.2" cy="8" r="3.6" fill={color} />
          <circle cx="10.2" cy="8" r="3.6" fill={color} opacity="0.5" />
        </>
      )}
      {category === 'Religion' && <path d="M4 13V8a4 4 0 0 1 8 0v5Z" fill={color} />}
      {category === 'History' && (
        <>
          <rect x="3" y="6" width="2.2" height="7" fill={color} />
          <rect x="6.9" y="3.5" width="2.2" height="9.5" fill={color} />
          <rect x="10.8" y="7" width="2.2" height="6" fill={color} />
        </>
      )}
      {category !== 'Science' && category !== 'Art' && category !== 'Religion' && category !== 'History' && (
        <path d="M2 12a6 6 0 0 1 12 0Z" fill={color} />
      )}
    </svg>
  )
}
