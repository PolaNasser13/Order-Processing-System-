import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getMotion } from '../motion'
import { Astronaut } from './Astronaut'
import { BlackHole } from './BlackHole'
import { Equations } from './Equations'
import { GravityWell } from './GravityWell'
import { Planets } from './Planets'
import { Ship } from './Ship'
import { Starfield } from './Starfield'
import './Space.css'

export function Space() {
  const { pathname } = useLocation()
  const mode = pathname.startsWith('/auth') ? 'hero' : 'ambient'
  const modeRef = useRef(mode)
  const starsRef = useRef(null)
  const wellRef = useRef(null)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    let rafId = 0
    let lastNow = performance.now()
    let warpUntil = 0
    let motionOn = getMotion() === 'on'

    const drawStatic = (now) => {
      starsRef.current?.draw(0, now, modeRef.current, false, 0)
      wellRef.current?.draw(0, now)
    }

    const tick = (now) => {
      const dtMs = Math.min(50, Math.max(0, now - lastNow))
      lastNow = now
      if (!document.hidden && motionOn) {
        const warp = now < warpUntil ? (warpUntil - now) / 900 : 0
        starsRef.current?.draw(dtMs / 1000, now, modeRef.current, true, warp)
        wellRef.current?.draw(dtMs / 1000, now)
      }
      if (motionOn) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onWarp = () => {
      warpUntil = performance.now() + 900
    }

    const onMotion = (e) => {
      motionOn = (e.detail?.motion || getMotion()) === 'on'
      cancelAnimationFrame(rafId)
      if (motionOn) {
        lastNow = performance.now()
        rafId = requestAnimationFrame(tick)
      } else {
        drawStatic(performance.now())
      }
    }

    const onVisibility = () => {
      document.documentElement.classList.toggle('is-tab-hidden', document.hidden)
      if (!document.hidden) lastNow = performance.now()
    }

    const onResize = () => {
      if (!motionOn) drawStatic(performance.now())
    }

    drawStatic(lastNow)
    if (motionOn) {
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('sky-warp', onWarp)
    window.addEventListener('motion-change', onMotion)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('sky-warp', onWarp)
      window.removeEventListener('motion-change', onMotion)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      document.documentElement.classList.remove('is-tab-hidden')
    }
  }, [])

  return (
    <div className={`space space--${mode}`} aria-hidden="true">
      <div className="space__base" />
      <div className="space__nebula space__nebula--a" />
      <div className="space__nebula space__nebula--b" />
      <div className="space__nebula space__nebula--c" />
      <Starfield controllerRef={starsRef} />
      <div className="space__layer space__layer--well">
        <div className="space__well-box">
          <GravityWell controllerRef={wellRef} />
        </div>
      </div>
      <div className="space__layer space__layer--bh">
        <BlackHole />
      </div>
      <Planets />
      <Ship />
      <Astronaut />
      <Equations />
      <div className="space__vignette" />
    </div>
  )
}
