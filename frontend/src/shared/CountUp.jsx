import { useEffect, useState } from 'react'
import { getMotion } from './motion'

export function CountUp({ value = 0, decimals = 0, duration = 600 }) {
  const target = Number(value) || 0
  const [state, setState] = useState(() => ({
    target,
    value: getMotion() === 'off' ? target : 0,
  }))

  useEffect(() => {
    if (getMotion() === 'off' || duration <= 0) return

    let rafId = 0
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setState({ target, value: target * eased })
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    const onMotion = () => {
      if (getMotion() === 'off') {
        cancelAnimationFrame(rafId)
        setState({ target, value: target })
      }
    }
    window.addEventListener('motion-change', onMotion)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('motion-change', onMotion)
    }
  }, [target, duration])

  const shown = getMotion() === 'off' || duration <= 0 ? target : (state.target === target ? state.value : 0)
  return <span className="tabular">{shown.toFixed(decimals)}</span>
}
