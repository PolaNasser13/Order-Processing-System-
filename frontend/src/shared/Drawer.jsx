import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import './Drawer.css'

const FOCUS_SELECTOR = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const EXIT_MS = 320

export function Drawer({ open, onClose, title, children, footer = null }) {
  const [rendered, setRendered] = useState(open)
  const [prevOpen, setPrevOpen] = useState(open)
  const panelRef = useRef(null)
  const triggerRef = useRef(null)
  const onCloseRef = useRef(onClose)

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setRendered(true)
  }

  const closing = !open && rendered

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (open || !rendered) return undefined
    const off = document.documentElement.dataset.motion === 'off'
    const id = window.setTimeout(() => setRendered(false), off ? 0 : EXIT_MS)
    return () => window.clearTimeout(id)
  }, [open, rendered])

  useEffect(() => {
    if (!open || !rendered) return undefined
    triggerRef.current = document.activeElement
    const focusables = panelRef.current?.querySelectorAll(FOCUS_SELECTOR)
    focusables?.[0]?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = Array.from(panelRef.current.querySelectorAll(FOCUS_SELECTOR))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (triggerRef.current?.isConnected) {
        triggerRef.current.focus()
      }
    }
  }, [open, rendered])

  if (!rendered) return null

  return (
    <div className={`obs-drawer-backdrop ${closing ? 'is-closing' : ''}`} role="presentation" onClick={onClose}>
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`obs-drawer ${closing ? 'is-closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="obs-drawer__head">
          <h2 className="obs-drawer__title font-display">{title}</h2>
          <button type="button" className="obs-drawer__close" aria-label="Close drawer" onClick={onClose}>
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="obs-drawer__body">{children}</div>
        {footer && <div className="obs-drawer__foot">{footer}</div>}
      </aside>
    </div>
  )
}
