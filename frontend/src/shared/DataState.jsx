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
        <svg className="obs-state__art" viewBox="0 0 64 48" fill="none" stroke="var(--text-2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M32 12V40" />
          <path d="M32 12C26.5 8.5 18 8 8 10V38C18 36 26.5 36.5 32 40" />
          <path d="M32 12C37.5 8.5 46 8 56 10V38C46 36 37.5 36.5 32 40" />
        </svg>
        <p className="obs-state__empty">{emptyTitle}</p>
        {emptyAction}
      </div>
    )
  }

  return children
}
