import './IconButton.css'

export function IconButton({
  icon,
  label,
  variant = 'outline',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-cursor="Tap"
      className={`ink-icon-btn ink-icon-btn--${variant} ink-icon-btn--${size} ${className}`.trim()}
      {...props}
    >
      <span className="ink-icon-btn__glyph" aria-hidden="true">
        {icon}
      </span>
    </button>
  )
}
