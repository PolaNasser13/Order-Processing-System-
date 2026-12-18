import './EmptyState.css'

export function EmptyState({
  title = 'Nothing on this shelf yet',
  description = 'Try another shelf or check back after the midnight press run.',
  action = null,
  className = '',
}) {
  return (
    <div className={`ink-empty brutal-frame ${className}`.trim()}>
      <svg className="ink-empty__art" viewBox="0 0 220 120" fill="none" aria-hidden="true">
        <line x1="12" y1="98" x2="208" y2="98" stroke="currentColor" strokeWidth="3" />
        <rect x="30" y="34" width="26" height="64" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="64" y="22" width="30" height="76" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <g className="anim-sway" style={{ transformOrigin: '132px 98px' }}>
          <rect x="114" y="28" width="26" height="70" fill="var(--accent)" stroke="currentColor" strokeWidth="2" />
          <line x1="121" y1="40" x2="133" y2="40" stroke="var(--ink-midnight)" strokeWidth="2" />
          <line x1="121" y1="48" x2="133" y2="48" stroke="var(--ink-midnight)" strokeWidth="2" />
        </g>
        <circle cx="176" cy="44" r="16" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" className="anim-spin-slow" />
      </svg>
      <h3 className="ink-empty__title">{title}</h3>
      <p className="ink-empty__desc">{description}</p>
      {action && <div className="ink-empty__action">{action}</div>}
    </div>
  )
}
