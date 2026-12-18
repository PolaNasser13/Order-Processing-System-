import { useId } from 'react'
import './BookCover.css'

function hashString(str = '') {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function renderArt(pattern, uid, title, rot) {
  const letter = (title || 'I').trim().charAt(0).toUpperCase()
  const transform = `rotate(${rot} 60 60)`

  if (pattern === 0) {
    return (
      <g transform={transform}>
        <defs>
          <pattern id={`dots-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.8" fill="currentColor" />
          </pattern>
        </defs>
        <circle cx="62" cy="60" r="38" fill={`url(#dots-${uid})`} opacity="0.9" />
        <circle cx="56" cy="56" r="28" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <line x1="14" y1="60" x2="106" y2="60" stroke="currentColor" strokeWidth="1.5" />
      </g>
    )
  }
  if (pattern === 1) {
    return (
      <g transform={transform}>
        {[18, 34, 50, 66, 82, 98].map((y) => (
          <line key={y} x1="12" y1={y} x2="108" y2={y - 14} stroke="currentColor" strokeWidth="5" />
        ))}
        <rect x="64" y="64" width="38" height="38" fill="var(--cat-bg)" stroke="currentColor" strokeWidth="2.5" />
      </g>
    )
  }
  if (pattern === 2) {
    return (
      <g transform={transform}>
        {[16, 28, 40, 52].map((r) => (
          <circle key={r} cx="60" cy="60" r={r} stroke="currentColor" strokeWidth="2.2" fill="none" strokeDasharray="10 5" />
        ))}
        <circle cx="60" cy="60" r="6" fill="currentColor" />
      </g>
    )
  }
  if (pattern === 3) {
    return (
      <g transform={transform}>
        <rect x="16" y="16" width="40" height="40" fill="currentColor" opacity="0.88" />
        <rect x="64" y="16" width="40" height="40" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="36" cy="84" r="20" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <rect x="64" y="64" width="40" height="40" fill="currentColor" opacity="0.4" />
      </g>
    )
  }
  if (pattern === 4) {
    return (
      <g transform={transform}>
        <polygon points="20,96 60,18 100,96" stroke="currentColor" strokeWidth="3" fill="none" />
        <polygon points="28,96 60,34 92,96" fill="currentColor" opacity="0.35" />
        <circle cx="60" cy="70" r="10" fill="currentColor" />
      </g>
    )
  }
  return (
    <g transform={transform}>
      <text x="60" y="92" textAnchor="middle" fontSize="88" fontWeight="800" fill="currentColor" opacity="0.85">{letter}</text>
      <line x1="12" y1="22" x2="108" y2="98" stroke="currentColor" strokeWidth="2" />
    </g>
  )
}

export function BookCover({ title = 'Untitled Edition', author = 'Unknown Author', category = 'Science', isbn = '', size = 'md', className = '' }) {
  const uid = useId().replace(/:/g, '')
  const h = hashString(`${title}::${author}`)
  const pattern = h % 6
  const rot = (h % 19) - 9
  const shift = ((h >> 4) % 5) - 2
  const folioNo = String(10 + (h % 89))
  const catKey = category.toLowerCase()

  return (
    <div data-category={catKey} className={`ink-cover ink-cover--${size} ${className}`.trim()} style={{ '--riso-shift': `${shift}px` }}>
      <div className="ink-cover__top font-mono-meta">
        <span>{category}</span>
        <span>ED.{folioNo}</span>
      </div>
      <div className="ink-cover__art">
        <svg viewBox="0 0 120 120" className="ink-cover__svg ink-cover__svg--ghost" aria-hidden="true">{renderArt(pattern, `${uid}g`, title, rot)}</svg>
        <svg viewBox="0 0 120 120" className="ink-cover__svg" aria-hidden="true">{renderArt(pattern, uid, title, rot)}</svg>
      </div>
      <div className="ink-cover__meta">
        <h4 className="ink-cover__title">{title}</h4>
        <p className="ink-cover__author font-mono-meta">{author}</p>
        {isbn && <span className="ink-cover__isbn font-mono-meta">{isbn}</span>}
      </div>
    </div>
  )
}
