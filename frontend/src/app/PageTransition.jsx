import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '../shared/motion'
import './PageTransition.css'

const ROUTE_COLORS = {
  '/': 'var(--vermilion)',
  '/books': 'var(--acid-lime)',
  '/cart': 'var(--gold)',
  '/orders': 'var(--cobalt)',
  '/login': 'var(--rose)',
  '/design': 'var(--vermilion)',
}

export function PageTransition({ children }) {
  const { pathname } = useLocation()
  const firstMount = useRef(true)
  const curtainRef = useRef(null)
  const pageRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (firstMount.current) {
      firstMount.current = false
      return
    }
    if (prefersReducedMotion() || !curtainRef.current || !pageRef.current) return

    const color = ROUTE_COLORS[pathname] || 'var(--sepia)'
    curtainRef.current.style.backgroundColor = color

    const tl = gsap.timeline()
    tl.fromTo(
      curtainRef.current,
      { scaleX: 1, transformOrigin: 'left' },
      { scaleX: 0, transformOrigin: 'right', duration: 0.44, ease: 'expo.inOut' }
    ).fromTo(
      pageRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out' },
      '-=0.22'
    )

    return () => tl.kill()
  }, [pathname])

  return (
    <div className="ink-transition">
      <div ref={curtainRef} className="ink-transition__curtain" aria-hidden="true" />
      <main ref={pageRef} className="ink-transition__body">
        {children}
      </main>
    </div>
  )
}
