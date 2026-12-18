import { useEffect, useRef } from 'react'

const ANGLE = (25 * Math.PI) / 180
const DIR_X = -Math.cos(ANGLE)
const DIR_Y = -Math.sin(ANGLE)
const MARGIN = 10
const LAYERS = [
  { name: 'far', share: 0.6, speed: 30, size: [0.6, 1.0], alpha: [0.25, 0.55] },
  { name: 'mid', share: 0.3, speed: 70, size: [1.0, 1.5], alpha: [0.4, 0.75] },
  { name: 'near', share: 0.1, speed: 150, size: [1.5, 2.2], alpha: [0.6, 0.95] },
]

function pickTint() {
  const r = Math.random()
  if (r < 0.7) return '#E8EBF4'
  if (r < 0.9) return '#BFD0FF'
  return '#FFF1D6'
}

function randRange(min, max) {
  return min + Math.random() * (max - min)
}

function createStars(width, height) {
  const total = Math.min(300, Math.max(120, Math.round((width * height) / 9000)))
  const farCount = Math.round(total * LAYERS[0].share)
  const midCount = Math.round(total * LAYERS[1].share)
  const counts = [farCount, midCount, total - farCount - midCount]
  const stars = []

  LAYERS.forEach((cfg, idx) => {
    for (let i = 0; i < counts[idx]; i += 1) {
      const twinkles = Math.random() < 0.3
      stars.push({
        x: randRange(-MARGIN, width + MARGIN),
        y: randRange(-MARGIN, height + MARGIN),
        size: randRange(cfg.size[0], cfg.size[1]),
        baseAlpha: randRange(cfg.alpha[0], cfg.alpha[1]),
        tint: pickTint(),
        layer: cfg.name,
        speed: cfg.speed,
        twinklePhase: twinkles ? Math.random() * Math.PI * 2 : 0,
        twinkleSpeed: twinkles ? randRange(0.6, 1.8) : 0,
      })
    }
  })

  return stars
}

export function Starfield() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let stars = createStars(width, height)
    let rafId = 0
    let lastTs = 0
    let elapsed = 0
    let active = true

    const sizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        let alpha = s.baseAlpha
        if (s.twinkleSpeed > 0) {
          alpha *= 0.65 + 0.35 * Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase)
        }
        ctx.globalAlpha = alpha
        ctx.fillStyle = s.tint
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size * 0.5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const step = (ts) => {
      if (!active) return
      const dt = lastTs ? Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)) : 0
      lastTs = ts
      elapsed += dt

      const spanW = width + MARGIN * 2
      const spanH = height + MARGIN * 2
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        s.x += DIR_X * s.speed * dt
        s.y += DIR_Y * s.speed * dt
        if (s.x < -MARGIN) s.x += spanW
        if (s.x > width + MARGIN) s.x -= spanW
        if (s.y < -MARGIN) s.y += spanH
        if (s.y > height + MARGIN) s.y -= spanH
      }

      drawFrame()
      rafId = window.requestAnimationFrame(step)
    }

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTs = 0
    }

    const syncRunState = () => {
      const motionOff = document.documentElement.dataset.motion === 'off'
      if (motionOff || document.hidden) {
        stop()
        if (motionOff) drawFrame()
        return
      }
      if (!rafId && active) {
        lastTs = 0
        rafId = window.requestAnimationFrame(step)
      }
    }

    const onResize = () => {
      const nextW = window.innerWidth
      const nextH = window.innerHeight
      const oldSpanW = width + MARGIN * 2
      const oldSpanH = height + MARGIN * 2
      const newSpanW = nextW + MARGIN * 2
      const newSpanH = nextH + MARGIN * 2
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i]
        s.x = ((s.x + MARGIN) / oldSpanW) * newSpanW - MARGIN
        s.y = ((s.y + MARGIN) / oldSpanH) * newSpanH - MARGIN
      }
      width = nextW
      height = nextH
      sizeCanvas()
      drawFrame()
    }

    sizeCanvas()
    drawFrame()
    syncRunState()

    window.addEventListener('resize', onResize)
    window.addEventListener('motion-change', syncRunState)
    document.addEventListener('visibilitychange', syncRunState)

    return () => {
      active = false
      stop()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('motion-change', syncRunState)
      document.removeEventListener('visibilitychange', syncRunState)
    }
  }, [])

  return <canvas ref={canvasRef} className="space-starfield" />
}
