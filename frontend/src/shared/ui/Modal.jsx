import { useEffect } from 'react'
import { IconButton } from './IconButton'
import './Modal.css'

export function Modal({
  open,
  onClose,
  title,
  children,
  footer = null,
  className = '',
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
    <div className="ink-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`ink-modal brutal-frame anim-bounce-in ${className}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-modal__head">
          <h3 className="ink-modal__title">{title}</h3>
          <IconButton
            label="Close dialog"
            onClick={onClose}
            size="sm"
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.2" />
              </svg>
            }
          />
        </div>
        <div className="ink-modal__body">{children}</div>
        {footer && <div className="ink-modal__footer">{footer}</div>}
      </div>
    </div>
  )
}
