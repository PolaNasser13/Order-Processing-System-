import './Chip.css'

const CAT_COLORS = {
  Science: 'var(--cyan)',
  Art: 'var(--magenta)',
  Religion: 'var(--amber)',
  History: 'var(--violet)',
  Geography: 'var(--blue)',
}

export function CategoryChip({ category }) {
  const dotColor = CAT_COLORS[category] || 'var(--blue)'

  return (
    <span className="obs-chip obs-chip--category">
      <span className="obs-chip__dot" style={{ backgroundColor: dotColor }} aria-hidden="true" />
      <span>{category}</span>
    </span>
  )
}

export function StatusChip({ status }) {
  const tone = String(status || '').toLowerCase()
  return (
    <span key={tone} className={`obs-chip obs-chip--${tone}`}>
      {status}
    </span>
  )
}
