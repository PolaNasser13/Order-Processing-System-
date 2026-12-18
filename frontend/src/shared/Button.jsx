import './Button.css'

export function OrbitSpinner({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="obs-orbit" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx="12" cy="4" r="2.2" fill="currentColor" />
    </svg>
  )
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`obs-btn obs-btn--${variant} obs-btn--${size} ${className}`.trim()}
      {...props}
    >
      {loading && <OrbitSpinner size={16} />}
      <span>{children}</span>
    </button>
  )
}
