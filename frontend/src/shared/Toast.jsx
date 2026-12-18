import { createContext, useContext, useState } from 'react'
import { Icon } from './Icon'
import './Toast.css'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])

  const dismiss = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const showToast = (message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev.slice(-3), { id, message, tone }])
    if (tone !== 'error') {
      setTimeout(() => dismiss(id), 4000)
    }
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="obs-toast-stack" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`obs-toast obs-toast--${item.tone}`} role="status">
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
