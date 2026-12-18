import './Spinner.css'

export function Spinner({ size = 'md', label = 'Loading' }) {
  return (
    <span className={`ink-spinner ink-spinner--${size}`} role="status" aria-label={label}>
      <svg viewBox="0 0 36 36" className="ink-spinner__svg anim-spin-slow">
        <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="56 32" />
        <path d="M18 2v6M18 28v6M2 18h6M28 18h6" stroke="currentColor" strokeWidth="2" />
      </svg>
    </span>
  )
}
