import { useEffect, useState } from 'react'

export function CountUp({ value = 0, decimals = 0, duration = 600 }) {
  const target = Number(value) || 0
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || duration <= 0) return

    let rafId = 0
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setCurrent(target * eased)
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, duration])

  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const shown = reduced ? target : current
  return <span className="tabular">{shown.toFixed(decimals)}</span>
}
