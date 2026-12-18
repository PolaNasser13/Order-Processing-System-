import { useRef } from 'react'
import { useMediaFine } from '../hooks/useMediaFine'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './Spotlight.css'

export function Spotlight({ children, revealLayer = null, className = '' }) {
  const ref = useRef(null)
  const fine = useMediaFine()
  const reduced = useReducedMotion()

  const onMove = (e) => {
    if (!fine || reduced || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    ref.current.style.setProperty('--lx', `${x.toFixed(1)}%`)
    ref.current.style.setProperty('--ly', `${y.toFixed(1)}%`)
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className={`ink-lamp ${className}`.trim()}
    >
      {revealLayer && (
        <div className="ink-lamp__reveal" aria-hidden="true">
          {revealLayer}
        </div>
      )}
      <div className="ink-lamp__content">{children}</div>
    </div>
  )
}
