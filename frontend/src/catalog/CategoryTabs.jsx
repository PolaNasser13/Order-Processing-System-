import { useLayoutEffect, useRef } from 'react'
import { CATEGORY_LIST, getCategoryMeta } from '../shared/categories'
import { Icon } from '../shared/Icon'
import './CategoryTabs.css'

export function CategoryTabs({ selected, onSelect }) {
  const stripRef = useRef(null)
  const barRef = useRef(null)
  const btnRefs = useRef({})

  const activeKey = selected || 'ALL'
  const activeColor = selected ? getCategoryMeta(selected).color : 'var(--blue)'

  useLayoutEffect(() => {
    const strip = stripRef.current
    const bar = barRef.current
    const btn = btnRefs.current[activeKey]
    if (!strip || !bar || !btn) return undefined

    const position = () => {
      const left = btn.offsetLeft
      const width = btn.offsetWidth
      bar.style.transform = `translateX(${left}px) scaleX(${width / 100})`
    }

    position()
    const ro = new ResizeObserver(position)
    ro.observe(strip)
    ro.observe(btn)
    return () => ro.disconnect()
  }, [activeKey])

  const renderTab = (key, label, icon, accent) => {
    const active = activeKey === key
    return (
      <button
        key={key}
        ref={(el) => { btnRefs.current[key] = el }}
        type="button"
        className={`obs-cat-tab ${active ? 'is-selected' : ''}`}
        style={{ '--cat-accent': accent }}
        aria-pressed={active}
        onClick={() => onSelect(key === 'ALL' ? '' : key)}
      >
        <Icon name={icon} size={15} className="obs-cat-tab__icon" />
        <span>{label}</span>
      </button>
    )
  }

  return (
    <div ref={stripRef} className="obs-cat-tabs" role="group" aria-label="Book categories">
      {renderTab('ALL', 'All', 'book', 'var(--blue)')}
      {CATEGORY_LIST.map((cat) => {
        const meta = getCategoryMeta(cat)
        return renderTab(cat, cat, meta.icon, meta.color)
      })}
      <span
        ref={barRef}
        className="obs-cat-tabs__bar"
        style={{ '--cat-accent': activeColor }}
        aria-hidden="true"
      />
    </div>
  )
}
