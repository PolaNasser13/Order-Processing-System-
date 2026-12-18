import { useRef } from 'react'
import { useInView } from '../hooks/useInView'
import { gsap, ScrollTrigger, useGSAP, withMotionMedia } from '../motion'
import './Marquee.css'

export function Marquee({
  items = [],
  reverse = false,
  speed = 26,
  skewOnScroll = true,
  className = '',
}) {
  const [viewRef, inView] = useInView()
  const trackWrapRef = useRef(null)

  useGSAP(() => {
    if (!skewOnScroll || !trackWrapRef.current) return
    const setSkew = gsap.quickTo(trackWrapRef.current, 'skewX', { duration: 0.25, ease: 'power2.out' })

    return withMotionMedia(() => {
      const trigger = ScrollTrigger.create({
        onUpdate: (self) => {
          const velocity = self.getVelocity()
          const angle = Math.max(-9, Math.min(9, (velocity / 320) * (reverse ? -1 : 1)))
          setSkew(angle)
        },
      })
      return () => trigger.kill()
    })
  }, { scope: trackWrapRef, dependencies: [reverse, skewOnScroll] })

  const content = items.map((item, idx) => (
    <span key={idx} className="ink-marquee__item">
      <span>{item}</span>
      <span className="ink-marquee__sep" aria-hidden="true">/</span>
    </span>
  ))

  return (
    <div
      ref={viewRef}
      className={`ink-marquee ${inView ? '' : 'anim-paused'} ${className}`.trim()}
    >
      <div
        ref={trackWrapRef}
        className={`ink-marquee__track ${reverse ? 'is-reverse' : ''}`.trim()}
        style={{ '--marquee-dur': `${speed}s` }}
      >
        <div className="ink-marquee__group">{content}</div>
        <div className="ink-marquee__group" aria-hidden="true">{content}</div>
      </div>
    </div>
  )
}
