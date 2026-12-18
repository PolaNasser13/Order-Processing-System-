import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../motion'
import './FlyToCart.css'

export function FlyToCart() {
  const [flyer, setFlyer] = useState(null)
  const cloneRef = useRef(null)

  useEffect(() => {
    const onFly = (e) => {
      const { rect, color } = e.detail || {}
      const target = document.querySelector('[data-cart-target]')
      if (!rect || !target || prefersReducedMotion()) {
        window.dispatchEvent(new CustomEvent('inkwell:cart-bump'))
        return
      }
      const targetRect = target.getBoundingClientRect()
      setFlyer({
        key: Date.now(),
        fromX: rect.left + rect.width / 2,
        fromY: rect.top + rect.height / 2,
        toX: targetRect.left + targetRect.width / 2,
        toY: targetRect.top + targetRect.height / 2,
        color,
      })
    }

    window.addEventListener('inkwell:fly-to-cart', onFly)
    return () => window.removeEventListener('inkwell:fly-to-cart', onFly)
  }, [])

  useEffect(() => {
    if (!flyer || !cloneRef.current) return
    const el = cloneRef.current
    const dx = flyer.toX - flyer.fromX
    const dy = flyer.toY - flyer.fromY

    const tl = gsap.timeline({
      onComplete: () => {
        window.dispatchEvent(new CustomEvent('inkwell:cart-bump'))
        setFlyer(null)
      },
    })

    tl.fromTo(
      el,
      { x: 0, y: 0, scale: 1, rotate: -6, opacity: 1 },
      { x: dx * 0.5, y: Math.min(dy * 0.5, -70) - 40, scale: 1.15, rotate: 12, duration: 0.28, ease: 'power2.out' }
    ).to(el, { x: dx, y: dy, scale: 0.35, rotate: 24, opacity: 0.4, duration: 0.32, ease: 'power2.in' })

    return () => tl.kill()
  }, [flyer])

  if (!flyer) return null

  return (
    <div
      ref={cloneRef}
      key={flyer.key}
      className="ink-flyer"
      style={{ left: `${flyer.fromX}px`, top: `${flyer.fromY}px`, backgroundColor: flyer.color }}
      aria-hidden="true"
    />
  )
}
