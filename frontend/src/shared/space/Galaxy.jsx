import { useEffect, useRef } from 'react'

const SIZE = 560
const CX = SIZE / 2
const CY = SIZE / 2
const RADIUS = 250
const BAR_ANGLE = (25 * Math.PI) / 180
const PITCH = Math.tan((13 * Math.PI) / 180)

function makeRng(seed) {
  let s = seed >>> 0
  return () => {
    s += 0x6D2B79F5
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(rng) {
  const u = Math.max(rng(), 1e-6)
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(Math.PI * 2 * v)
}

function starColor(frac, rng) {
  if (frac < 0.28) return rng() < 0.7 ? '#FFF1D6' : '#FFE4BA'
  if (frac < 0.56) return rng() < 0.5 ? '#E8F0FF' : '#C8E6FF'
  if (frac < 0.82) return rng() < 0.7 ? '#9FC0FF' : '#B7D4FF'
  return rng() < 0.35 ? '#B69EFF' : '#8EB2FF'
}

function drawGalaxy(ctx) {
  const rng = makeRng(20261219)
  ctx.clearRect(0, 0, SIZE, SIZE)

  const haze = ctx.createRadialGradient(CX, CY, 0, CX, CY, RADIUS)
  haze.addColorStop(0, 'rgba(255, 240, 214, 0.55)')
  haze.addColorStop(0.24, 'rgba(214, 224, 250, 0.24)')
  haze.addColorStop(0.55, 'rgba(130, 165, 232, 0.08)')
  haze.addColorStop(1, 'rgba(10, 14, 26, 0)')
  ctx.fillStyle = haze
  ctx.fillRect(0, 0, SIZE, SIZE)

  ctx.save()
  ctx.translate(CX, CY)
  ctx.rotate(BAR_ANGLE)
  ctx.scale(1, 0.11 / 0.34)
  const barR = RADIUS * 0.38
  const barGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, barR)
  barGrad.addColorStop(0, 'rgba(255, 244, 220, 0.75)')
  barGrad.addColorStop(0.55, 'rgba(244, 226, 198, 0.28)')
  barGrad.addColorStop(1, 'rgba(244, 226, 198, 0)')
  ctx.fillStyle = barGrad
  ctx.beginPath()
  ctx.arc(0, 0, barR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const arms = [
    { offset: BAR_ANGLE, major: true, count: 420 },
    { offset: BAR_ANGLE + Math.PI, major: true, count: 420 },
    { offset: BAR_ANGLE + Math.PI * 0.5, major: false, count: 210 },
    { offset: BAR_ANGLE + Math.PI * 1.5, major: false, count: 210 },
  ]
  const r0 = RADIUS * 0.14
  const maxTheta = Math.log((RADIUS * 0.94) / r0) / PITCH

  arms.forEach((arm) => {
    const endTheta = arm.major ? maxTheta : maxTheta * 0.86
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i <= 48; i += 1) {
      const th = (i / 48) * endTheta
      const r = r0 * Math.exp(PITCH * th)
      const px = CX + Math.cos(th + arm.offset) * r
      const py = CY + Math.sin(th + arm.offset) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = arm.major ? 'rgba(155, 190, 255, 0.12)' : 'rgba(145, 178, 240, 0.06)'
    ctx.lineWidth = arm.major ? 22 : 14
    ctx.lineCap = 'round'
    ctx.stroke()

    ctx.beginPath()
    for (let i = 4; i <= 44; i += 1) {
      const th = (i / 48) * endTheta
      const r = r0 * Math.exp(PITCH * th) * 0.9
      const px = CX + Math.cos(th + arm.offset - 0.06) * r
      const py = CY + Math.sin(th + arm.offset - 0.06) * r
      if (i === 4) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = arm.major ? 'rgba(5, 8, 18, 0.34)' : 'rgba(5, 8, 18, 0.22)'
    ctx.lineWidth = arm.major ? 6 : 4
    ctx.stroke()
    ctx.restore()
  })

  const drawKnot = (x, y, rad, rgb, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`)
    g.addColorStop(1, `rgba(${rgb}, 0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, rad, 0, Math.PI * 2)
    ctx.fill()
  }

  for (let i = 0; i < 14; i += 1) {
    const arm = arms[i % 2]
    const th = (0.2 + rng() * 0.7) * maxTheta
    const r = r0 * Math.exp(PITCH * th) + gauss(rng) * RADIUS * 0.03
    const a = th + arm.offset + gauss(rng) * 0.06
    drawKnot(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 5 + rng() * 7, '232, 130, 178', 0.22 + rng() * 0.22)
  }

  for (let i = 0; i < 8; i += 1) {
    const arm = arms[i % 2]
    const th = (0.3 + rng() * 0.62) * maxTheta
    const r = r0 * Math.exp(PITCH * th) + gauss(rng) * RADIUS * 0.04
    const a = th + arm.offset + gauss(rng) * 0.07
    drawKnot(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 6 + rng() * 9, '124, 182, 255', 0.2 + rng() * 0.22)
  }

  arms.forEach((arm) => {
    const endTheta = arm.major ? maxTheta : maxTheta * 0.86
    for (let i = 0; i < arm.count; i += 1) {
      const frac = Math.pow(rng(), 0.9)
      const th = frac * endTheta
      const rBase = r0 * Math.exp(PITCH * th)
      const spread = (0.04 + 0.11 * frac) * RADIUS
      const r = Math.max(8, rBase + gauss(rng) * spread * 0.5)
      const a = th + arm.offset + gauss(rng) * (0.1 + 0.14 * frac)
      const sz = 0.5 + rng() * 1.1
      ctx.globalAlpha = (arm.major ? 0.45 : 0.3) + rng() * 0.48
      ctx.fillStyle = starColor(frac, rng)
      ctx.beginPath()
      ctx.arc(CX + Math.cos(a) * r, CY + Math.sin(a) * r, sz * 0.6, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  ctx.globalAlpha = 1

  const core = ctx.createRadialGradient(CX, CY, 0, CX, CY, RADIUS * 0.12)
  core.addColorStop(0, 'rgba(255, 250, 236, 0.92)')
  core.addColorStop(0.35, 'rgba(255, 232, 198, 0.45)')
  core.addColorStop(1, 'rgba(255, 232, 198, 0)')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(CX, CY, RADIUS * 0.12, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalCompositeOperation = 'destination-in'
  const mask = ctx.createRadialGradient(CX, CY, RADIUS * 0.55, CX, CY, SIZE * 0.49)
  mask.addColorStop(0, 'rgba(255, 255, 255, 1)')
  mask.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = mask
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.globalCompositeOperation = 'source-over'
}

export function Galaxy({ mode }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawGalaxy(ctx)
  }, [])

  return (
    <div className={`space-galaxy space-galaxy--${mode}`}>
      <div className="space-galaxy__tilt">
        <div className="space-galaxy__spin">
          <canvas ref={canvasRef} width={SIZE} height={SIZE} className="space-galaxy__canvas" />
          <span className="space-galaxy__bulge" />
        </div>
      </div>
    </div>
  )
}
