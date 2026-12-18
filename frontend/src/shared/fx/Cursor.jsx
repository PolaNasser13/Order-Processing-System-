import { useEffect, useRef, useState } from 'react'
import { useMediaFine } from '../hooks/useMediaFine'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './Cursor.css'

export function Cursor() {
  const fine = useMediaFine()
  const reduced = useReducedMotion()
  const dotRef = useRef(null)
  const trailRefs = useRef([])
  const [label, setLabel] = useState('')
  const [ripples, setRipples] = useState([])

  useEffect(() => {
    if (!fine || reduced) return

    const pos = { x: -100, y: -100 }
    const trail = Array.from({ length: 4 }, () => ({ x: -100, y: -100 }))
    let raf = 0

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      const hit = e.target.closest?.('[data-cursor], a, button')
      const next = hit?.getAttribute('data-cursor') || (hit ? 'Open' : '')
      setLabel((prev) => (prev === next ? prev : next))
    }

    const onDown = (e) => {
      const id = Date.now() + Math.random()
      setRipples((list) => [...list.slice(-3), { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => {
        setRipples((list) => list.filter((r) => r.id !== id))
      }, 520)
    }

    const tick = () => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      }
      let prevX = pos.x
      let prevY = pos.y
      trail.forEach((p, idx) => {
        p.x += (prevX - p.x) * 0.35
        p.y += (prevY - p.y) * 0.35
        prevX = p.x
        prevY = p.y
        const node = trailRefs.current[idx]
        if (node) {
          node.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${1 - idx * 0.18})`
        }
      })
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [fine, reduced])

  if (!fine || reduced) return null

  return (
    <div className="ink-cursor-layer" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <span
          key={idx}
          ref={(el) => { trailRefs.current[idx] = el }}
          className="ink-cursor__trail"
        />
      ))}
      <div ref={dotRef} className={`ink-cursor ${label ? 'is-active' : ''}`}>
        {label && <span className="ink-cursor__label font-mono-meta">{label}</span>}
      </div>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ink-cursor__ripple"
          style={{ left: `${r.x}px`, top: `${r.y}px` }}
        />
      ))}
    </div>
  )
}
