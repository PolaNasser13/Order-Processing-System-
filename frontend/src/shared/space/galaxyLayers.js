import { GALAXY_CFG, GALAXY_TUNING } from './galaxyModel'

const STAR_TINTS = ['255, 226, 176', '255, 242, 218', '169, 198, 255']
const HAZE_TINTS = ['255, 222, 172', '236, 242, 255', '142, 186, 255']
const SPRITE_SIZES = [6, 10, 16]

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function makeBlobSprite(rgb, size, sharp = false) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const r = size / 2
  const g = ctx.createRadialGradient(r, r, 0, r, r, r)
  if (sharp) {
    g.addColorStop(0, 'rgba(255, 252, 246, 1)')
    g.addColorStop(0.24, `rgba(${rgb}, 0.85)`)
    g.addColorStop(0.5, `rgba(${rgb}, 0.16)`)
    g.addColorStop(1, `rgba(${rgb}, 0)`)
  } else {
    g.addColorStop(0, `rgba(${rgb}, 1)`)
    g.addColorStop(0.32, `rgba(${rgb}, 0.62)`)
    g.addColorStop(0.68, `rgba(${rgb}, 0.18)`)
    g.addColorStop(1, `rgba(${rgb}, 0)`)
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}

export function buildStarSprites() {
  return STAR_TINTS.map((rgb) => SPRITE_SIZES.map((sz) => makeBlobSprite(rgb, sz, true)))
}

function toneMapCanvas(canvas, gain) {
  const ctx = canvas.getContext('2d')
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const d = img.data
  const inv = 1 / 255
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue
    const r = d[i] * inv
    const g = d[i + 1] * inv
    const b = d[i + 2] * inv
    const a = d[i + 3] * inv
    const lum = Math.max(r, g, b, 0.001)
    const mapped = (1 - Math.exp(-gain * lum)) / lum
    d[i] = Math.min(255, Math.round(r * mapped * 255))
    d[i + 1] = Math.min(255, Math.round(g * mapped * 255))
    d[i + 2] = Math.min(255, Math.round(b * mapped * 255))
    d[i + 3] = Math.min(255, Math.round((1 - Math.exp(-gain * 0.92 * a)) * 255))
  }
  ctx.putImageData(img, 0, 0)
}

