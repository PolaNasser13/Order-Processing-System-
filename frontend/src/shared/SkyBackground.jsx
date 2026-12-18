import { useEffect, useRef } from 'react'
import './SkyBackground.css'

function createStars(count, w, h) {
  return Array.from({ length: count }, (_, idx) => {
    const layer = idx % 3 === 0 ? 2 : 1
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: layer === 2 ? 1.4 : 0.9,
      alpha: 0.25 + Math.random() * 0.55,
      speed: layer === 2 ? 0.018 : 0.008,
      layer,
    }
  })
}

export function SkyBackground({ intensity = 'calm' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = window.innerWidth
    let h = window.innerHeight
    let stars = createStars(120, w, h)
    let pointerX = 0
    let pointerY = 0
    let warpUntil = 0
    let rafId = 0

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = createStars(120, w, h)
    }

    const drawFrame = (animate, now) => {
      ctx.clearRect(0, 0, w, h)
      const warpRatio = now < warpUntil ? (warpUntil - now) / 700 : 0
      const boost = 1 + warpRatio * 14

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        if (animate) {
          s.y -= s.speed * boost
          if (s.y < -4) {
            s.y = h + 4
            s.x = Math.random() * w
          }
        }
        const px = intensity === 'full' ? pointerX * (s.layer === 2 ? 12 : 5) : 0
        const py = intensity === 'full' ? pointerY * (s.layer === 2 ? 12 : 5) : 0
        ctx.fillStyle = `rgba(232, 235, 244, ${s.alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(s.x + px, s.y + py, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = (now) => {
      if (!document.hidden) {
        drawFrame(!reduced, now)
      }
      if (!reduced) {
        rafId = requestAnimationFrame(loop)
      }
    }

    const onMove = (e) => {
      if (intensity !== 'full' || reduced) return
      pointerX = e.clientX / w - 0.5
      pointerY = e.clientY / h - 0.5
    }

    const onWarp = () => {
      warpUntil = performance.now() + 700
    }

    const onVisibility = () => {
      document.documentElement.classList.toggle('is-tab-hidden', document.hidden)
    }

    resize()
    drawFrame(false, performance.now())
    if (!reduced) rafId = requestAnimationFrame(loop)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('sky-warp', onWarp)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('sky-warp', onWarp)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [intensity])

  return (
    <div className={`obs-sky obs-sky--${intensity}`} aria-hidden="true">
      <div className="obs-sky__nebula obs-sky__nebula--cyan" />
      <div className="obs-sky__nebula obs-sky__nebula--violet" />
      <div className="obs-sky__nebula obs-sky__nebula--magenta" />
      <canvas ref={canvasRef} className="obs-sky__canvas" />
    </div>
  )
}
