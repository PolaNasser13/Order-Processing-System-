import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import './Toast.css'

const ToastContext = createContext(null)
const EXIT_MS = 200

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const timersRef = useRef(new Map())

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
    }
  }, [])

  const removeNow = useCallback((id) => {
    const t = timersRef.current.get(id)
    if (t) {
      window.clearTimeout(t)
      timersRef.current.delete(id)
    }
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const dismiss = useCallback((id) => {
    const off = document.documentElement.dataset.motion === 'off'
    const existing = timersRef.current.get(id)
    if (existing) window.clearTimeout(existing)
    if (off) {
      removeNow(id)
      return
    }
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, leaving: true } : item)))
    const exitId = window.setTimeout(() => removeNow(id), EXIT_MS)
    timersRef.current.set(id, exitId)
  }, [removeNow])

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev.slice(-3), { id, message, tone, leaving: false }])
    if (tone !== 'error') {
      const autoId = window.setTimeout(() => dismiss(id), 4000)
      timersRef.current.set(id, autoId)
    }
  }, [dismiss])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="obs-toast-stack" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`obs-toast obs-toast--${item.tone} ${item.leaving ? 'is-leaving' : ''}`} role="status">
            <Icon name={item.tone === 'error' ? 'alert' : 'check'} size={18} />
            <span className="obs-toast__msg">{item.message}</span>
            <button
              type="button"
              className="obs-toast__close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(item.id)}
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useToast() {
  return useContext(ToastContext)
}
