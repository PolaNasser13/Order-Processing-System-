import { useEffect, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'

export function useCountUp(target, active = true, duration = 1100) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)
  const instant = reduced || duration <= 0

  useEffect(() => {
    if (!active || instant) return

    let rafId = 0
    const start = performance.now()

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setValue(target)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [target, active, duration, instant])

  if (!active) return 0
  return instant ? target : value
}
