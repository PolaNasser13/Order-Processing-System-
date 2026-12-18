import './BookCover.css'

const TINTS = {
  Science: { bg: 'rgba(92, 214, 230, 0.08)', stroke: 'var(--cyan)' },
  Art: { bg: 'rgba(232, 115, 198, 0.08)', stroke: 'var(--magenta)' },
  Religion: { bg: 'rgba(240, 180, 90, 0.08)', stroke: 'var(--amber)' },
  History: { bg: 'rgba(165, 139, 255, 0.08)', stroke: 'var(--violet)' },
  Geography: { bg: 'rgba(124, 155, 255, 0.08)', stroke: 'var(--blue)' },
}

function Motif({ category }) {
  if (category === 'Science') {
    return (
      <>
        <ellipse cx="40" cy="40" rx="26" ry="10" transform="rotate(-24 40 40)" />
        <ellipse cx="40" cy="40" rx="26" ry="10" transform="rotate(24 40 40)" />
        <circle cx="40" cy="40" r="4" />
      </>
    )
  }
  if (category === 'Art') {
    return (
      <path d="M58 54a22 22 0 1 1-22-22 14 14 0 0 1 14 14 8 8 0 0 1-8 8 4 4 0 0 1-4-4" />
    )
  }
  if (category === 'Religion') {
    return (
      <>
        <path d="M22 60V34a18 18 0 0 1 36 0v26" />
        <line x1="40" y1="16" x2="40" y2="60" />
        <line x1="22" y1="38" x2="58" y2="38" />
      </>
    )
  }
  if (category === 'History') {
    return (
      <>
        <line x1="16" y1="56" x2="64" y2="56" />
        <rect x="31" y="24" width="18" height="32" />
        <line x1="27" y1="24" x2="53" y2="24" />
      </>
    )
  }
  return (
    <>
      <circle cx="40" cy="40" r="22" />
      <ellipse cx="40" cy="40" rx="10" ry="22" />
      <line x1="18" y1="40" x2="62" y2="40" />
    </>
  )
}

export function BookCover({ title, author = '', category = 'Science', size = 'sm' }) {
  const tone = TINTS[category] || TINTS.Science

  return (
    <div
      className={`obs-cover obs-cover--${size}`}
      style={{ backgroundColor: tone.bg, '--cover-stroke': tone.stroke }}
    >
      <svg viewBox="0 0 80 80" className="obs-cover__motif" fill="none" aria-hidden="true">
        <Motif category={category} />
      </svg>
      {size === 'lg' && (
        <div className="obs-cover__text">
          <div className="obs-cover__title font-display">{title}</div>
          {author && <div className="obs-cover__author">{author}</div>}
        </div>
      )}
    </div>
  )
}
