import './Toast.css'

export function Toast({
  message,
  tone = 'info',
  onClose,
  className = '',
}) {
  if (!message) return null

  return (
    <div
      role="status"
      className={`ink-toast ink-toast--${tone} ${tone === 'error' ? 'anim-shake' : 'anim-rise'} ${className}`.trim()}
    >
      <span className="ink-toast__mark" aria-hidden="true">
        {tone === 'success' ? (
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
            <path className="ink-toast__check" d="M3 10.5l4.5 4.5L17 5" stroke="currentColor" strokeWidth="2.4" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
            <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M10 6v5M10 13.5v1" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
      </span>
      <span className="ink-toast__msg font-mono-meta">{message}</span>
      {onClose && (
        <button type="button" className="ink-toast__close" onClick={onClose} aria-label="Dismiss message">
          ×
        </button>
      )}
    </div>
  )
}
