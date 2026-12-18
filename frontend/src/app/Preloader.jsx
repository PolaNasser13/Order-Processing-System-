import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../shared/motion'
import './Preloader.css'

const KEY = 'inkwell_preloaded'

export function Preloader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return false
    return !window.sessionStorage.getItem(KEY)
  })
  const [count, setCount] = useState(0)
  const rootRef = useRef(null)

  const finish = () => {
    window.sessionStorage.setItem(KEY, '1')
    setVisible(false)
  }

  useEffect(() => {
    if (!visible || !rootRef.current) return
    const state = { val: 0 }
    const tl = gsap.timeline({ onComplete: finish })

    tl.to(state, {
      val: 100,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: () => setCount(Math.round(state.val)),
    }).to(rootRef.current, {
      yPercent: -100,
      duration: 0.45,
      ease: 'expo.inOut',
    })

    return () => tl.kill()
  }, [visible])

  if (!visible) return null

  return (
    <div ref={rootRef} className="ink-preloader" aria-label="Loading Inkwell Books">
      <div className="ink-preloader__inner">
        <div className="ink-preloader__drop" aria-hidden="true" />
        <div className="ink-preloader__label font-mono-meta">PRESS RUN / VOL. 04</div>
        <div className="ink-preloader__count font-mono-meta">
          {String(count).padStart(3, '0')}
        </div>
        <button type="button" className="ink-preloader__skip font-mono-meta" onClick={finish}>
          Skip intro
        </button>
      </div>
    </div>
  )
}
