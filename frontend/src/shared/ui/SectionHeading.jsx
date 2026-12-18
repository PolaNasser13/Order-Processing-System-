import './SectionHeading.css'

export function SectionHeading({
  folio = '',
  title,
  subtitle = '',
  scribble = false,
  align = 'left',
  className = '',
}) {
  return (
    <header className={`ink-heading ink-heading--${align} ${className}`.trim()}>
      {folio && (
        <div className="ink-heading__folio font-mono-meta">
          <span className="ink-heading__dot" aria-hidden="true" />
          <span>{folio}</span>
        </div>
      )}
      <h2 className="ink-heading__title">
        <span className="ink-heading__word">
          {title}
          {scribble && (
            <svg className="ink-heading__scribble" viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M2 10 Q 55 2, 110 8 T 218 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
      </h2>
      {subtitle && <p className="ink-heading__sub">{subtitle}</p>}
    </header>
  )
}
