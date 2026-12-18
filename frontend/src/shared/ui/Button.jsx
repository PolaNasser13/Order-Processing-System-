import './Button.css'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  cursorLabel = 'Open',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      data-cursor={cursorLabel}
      className={`ink-btn ink-btn--${variant} ink-btn--${size} ${className}`.trim()}
      {...props}
    >
      <span className="ink-btn__fill" aria-hidden="true" />
      <span className="ink-btn__label">
        {loading ? 'Working...' : children}
      </span>
    </button>
  )
}
