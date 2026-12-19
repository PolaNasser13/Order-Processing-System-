import './CategoryBook.css'
import './CategoryBookMaterials.css'

const BOOK_SPECS = {
  Science: { w: 120, h: 176, d: 26, accent: '#5CD6E6', bg: '#0E2A33', labelSz: 16, delay: '0s' },
  Art: { w: 156, h: 150, d: 18, accent: '#E873C6', bg: '#2D1530', labelSz: 20, delay: '-1.6s' },
  Religion: { w: 104, h: 186, d: 20, accent: '#F0B45A', bg: '#2E2410', labelSz: 15, delay: '-3.2s' },
  History: { w: 132, h: 172, d: 30, accent: '#A58BFF', bg: '#221B3D', labelSz: 16, delay: '-4.8s' },
  Geography: { w: 164, h: 128, d: 22, accent: '#7C9BFF', bg: '#12233F', labelSz: 16, delay: '-6.4s' },
}

function BookEmblem({ category }) {
  if (category === 'Science') {
    return (
      <svg className="cb-emblem cb-emblem--science" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="40" cy="40" r="5" fill="currentColor" fillOpacity="0.45" />
        <ellipse cx="40" cy="40" rx="30" ry="11" />
        <ellipse cx="40" cy="40" rx="30" ry="11" transform="rotate(60 40 40)" />
        <ellipse cx="40" cy="40" rx="30" ry="11" transform="rotate(-60 40 40)" />
      </svg>
    )
  }
  if (category === 'Art') {
    return (
      <div className="cb-art-wash">
        <span className="cb-art-wash__c cb-art-wash__c--1" />
        <span className="cb-art-wash__c cb-art-wash__c--2" />
        <span className="cb-art-wash__c cb-art-wash__c--3" />
      </div>
    )
  }
  if (category === 'Religion') {
    return (
      <svg className="cb-emblem cb-emblem--religion" viewBox="0 0 64 76" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 64h40" />
        <path d="M16 64V38c0-10 7-17 16-24 9 7 16 14 16 24v26" />
        <path d="M24 64V46c0-5.5 3.6-10 8-13 4.4 3 8 7.5 8 13v18" />
        <circle cx="32" cy="9" r="3" />
        <path d="M32 2v4" />
      </svg>
    )
  }
  if (category === 'History') {
    return (
      <svg className="cb-emblem cb-emblem--history" viewBox="0 0 72 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M10 14L36 4l26 10H10z" />
        <path d="M14 18h44M14 54h44M8 58h56" />
        <path d="M20 18v36M30 18v36M42 18v36M52 18v36" />
      </svg>
    )
  }
  return (
    <>
      <svg className="cb-geo-arcs" viewBox="0 0 164 128" fill="none" stroke="currentColor" strokeWidth="0.9">
        <circle cx="82" cy="64" r="56" strokeOpacity="0.4" />
        <ellipse cx="82" cy="64" rx="22" ry="56" strokeOpacity="0.34" />
        <ellipse cx="82" cy="64" rx="41" ry="56" strokeOpacity="0.28" />
        <path d="M10 42c44 10 100 10 144 0M6 64c48 4 104 4 152 0M10 86c44-10 100-10 144 0" strokeOpacity="0.3" />
        <path d="M82 2v124" strokeOpacity="0.22" />
      </svg>
      <svg className="cb-geo-compass" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 5l2.2 7-2.2 7-2.2-7L12 5z" fill="currentColor" fillOpacity="0.32" />
      </svg>
    </>
  )
}

export function CategoryBook({ category, index = 0 }) {
  const spec = BOOK_SPECS[category] || BOOK_SPECS.Science
  const mod = category.toLowerCase()
  const style = {
    '--cb-w': `${spec.w}px`,
    '--cb-h': `${spec.h}px`,
    '--cb-d': `${spec.d}px`,
    '--cb-accent': spec.accent,
    '--cb-bg': spec.bg,
    '--cb-label-sz': `${spec.labelSz}px`,
    '--cb-delay': spec.delay,
    '--cb-enter-delay': `${index * 60}ms`,
  }

  return (
    <div className={`cb-book cb-book--${mod}`} style={style} role="img" aria-label={`${category} books`}>
      <span className="cb-book__glow" aria-hidden="true" />
      <span className="cb-book__shadow" aria-hidden="true" />
      <div className="cb-book__lift" aria-hidden="true">
        <div className="cb-book__3d">
          <div className="cb-face cb-face--spine">
            <span className="cb-spine-band cb-spine-band--top" />
            <span className="cb-spine-band cb-spine-band--bot" />
          </div>
          <div className="cb-face cb-face--pages" />
          <div className="cb-face cb-face--top" />
          {category === 'Religion' && <span className="cb-ribbon" />}
          <div className="cb-face cb-face--front">
            <span className="cb-led" />
            <span className="cb-material" />
            <span className="cb-frame" />
            {category === 'History' && (
              <>
                <span className="cb-corner cb-corner--tl" />
                <span className="cb-corner cb-corner--tr" />
                <span className="cb-corner cb-corner--bl" />
                <span className="cb-corner cb-corner--br" />
              </>
            )}
            <BookEmblem category={category} />
            <span className="cb-label font-display">{category}</span>
          </div>
        </div>
      </div>
      <span className="cb-book__caption" aria-hidden="true">{category}</span>
    </div>
  )
}