export function buildDiskLayer(model, size) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const cx = size / 2
  const cy = size / 2
  const R = size * 0.43
  const blobScale = size / 640

  const diskGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.12)
  diskGrad.addColorStop(0, 'rgba(255, 232, 190, 0.56)')
  diskGrad.addColorStop(0.18, 'rgba(246, 218, 176, 0.34)')
  diskGrad.addColorStop(0.36, 'rgba(176, 198, 240, 0.16)')
  diskGrad.addColorStop(0.62, 'rgba(116, 152, 224, 0.065)')
  diskGrad.addColorStop(0.86, 'rgba(92, 126, 206, 0.018)')
  diskGrad.addColorStop(1, 'rgba(70, 102, 180, 0)')
  ctx.fillStyle = diskGrad
  ctx.fillRect(0, 0, size, size)

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(GALAXY_CFG.barAngle)
  ctx.scale(1, GALAXY_CFG.barRatio)
  const barR = R * GALAXY_CFG.barHalf * 1.24
  const barGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, barR)
  barGrad.addColorStop(0, 'rgba(255, 240, 204, 0.92)')
  barGrad.addColorStop(0.48, 'rgba(252, 214, 150, 0.6)')
  barGrad.addColorStop(0.82, 'rgba(220, 182, 128, 0.2)')
  barGrad.addColorStop(1, 'rgba(210, 174, 130, 0)')
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = barGrad
  ctx.beginPath()
  ctx.arc(0, 0, barR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const hazeSprites = HAZE_TINTS.map((rgb) => makeBlobSprite(rgb, 48, false))
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < model.haze.length; i += 1) {
    const b = model.haze[i]
    const rad = b.rad * blobScale
    ctx.globalAlpha = b.alpha
    ctx.drawImage(hazeSprites[b.tint], cx + b.x * R - rad, cy + b.y * R - rad, rad * 2, rad * 2)
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'

  toneMapCanvas(c, GALAXY_TUNING.toneGain)

  const dustSprite = makeBlobSprite('14, 7, 5', 40, false)
  for (let i = 0; i < model.dust.length; i += 1) {
    const b = model.dust[i]
    const rad = b.rad * blobScale
    ctx.globalAlpha = b.alpha
    ctx.drawImage(dustSprite, cx + b.x * R - rad, cy + b.y * R - rad, rad * 2, rad * 2)
  }

  ctx.globalCompositeOperation = 'screen'
  const starColors = ['#FFE6BC', '#FFF4DE', '#B9D1FF']
  for (let i = 0; i < model.bakedStars.length; i += 1) {
    const s = model.bakedStars[i]
    ctx.globalAlpha = s.alpha
    ctx.fillStyle = starColors[s.tint]
    const px = cx + s.x * R
    const py = cy + s.y * R
    const sz = s.sz * Math.max(0.85, blobScale * 1.15)
    ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz)
  }

  const hiiHalo = makeBlobSprite('255, 110, 170', 24, false)
  const hiiCore = makeBlobSprite('255, 206, 226', 12, true)
  const blueHalo = makeBlobSprite('148, 188, 255', 24, false)
  for (let i = 0; i < model.hii.length; i += 1) {
    const k = model.hii[i]
    const rad = k.rad * blobScale * 2.9
    ctx.globalAlpha = k.alpha
    ctx.drawImage(hiiHalo, cx + k.x * R - rad, cy + k.y * R - rad, rad * 2, rad * 2)
    ctx.globalAlpha = Math.min(0.9, k.alpha + 0.16)
    ctx.drawImage(hiiCore, cx + k.x * R - rad * 0.36, cy + k.y * R - rad * 0.36, rad * 0.72, rad * 0.72)
  }
  for (let i = 0; i < model.clusters.length; i += 1) {
    const k = model.clusters[i]
    const rad = k.rad * blobScale * 2.2
    ctx.globalAlpha = k.alpha
    ctx.drawImage(blueHalo, cx + k.x * R - rad, cy + k.y * R - rad, rad * 2, rad * 2)
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  return c
}

export function buildBulgeLayer(size) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const r = size / 2
  const g = ctx.createRadialGradient(r, r, 0, r, r, r)
  g.addColorStop(0, 'rgba(255, 244, 220, 1)')
  g.addColorStop(0.133, 'rgba(255, 226, 168, 0.85)')
  g.addColorStop(0.333, 'rgba(243, 194, 122, 0.5)')
  g.addColorStop(0.667, 'rgba(201, 162, 124, 0.18)')
  g.addColorStop(1, 'rgba(201, 162, 124, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}

export function buildNearDustLayer(w, h) {
  const c = makeCanvas(w, h)
  const ctx = c.getContext('2d')
  const dust = makeBlobSprite('14, 8, 5', 64, false)
  const a = GALAXY_TUNING.nearDustAlpha
  for (let i = 0; i < 24; i += 1) {
    const t = i / 23
    const x = w * (0.14 + t * 0.72)
    const arch = Math.sin(t * Math.PI)
    const y = h * (0.58 - arch * 0.16) + ((i % 3) - 1) * 1.6
    const rw = w * (0.09 + 0.04 * arch)
    const rh = h * (0.28 + 0.14 * arch)
    ctx.globalAlpha = a * (0.2 + 0.42 * arch)
    ctx.drawImage(dust, x - rw, y - rh, rw * 2, rh * 2)
  }
  ctx.globalAlpha = 1
  return c
}

export function buildHaloLayer(size) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const r = size / 2
  const g = ctx.createRadialGradient(r, r, 0, r, r, r)
  g.addColorStop(0, 'rgba(130, 166, 238, 0.068)')
  g.addColorStop(0.55, 'rgba(104, 144, 224, 0.032)')
  g.addColorStop(1, 'rgba(72, 110, 198, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}
