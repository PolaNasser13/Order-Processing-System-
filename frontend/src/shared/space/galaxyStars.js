import * as THREE from 'three'

const SAMPLE_RES = 512

function mulberry32(seed) {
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
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(Math.PI * 2 * rng())
}

function srgbToLinear(v) {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function findCell(cdf, total, target) {
  let lo = 0
  let hi = cdf.length - 1
  const val = target * total
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (cdf[mid] < val) lo = mid + 1
    else hi = mid
  }
  return lo
}

export function buildStarFieldGeometry(image, count, planeSize = 2) {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_RES
  canvas.height = SAMPLE_RES
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, SAMPLE_RES, SAMPLE_RES)
  const pixels = ctx.getImageData(0, 0, SAMPLE_RES, SAMPLE_RES).data

  const totalCells = SAMPLE_RES * SAMPLE_RES
  const cdf = new Float32Array(totalCells)
  const lumMap = new Float32Array(totalCells)
  let total = 0

  for (let y = 0; y < SAMPLE_RES; y += 1) {
    const ny = (y + 0.5) / SAMPLE_RES - 0.5
    for (let x = 0; x < SAMPLE_RES; x += 1) {
      const idx = y * SAMPLE_RES + x
      const p = idx * 4
      const r = srgbToLinear(pixels[p] / 255)
      const g = srgbToLinear(pixels[p + 1] / 255)
      const b = srgbToLinear(pixels[p + 2] / 255)
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
      lumMap[idx] = lum
      const nx = (x + 0.5) / SAMPLE_RES - 0.5
      const rad = Math.hypot(nx, ny) * 2
      const w = rad < 0.96 && lum > 0.003 ? Math.pow(lum, 1.08) : 0
      total += w
      cdf[idx] = total
    }
  }

  const rng = mulberry32(20261219)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const alphas = new Float32Array(count)
  const phases = new Float32Array(count)
  const twinkles = new Float32Array(count)
  const radii = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    const cell = findCell(cdf, total, rng())
    const py = Math.floor(cell / SAMPLE_RES)
    const px = cell - py * SAMPLE_RES
    const p = cell * 4

    const u = (px + rng()) / SAMPLE_RES
    const v = (py + rng()) / SAMPLE_RES
    const nx = u - 0.5
    const ny = 0.5 - v
    const rad = Math.hypot(nx, ny) * 2

    positions[i * 3] = nx * planeSize
    positions[i * 3 + 1] = ny * planeSize
    positions[i * 3 + 2] = gauss(rng) * (0.006 + 0.022 * Math.exp(-rad * 4.2))

    let r = srgbToLinear(pixels[p] / 255)
    let g = srgbToLinear(pixels[p + 1] / 255)
    let b = srgbToLinear(pixels[p + 2] / 255)
    const lum = Math.max(lumMap[cell], 1e-4)

    // Normalize colour hue then push saturation x1.15
    let cr = r / lum
    let cg = g / lum
    let cb = b / lum
    const base = 0.2126 * cr + 0.7152 * cg + 0.0722 * cb
    cr = Math.max(0.05, base + (cr - base) * 1.15)
    cg = Math.max(0.05, base + (cg - base) * 1.15)
    cb = Math.max(0.05, base + (cb - base) * 1.15)

    // Push bulge slightly warm and spiral arms slightly cool
    if (rad < 0.28) {
      const warm = 1 - rad / 0.28
      cr *= 1 + 0.16 * warm
      cg *= 1 + 0.02 * warm
      cb *= 1 - 0.22 * warm
    } else if (cr < cb * 1.1) {
      const cool = Math.min(1, (rad - 0.28) / 0.45)
      cr *= 1 - 0.12 * cool
      cb *= 1 + 0.18 * cool
    }

    const boost = 0.75 + 0.25 * rng()
    colors[i * 3] = Math.min(1.15, cr * boost)
    colors[i * 3 + 1] = Math.min(1.1, cg * boost)
    colors[i * 3 + 2] = Math.min(1.2, cb * boost)

    const su = rng()
    sizes[i] = 0.8 + Math.pow(su, 4.2) * 1.05
    alphas[i] = (0.14 + 0.52 * Math.pow(lum, 0.74)) * (0.45 + 0.85 * Math.pow(su, 1.4))
    phases[i] = rng() * Math.PI * 2
    twinkles[i] = rng() < 0.04 ? 1.5 + rng() * 2.2 : 0
    radii[i] = rad
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkles, 1))
  geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1))
  return geo
}
