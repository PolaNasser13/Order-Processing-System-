import './PageHeader.css'

export function PageHeader({ title, subtitle = '', action = null }) {
  return (
    <header className="obs-pagehead">
      <div className="obs-pagehead__left">
        <h1 className="obs-pagehead__title font-display">{title}</h1>
        {subtitle && <p className="obs-pagehead__sub">{subtitle}</p>}
      </div>
      {action && <div className="obs-pagehead__action">{action}</div>}
    </header>
  )
}
