import { useEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion'
import { useMediaFine } from './useMediaFine'

export function useMagnetic(strength = 0.28) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const fine = useMediaFine()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !fine) return

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
    }

    const onLeave = () => {
      el.style.transform = 'translate3d(0, 0, 0)'
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.style.transform = ''
    }
  }, [strength, reduced, fine])

  return ref
}
