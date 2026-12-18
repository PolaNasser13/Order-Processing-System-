import './Tabs.css'

export function Tabs({ items = [], activeId, onChange, className = '' }) {
  return (
    <div className={`ink-tabs ${className}`.trim()} role="tablist">
      {items.map((item) => {
        const active = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange?.(item.id)}
            className={`ink-tabs__tab font-mono-meta ${active ? 'is-active' : ''}`.trim()}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="ink-tabs__count">{item.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
