import { Button } from './Button'
import './DataState.css'

export function DataState({
  loading = false,
  error = '',
  empty = false,
  emptyTitle = 'Nothing to show here yet.',
  emptyAction = null,
  onRetry = null,
  skeletonRows = 4,
  children,
}) {
  if (loading) {
    return (
      <div className="obs-state obs-skeleton-list" aria-busy="true" aria-label="Loading">
        {Array.from({ length: skeletonRows }, (_, i) => (
          <div key={i} className="obs-skeleton-row" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="obs-state obs-panel obs-state--box" role="alert">
        <p className="obs-state__error">{error}</p>
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    )
  }

  if (empty) {
    return (
      <div className="obs-state obs-panel obs-state--box">
        <svg className="obs-state__art" viewBox="0 0 120 72" fill="none" aria-hidden="true">
          <path d="M18 56h84" stroke="var(--line-strong)" strokeWidth="1.5" />
          <path d="M36 56l20-26 16 10-20 16" stroke="var(--text-2)" strokeWidth="1.5" />
          <circle cx="88" cy="20" r="2" fill="var(--cyan)" className="obs-twinkle" />
          <circle cx="24" cy="24" r="1.5" fill="var(--violet)" className="obs-twinkle obs-twinkle--b" />
          <circle cx="64" cy="14" r="1.5" fill="var(--text-2)" className="obs-twinkle obs-twinkle--c" />
        </svg>
        <p className="obs-state__empty">{emptyTitle}</p>
        {emptyAction}
      </div>
    )
  }

  return children
}
