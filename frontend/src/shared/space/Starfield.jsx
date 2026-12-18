import { useEffect, useImperativeHandle, useRef } from 'react'

// 5x accelerated continuous drift speeds (px/s): far 30, mid 70, near 150
const SPEEDS = [30, 70, 150]
const RADII = [0.85, 1.25, 1.85]
const ANGLE = (8 * Math.PI) / 180
const DIR_X = -Math.cos(ANGLE)
const DIR_Y = -Math.sin(ANGLE)
const SHOOT_ANGLE = (-25 * Math.PI) / 180

function pickColor() {
  const r = Math.random()
  if (r < 0.08) return [155, 184, 255]
  if (r < 0.14) return [245, 204, 136]
  return [232, 235, 244]
}

function makeStars(w, h) {
  const count = Math.min(260, Math.max(120, Math.round((w * h) / 7200)))
  return Array.from({ length: count }, (_, idx) => {
    const layer = idx % 10 < 5 ? 0 : idx % 10 < 8 ? 1 : 2
    const twinkles = Math.random() < 0.35
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      layer,
      speed: SPEEDS[layer],
      r: RADII[layer],
      rgb: pickColor(),
      baseAlpha: layer === 2 ? 0.88 : layer === 1 ? 0.68 : 0.48,
      twinkles,
      twinkleSpeed: (Math.PI * 2) / (2 + Math.random() * 3),
      phase: Math.random() * Math.PI * 2,
    }
  })
}

export function Starfield({ controllerRef }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({
    w: 0,
    h: 0,
    dpr: 1,
    stars: [],
    startAt: 0,
    nextShootAt: 0,
    shoot: null,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const st = stateRef.current
    const resize = () => {
      st.w = window.innerWidth
      st.h = window.innerHeight
      st.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(st.w * st.dpr)
      canvas.height = Math.floor(st.h * st.dpr)
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0)
      if (st.stars.length === 0) {
        st.stars = makeStars(st.w, st.h)
      } else {
        for (let i = 0; i < st.stars.length; i++) {
          st.stars[i].x = ((st.stars[i].x % st.w) + st.w) % st.w
          st.stars[i].y = ((st.stars[i].y % st.h) + st.h) % st.h
        }
      }
    }

    st.startAt = performance.now()
    st.nextShootAt = st.startAt + 6000 + Math.random() * 6000
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useImperativeHandle(controllerRef, () => ({
    draw(dtSec, now, mode, animate, warp) {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const st = stateRef.current
      const { w, h, stars } = st
      if (w === 0 || h === 0) return

      ctx.clearRect(0, 0, w, h)
      const boost = 1 + warp * 9

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        if (animate) {
          s.x += DIR_X * s.speed * boost * dtSec
          s.y += DIR_Y * s.speed * boost * dtSec
          if (s.x < -4) s.x += w + 8
          if (s.x > w + 4) s.x -= w + 8
          if (s.y < -4) s.y += h + 8
          if (s.y > h + 4) s.y -= h + 8
        }

        const tAlpha = s.twinkles && animate
          ? 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.twinkleSpeed + s.phase))
          : s.baseAlpha
        const alpha = Math.min(1, s.baseAlpha * (s.twinkles ? tAlpha : 1))
        const [r, g, b] = s.rgb

        if (warp > 0.03) {
          const len = s.speed * warp * 0.28 + 2
          const ex = s.x - DIR_X * len
          const ey = s.y - DIR_Y * len
          ctx.strokeStyle = `rgba(148, 188, 255, ${Math.min(1, alpha + warp * 0.35).toFixed(2)})`
          ctx.lineWidth = s.r * 1.1
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(ex, ey)
          ctx.stroke()
        } else {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!animate) return
      if (!st.shoot && now > st.startAt + 4000 && now >= st.nextShootAt) {
        st.shoot = {
          start: now,
          dur: 700,
          x0: w * (0.28 + Math.random() * 0.65),
          y0: h * (0.06 + Math.random() * 0.32),
          len: 140,
        }
        const span = mode === 'hero' ? 10000 + Math.random() * 8000 : 18000 + Math.random() * 12000
        st.nextShootAt = now + span
      }

      if (st.shoot) {
        const p = (now - st.shoot.start) / st.shoot.dur
        if (p >= 1) {
          st.shoot = null
        } else {
          const dist = p * 340
          const hx = st.shoot.x0 - Math.cos(SHOOT_ANGLE) * dist
          const hy = st.shoot.y0 - Math.sin(SHOOT_ANGLE) * dist
          const tx = hx + Math.cos(SHOOT_ANGLE) * st.shoot.len
          const ty = hy + Math.sin(SHOOT_ANGLE) * st.shoot.len
          const fade = Math.sin(p * Math.PI)
          const grad = ctx.createLinearGradient(hx, hy, tx, ty)
          grad.addColorStop(0, `rgba(232, 240, 255, ${(0.95 * fade).toFixed(2)})`)
          grad.addColorStop(1, 'rgba(124, 155, 255, 0)')
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(hx, hy)
          ctx.lineTo(tx, ty)
          ctx.stroke()
        }
      }
    },
  }))

  return <canvas ref={canvasRef} className="space__stars" aria-hidden="true" />
}
