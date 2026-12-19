import { getCategoryMeta } from './categories'
import { Icon } from './Icon'
import './BookCover.css'

export function BookCover({
  title,
  author = '',
  category = 'Science',
  compact = false,
  className = '',
}) {
  const meta = getCategoryMeta(category)

  return (
    <div
      className={`obs-cover ${compact ? 'obs-cover--compact' : ''} ${className}`.trim()}
      style={{ '--cover-bg': meta.coverBg, '--cover-accent': meta.color }}
      aria-hidden="true"
    >
      <span className="obs-cover__spine" />
      <span className="obs-cover__frame" />
      <div className="obs-cover__body">
        <Icon name={meta.icon} className="obs-cover__icon" />
        {!compact && (
          <div className="obs-cover__meta">
            <div className="obs-cover__title font-display">{title}</div>
            {author && <div className="obs-cover__author">{author}</div>}
          </div>
        )}
      </div>
    </div>
  )
}
