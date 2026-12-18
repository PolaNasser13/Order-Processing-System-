import { useEffect } from 'react'
import { IconButton } from './IconButton'
import './Drawer.css'

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer = null,
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="ink-drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        aria-label={title}
        className={`ink-drawer ink-drawer--${side}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-drawer__head">
          <span className="font-mono-meta ink-drawer__title">{title}</span>
          <IconButton
            label="Close drawer"
            size="sm"
            onClick={onClose}
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.2" />
              </svg>
            }
          />
        </div>
        <div className="ink-drawer__body">{children}</div>
        {footer && <div className="ink-drawer__footer">{footer}</div>}
      </aside>
    </div>
  )
}
