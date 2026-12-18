import { useEffect, useState } from 'react'
import { getMotion } from './motion'

export function CountUp({ value = 0, decimals = 0, duration = 600 }) {
  const target = Number(value) || 0
  const [current, setCurrent] = useState(() => (getMotion() === 'off' ? target : 0))

  useEffect(() => {
    if (getMotion() === 'off' || duration <= 0) {
      setCurrent(target)
      return
    }

    let rafId = 0
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setCurrent(target * eased)
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    const onMotion = () => {
      if (getMotion() === 'off') {
        cancelAnimationFrame(rafId)
        setCurrent(target)
      }
    }
    window.addEventListener('motion-change', onMotion)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('motion-change', onMotion)
    }
  }, [target, duration])

  return <span className="tabular">{current.toFixed(decimals)}</span>
}
