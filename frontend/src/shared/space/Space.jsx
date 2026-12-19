import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Galaxy } from './Galaxy'
import { Starfield } from './Starfield'
import './Space.css'

function computeLayout(vw, vh, mode) {
  const mobile = vw < 1000
  const cardW = mobile ? Math.min(480, vw - 32) : Math.max(440, Math.min(560, Math.round(vw * 0.285)))
  const cardRight = mobile ? 0 : Math.round(vw * 0.06)
  const cardLeft = mobile ? 0 : vw - cardRight - cardW

  const cx = mobile ? vw * 0.5 : vw * (vw >= 1320 ? 0.33 : 0.32)
  const sideGap = vw >= 1400 ? 40 : 28
  const maxStageW = mobile
    ? vw - 24
    : Math.max(260, Math.floor(2 * Math.min(cx - 16, cardLeft - sideGap - cx)))

  const bookGap = mobile
    ? Math.max(6, Math.min(18, Math.round(vw * 0.02)))
    : Math.max(18, Math.min(28, Math.round(18 + ((vw - 1280) / 640) * 10)))

  const targetUnit = Math.max(104, Math.min(176, vw * 0.086))
  const rawBookScale = mobile ? Math.min(0.86, (vw - 24 - bookGap * 4) / 676) : targetUnit / 135.2
  const widthCapScale = (maxStageW - bookGap * 4) / 676

  const rawD = mobile
    ? Math.max(260, Math.min(420, vw * 0.72, vh * 0.38))
    : Math.min(vw * 0.44, vh * 0.72)
  let baseW = Math.round(Math.min(rawD, maxStageW))
  let baseH = Math.round(baseW * 0.66)

  let bookScale = Math.max(0.45, Math.min(rawBookScale, widthCapScale))
  let bookMaxH = Math.round(186 * bookScale)
  let stageGap = mobile ? 12 : Math.max(10, Math.min(22, Math.round(vh * 0.018)))
  let shelfFoot = mobile ? 26 : 36

  if (!mobile) {
    const maxClusterH = Math.max(360, vh - 112)
    if (baseH + stageGap + bookMaxH + shelfFoot > maxClusterH) {
      const availForGalaxy = maxClusterH - stageGap - bookMaxH - shelfFoot
      if (availForGalaxy >= Math.round(maxClusterH * 0.56)) {
        baseH = availForGalaxy
        baseW = Math.min(maxStageW, Math.round(baseH / 0.66))
      } else {
        baseH = Math.round(maxClusterH * 0.6)
        baseW = Math.min(maxStageW, Math.round(baseH / 0.66))
        bookMaxH = Math.max(110, maxClusterH - baseH - stageGap - shelfFoot)
        bookScale = Math.max(0.45, Math.min(bookScale, bookMaxH / 186))
      }
      baseH = Math.round(baseW * 0.66)
    }
  }

  let w = baseW
  let h = baseH
  let cy = 0
  let opacity = 1
  let shelfTop = 0

  if (mode === 'auth') {
    if (mobile) {
      cy = Math.max(Math.round(baseH * 0.5 + 64), Math.round(vh * 0.24))
      shelfTop = Math.round(cy + baseH * 0.5 + stageGap)
    } else {
      const clusterH = baseH + stageGap + bookMaxH + shelfFoot
      const topY = Math.max(64, Math.round((vh - clusterH) * 0.5))
      cy = Math.round(topY + baseH * 0.5)
      shelfTop = Math.round(topY + baseH + stageGap)
    }
  } else {
    w = mobile ? 140 : 200
    h = Math.round(w * 0.66)
    const appCx = vw - vw * 0.03 - w * 0.5
    const appCy = vh - vh * 0.06 - h * 0.5
    return {
      baseW,
      baseH,
      w,
      h,
      cx: appCx,
      cy: appCy,
      scale: w / baseW,
      opacity: 0.6,
      tx: appCx - baseW * 0.5,
      ty: appCy - baseH * 0.5,
      mobile,
      isCorner: true,
      cardW,
      cardRight,
      shelfTop: 0,
      bookScale,
      bookGap,
    }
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
    isCorner: false,
    cardW,
    cardRight,
    shelfTop,
    bookScale,
    bookGap,
  }
}

export function Space() {
  const { pathname } = useLocation()
  const mode = pathname === '/auth' ? 'auth' : 'app'
  const [vp, setVp] = useState(() => ({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight }))
  const starDrawRef = useRef(null)
  const galaxyDrawRef = useRef(null)
  const elapsedRef = useRef(0)
  const pointerRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 })
  const layout = useMemo(() => computeLayout(vp.w, vp.h, mode), [vp.w, vp.h, mode])
  const isCornerRef = useRef(Boolean(layout.isCorner))

  useLayoutEffect(() => {
    isCornerRef.current = Boolean(layout.isCorner)
    const root = document.documentElement.style
    root.setProperty('--galaxy-x', `${Math.round(layout.cx)}px`)
    root.setProperty('--galaxy-y', `${Math.round(layout.cy)}px`)
    root.setProperty('--galaxy-w', `${layout.w}px`)
    root.setProperty('--galaxy-h', `${layout.h}px`)
    root.setProperty('--auth-card-w', `${layout.cardW}px`)
    root.setProperty('--auth-card-right', `${layout.cardRight}px`)
    root.setProperty('--shelf-top', `${layout.shelfTop}px`)
    root.setProperty('--book-scale', layout.bookScale.toFixed(4))
    root.setProperty('--book-gap', `${layout.bookGap}px`)
    galaxyDrawRef.current?.(elapsedRef.current, { isCorner: Boolean(layout.isCorner), animate: false })
  }, [layout])

  useEffect(() => {
    const onResize = () => setVp({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const fine = window.matchMedia?.('(pointer: fine)').matches
    if (!fine) return undefined
    const onMove = (e) => {
      const vw = Math.max(1, window.innerWidth)
      const vh = Math.max(1, window.innerHeight)
      pointerRef.current.tx = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1))
      pointerRef.current.ty = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1))
    }
    const onLeave = () => {
      pointerRef.current.tx = 0
      pointerRef.current.ty = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    let rafId = 0
    let lastTs = 0
    let active = true
    const rootStyle = document.documentElement.style

    const drawStatic = () => {
      pointerRef.current.x = 0
      pointerRef.current.y = 0
      rootStyle.setProperty('--book-px', '0px')
      rootStyle.setProperty('--book-py', '0px')
      starDrawRef.current?.(0, elapsedRef.current, false)
      galaxyDrawRef.current?.(elapsedRef.current, { isCorner: isCornerRef.current, px: 0, py: 0, animate: false })
    }

    const step = (ts) => {
      if (!active) return
      const dt = lastTs ? Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)) : 0
      lastTs = ts
      elapsedRef.current += dt
      const p = pointerRef.current
      if (!isCornerRef.current) {
        const dx = p.tx - p.x
        const dy = p.ty - p.y
        if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
          p.x += dx * 0.08
          p.y += dy * 0.08
          rootStyle.setProperty('--book-px', `${(-p.x * 6).toFixed(2)}px`)
          rootStyle.setProperty('--book-py', `${(-p.y * 6).toFixed(2)}px`)
        }
      } else if (p.x !== 0 || p.y !== 0) {
        p.x = 0
        p.y = 0
        rootStyle.setProperty('--book-px', '0px')
        rootStyle.setProperty('--book-py', '0px')
      }
      starDrawRef.current?.(dt, elapsedRef.current, true)
      galaxyDrawRef.current?.(elapsedRef.current, { isCorner: isCornerRef.current, px: p.x, py: p.y, animate: true })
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
