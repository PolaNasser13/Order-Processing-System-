import { useEffect, useImperativeHandle, useRef } from 'react'

const RADIALS = 22
const RINGS = 12
const SEGMENTS = 44

export function GravityWell({ controllerRef }) {
  const canvasRef = useRef(null)
  const sizeRef = useRef({ w: 480, h: 480 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const box = canvas.parentElement?.getBoundingClientRect()
      const w = Math.max(240, Math.round(box?.width || 480))
      const h = Math.max(240, Math.round(box?.height || 480))
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { w, h }
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useImperativeHandle(controllerRef, () => ({
    draw(_dtSec, now) {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const { w, h } = sizeRef.current
      ctx.clearRect(0, 0, w, h)

      const t = now * 0.001
      const rot = (t * Math.PI * 2) / 60
      const cx = w * 0.5
      const cy = h * 0.43
      const scale = w * 0.165
      const depth = 1.65

      const project = (r, theta) => {
        const x = r * Math.cos(theta + rot)
        const z = r * Math.sin(theta + rot)
        const wave = Math.sin(r * 3.8 - t * 2.2) * 0.09 * Math.exp(-r * 0.45)
        const y = -depth / (r + 0.6) + wave
        const tiltY = y * 0.85 - z * 0.42
        const persp = 4.6 / (4.6 + z * 0.55)
        return [cx + x * scale * persp, cy - tiltY * scale * persp]
      }

      ctx.lineWidth = 1
      for (let ri = 1; ri <= RINGS; ri++) {
        const r = 0.25 + (ri / RINGS) * 2.25
        const alpha = 0.14 + (1 - ri / (RINGS + 1)) * 0.08
        ctx.strokeStyle = `rgba(124, 155, 255, ${alpha.toFixed(3)})`
        ctx.beginPath()
        for (let si = 0; si <= SEGMENTS; si++) {
          const [px, py] = project(r, (si / SEGMENTS) * Math.PI * 2)
          if (si === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
      }

      ctx.strokeStyle = 'rgba(124, 155, 255, 0.16)'
      for (let ai = 0; ai < RADIALS; ai++) {
        const theta = (ai / RADIALS) * Math.PI * 2
        ctx.beginPath()
        for (let ri = 1; ri <= RINGS; ri++) {
          const r = 0.25 + (ri / RINGS) * 2.25
          const [px, py] = project(r, theta)
          if (ri === 1) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
      }

      // small glowing body spiraling slowly into the well and repeating
      const phase = (t * 0.06) % 1
      const br = 2.35 - phase * 2.05
      const bTheta = phase * Math.PI * 8
      const [bx, by] = project(br, bTheta)
      ctx.fillStyle = `rgba(92, 214, 230, ${(Math.sin(phase * Math.PI) * 0.9).toFixed(2)})`
      ctx.beginPath()
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2)
      ctx.fill()
    },
  }))

  return <canvas ref={canvasRef} className="space__well-canvas" aria-hidden="true" />
}
