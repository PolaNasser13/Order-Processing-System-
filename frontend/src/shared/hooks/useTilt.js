import { useEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion'
import { useMediaFine } from './useMediaFine'

export function useTilt(maxDeg = 10) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const fine = useMediaFine()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !fine) return

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      el.style.setProperty('--rx', `${(-py * maxDeg).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(px * maxDeg).toFixed(2)}deg`)
      el.style.setProperty('--px', `${((px + 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--py', `${((py + 0.5) * 100).toFixed(1)}%`)
    }

    const onLeave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [maxDeg, reduced, fine])

  return ref
}
