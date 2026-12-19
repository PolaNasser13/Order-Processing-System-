import { getCategoryMeta } from './categories'
import { CoverMark } from './coverMarks'
import './BookCover.css'

function titleSizeCqw(title = '') {
  const len = title.trim().length
  if (len <= 8) return 14.5
  if (len <= 14) return 12.2
  if (len <= 22) return 10.2
  if (len <= 32) return 8.8
  if (len <= 42) return 7.6
  if (len <= 52) return 6.8
  return 6.0
}

export function BookCover({
  title,
  author = '',
  category = 'Science',
  compact = false,
  outOfStock = false,
  className = '',
}) {
  const meta = getCategoryMeta(category)
  const j = meta.jacket

  return (
    <div
      className={`obs-cover ${compact ? 'obs-cover--compact' : ''} ${outOfStock ? 'is-out' : ''} ${className}`.trim()}
      style={{
        '--cover-field': j.field,
        '--cover-ink': j.ink,
        '--cover-cream': j.cream,
        '--cover-spot': j.spot,
        '--cover-text': j.text,
        '--cover-title-sz': `${titleSizeCqw(title)}cqw`,
      }}
      aria-hidden="true"
    >
      <CoverMark category={category} palette={j} />
      <svg className="obs-cover__grain" aria-hidden="true">
        <rect width="100%" height="100%" filter="url(#obs-paper-grain)" />
      </svg>
      <span className="obs-cover__vignette" />
      <span className="obs-cover__crease" />
      {!compact && (
        <div className="obs-cover__type">
          <div className="obs-cover__title font-display">{title}</div>
          {author && <div className="obs-cover__author">{author}</div>}
        </div>
      )}
    </div>
  )
}
