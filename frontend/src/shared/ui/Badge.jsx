import './Badge.css'

export function Badge({
  children,
  tone = 'lime',
  stamp = false,
  className = '',
}) {
  return (
    <span
      className={`ink-badge ink-badge--${tone} ${stamp || tone === 'paid' ? 'anim-stamp' : ''} font-mono-meta ${className}`.trim()}
    >
      {children}
    </span>
  )
}
