import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText as GsapSplitText, useGSAP, withMotionMedia } from '../motion'
import { useMediaFine } from '../hooks/useMediaFine'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './SplitText.css'

export function SplitText({
  children,
  as: Tag = 'h1',
  interactive = false,
  scroll = false,
  className = '',
}) {
  const hostRef = useRef(null)
  const fine = useMediaFine()
  const reduced = useReducedMotion()

  useGSAP(() => {
    const el = hostRef.current
    if (!el) return

    return withMotionMedia(() => {
      const split = new GsapSplitText(el, { type: 'chars, words' })
      const tweenConfig = {
        opacity: 0,
        y: 36,
        rotate: -4,
        stagger: 0.022,
        duration: 0.65,
        ease: 'power3.out',
      }
      if (scroll) {
        tweenConfig.scrollTrigger = { trigger: el, start: 'top 86%', once: true }
      }
      gsap.from(split.chars, tweenConfig)

      let cleanupMove = null
      let trigger = null

      if (interactive && fine && !reduced) {
        const onMove = (e) => {
          split.chars.forEach((ch) => {
            const rect = ch.getBoundingClientRect()
            const dist = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2))
            const prox = Math.max(0, 1 - dist / 240)
            const wght = Math.round(500 + prox * 300)
            const wdth = Math.round(82 + prox * 18)
            ch.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}`
          })
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        cleanupMove = () => window.removeEventListener('pointermove', onMove)

        trigger = ScrollTrigger.create({
          onUpdate: (self) => {
            const skew = Math.max(-6, Math.min(6, self.getVelocity() / 420))
            gsap.to(el, { skewX: skew, duration: 0.2, overwrite: 'auto' })
          },
        })
      }

      return () => {
        cleanupMove?.()
        trigger?.kill()
        split.revert()
      }
    })
  }, { scope: hostRef, dependencies: [interactive, scroll, fine, reduced] })

  return (
    <Tag ref={hostRef} className={`ink-split ${interactive ? 'ink-split--interactive' : ''} ${className}`.trim()}>
      {children}
    </Tag>
  )
}
