import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Galaxy } from './Galaxy'
import { Starfield } from './Starfield'
import './Space.css'

function computeLayout(vw, vh, mode) {
  const mobile = vw < 992
  const rawD = mobile
    ? Math.max(260, Math.min(360, vw * 0.72))
    : Math.max(440, Math.min(780, vh * 0.64))
  const maxD = mobile ? vw - 16 : (vw >= 1500 ? (vw * 0.5 - 488) * 2 : vw - 440 - 64)
  const baseW = Math.round(Math.min(rawD, maxD))
  const baseH = Math.round(baseW * 0.72)

  let w = baseW
  let h = baseH
  let cx = 0
  let cy = 0
  let opacity = 1

  if (mode === 'auth') {
    cx = mobile ? vw * 0.5 : (vw >= 1500 ? vw * 0.5 : (vw - 440 - 64) * 0.5)
    cy = mobile ? vh * 0.2 : vh * 0.4
  } else {
    w = mobile ? 140 : 200
    h = Math.round(w * 0.72)
    cx = vw - vw * 0.03 - w * 0.5
    cy = vh - vh * 0.06 - h * 0.5
    opacity = 0.6
  }

  return {
    baseW,
    baseH,
    w,
    h,
    cx,
    cy,
    scale: w / baseW,
    opacity,
    tx: cx - baseW * 0.5,
    ty: cy - baseH * 0.5,
    mobile,
  }
}

export function Space() {
  const { pathname } = useLocation()
  const mode = pathname === '/auth' ? 'auth' : 'app'
  const [vp, setVp] = useState(() => ({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight }))
  const starDrawRef = useRef(null)
  const galaxyDrawRef = useRef(null)
  const elapsedRef = useRef(0)
  const layout = useMemo(() => computeLayout(vp.w, vp.h, mode), [vp.w, vp.h, mode])

  useLayoutEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--galaxy-x', `${Math.round(layout.cx)}px`)
    root.setProperty('--galaxy-y', `${Math.round(layout.cy)}px`)
    root.setProperty('--galaxy-w', `${layout.w}px`)
    root.setProperty('--galaxy-h', `${layout.h}px`)
    galaxyDrawRef.current?.(elapsedRef.current)
  }, [layout])

  useEffect(() => {
    const onResize = () => setVp({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    let rafId = 0
    let lastTs = 0
    let frame = 0
    let active = true

    const drawStatic = () => {
      starDrawRef.current?.(0, elapsedRef.current, false)
      galaxyDrawRef.current?.(elapsedRef.current)
    }

    const step = (ts) => {
      if (!active) return
      const dt = lastTs ? Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)) : 0
      lastTs = ts
      elapsedRef.current += dt
      starDrawRef.current?.(dt, elapsedRef.current, true)
      if (frame % 2 === 0) galaxyDrawRef.current?.(elapsedRef.current)
      frame += 1
      rafId = window.requestAnimationFrame(step)
    }

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTs = 0
    }

    const sync = () => {
      const off = document.documentElement.dataset.motion === 'off'
      if (off || document.hidden) {
        stop()
        if (off) drawStatic()
        return
      }
      if (!rafId && active) {
        lastTs = 0
        rafId = window.requestAnimationFrame(step)
      }
    }

    drawStatic()
    sync()
    window.addEventListener('motion-change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      active = false
      stop()
      window.removeEventListener('motion-change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="space" aria-hidden="true">
      <Starfield drawRef={starDrawRef} />
      <Galaxy layout={layout} drawRef={galaxyDrawRef} />
    </div>
  )
}
