import { useState } from 'react'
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
  coverUrl = null,
  compact = false,
  outOfStock = false,
  className = '',
  onCoverLoad,
  onCoverError,
}) {
  const [loadedUrl, setLoadedUrl] = useState('')
  const [failedUrl, setFailedUrl] = useState('')
  const meta = getCategoryMeta(category)
  const j = meta.jacket
  const url = typeof coverUrl === 'string' && coverUrl.trim() ? coverUrl.trim() : ''
  const showImg = Boolean(url) && failedUrl !== url
  const isLoaded = showImg && loadedUrl === url

  const handleLoad = () => {
    setLoadedUrl(url)
    onCoverLoad?.(url)
  }

  const handleError = () => {
    setFailedUrl(url)
    setLoadedUrl('')
    onCoverError?.(url)
  }

  return (
    <div
      className={`obs-cover ${compact ? 'obs-cover--compact' : ''} ${isLoaded ? 'has-cover' : ''} ${outOfStock ? 'is-out' : ''} ${className}`.trim()}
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
      {!compact && (
        <div className="obs-cover__type">
          <div className="obs-cover__title font-display">{title}</div>
          {author && <div className="obs-cover__author">{author}</div>}
        </div>
      )}
      {showImg && (
        <img
          src={url}
          alt={title}
          width={200}
          height={300}
          loading="lazy"
          decoding="async"
          className={`obs-cover__img ${isLoaded ? 'is-loaded' : ''}`}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      <span className="obs-cover__vignette" />
      <span className="obs-cover__sheen" />
      <span className="obs-cover__crease" />
    </div>
  )
}
