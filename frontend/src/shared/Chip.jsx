import { getCategoryMeta } from './categories'
import { Icon } from './Icon'
import './Chip.css'

export function CategoryChip({ category }) {
  const meta = getCategoryMeta(category)

  return (
    <span
      className="obs-chip obs-chip--category"
      style={{ '--chip-color': meta.color }}
    >
      <Icon name={meta.icon} size={14} className="obs-chip__icon" />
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
