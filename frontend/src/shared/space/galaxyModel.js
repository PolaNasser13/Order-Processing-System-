export const GALAXY_CFG = {
  seed: 20261219,
  pitchDeg: 13,
  r0: 0.22,
  diskScale: 0.2,
  bulgeRe: 0.09,
  bulgeSigma: 0.07,
  barHalf: 0.26,
  barRatio: 0.32,
  barAngle: (28 * Math.PI) / 180,
  inclination: (55 * Math.PI) / 180,
  posAngle: (-18 * Math.PI) / 180,
  patternPeriod: 90,
  flocculence: 0.5,
}

export const GALAXY_TUNING = {
  desktopStars: 2400,
  mobileStars: 1200,
  bakedDesktopStars: 4800,
  bakedMobileStars: 2400,
  bulgeStars: 480,
  hazeBlobs: 2800,
  dustBlobs: 1200,
  hiiKnots: 42,
  blueClusters: 28,
  armWidthScale: 0.92,
  hazeAlphaScale: 1.28,
  dustAlphaScale: 1.48,
  noiseStrength: 0.58,
  toneGain: 1.72,
  nearDustAlpha: 0.34,
}

const PITCH_TAN = Math.tan((GALAXY_CFG.pitchDeg * Math.PI) / 180)
const PATTERN_OMEGA = -(Math.PI * 2) / GALAXY_CFG.patternPeriod
const COS_I = Math.cos(GALAXY_CFG.inclination)
export const PROJ = {
  cosI: COS_I,
  bulgeScaleY: Math.max(COS_I, 0.75),
  cosPA: Math.cos(GALAXY_CFG.posAngle),
  sinPA: Math.sin(GALAXY_CFG.posAngle),
  patternOmega: PATTERN_OMEGA,
}

const ARMS = [
  { offset: GALAXY_CFG.barAngle, strength: 1.0, rStart: 0.2, major: true },
  { offset: GALAXY_CFG.barAngle + Math.PI, strength: 1.0, rStart: 0.2, major: true },
  { offset: GALAXY_CFG.barAngle + Math.PI * 0.5, strength: 0.55, rStart: 0.35, major: false },
  { offset: GALAXY_CFG.barAngle + Math.PI * 1.5, strength: 0.55, rStart: 0.35, major: false },
]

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

function hash2(ix, iy) {
  const h = Math.sin(ix * 127.1 + iy * 311.7 + 19.3) * 43758.5453
  return h - Math.floor(h)
}

function valueNoisePolar(r, angle, rFreq, aPeriod) {
  const rx = r * rFreq
  const normA = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  const ay = (normA / (Math.PI * 2)) * aPeriod
  const i0 = Math.floor(rx)
  const j0 = Math.floor(ay) % aPeriod
  const j1 = (j0 + 1) % aPeriod
  const fx = rx - i0
  const fy = ay - Math.floor(ay)
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const n00 = hash2(i0, j0)
  const n10 = hash2(i0 + 1, j0)
  const n01 = hash2(i0, j1)
  const n11 = hash2(i0 + 1, j1)
  const a = n00 + (n10 - n00) * sx
  const b = n01 + (n11 - n01) * sx
  return a + (b - a) * sy
}

export function clumpNoise(r, angle) {
  const n1 = valueNoisePolar(r, angle, 5, 6)
  const n2 = valueNoisePolar(r, angle, 11, 14)
  const n3 = valueNoisePolar(r, angle, 23, 28)
  return n1 * 0.56 + n2 * 0.29 + n3 * 0.15
}

function armWidth(r) {
  return (0.03 + 0.035 * r) * GALAXY_TUNING.armWidthScale
}

function armAngle(r, offset) {
  return offset + Math.log(Math.max(r, 0.08) / GALAXY_CFG.r0) / PITCH_TAN
}

function pickArm(rng, weights) {
  const u = rng() * weights.total
  for (let i = 0; i < ARMS.length; i += 1) {
    if (u <= weights.cum[i]) return ARMS[i]
  }
  return ARMS[0]
}

function sampleArmRadius(rng, rStart, maxR = 1.02) {
  return rStart + Math.pow(rng(), 1.32) * (maxR - rStart)
}

function tintForRadius(r, isArm, rng) {
  if (r < 0.25) return rng() < 0.78 ? 0 : 1
  if (r < 0.42) return rng() < 0.48 ? 1 : (isArm ? 2 : 0)
  if (isArm) return rng() < 0.76 ? 2 : 1
  return rng() < 0.42 ? 1 : (rng() < 0.65 ? 2 : 0)
}

function diffOmega(r) {
  return PATTERN_OMEGA * (1 + 0.9 * Math.exp(-r / 0.25))
}

function createStarStore(count) {
  return {
    count,
    r: new Float32Array(count),
    theta0: new Float32Array(count),
    omega: new Float32Array(count),
    size: new Float32Array(count),
    alpha: new Float32Array(count),
    twPhase: new Float32Array(count),
    twSpeed: new Float32Array(count),
    tint: new Uint8Array(count),
  }
}

export function createGalaxyModel(isMobile) {
  const rng = mulberry32(GALAXY_CFG.seed)
  const weights = { cum: [], total: 0 }
  ARMS.forEach((arm) => {
    weights.total += arm.strength
    weights.cum.push(weights.total)
  })

  const haze = []
  for (let i = 0; i < GALAXY_TUNING.hazeBlobs; i += 1) {
    const arm = pickArm(rng, weights)
    let r = sampleArmRadius(rng, arm.rStart, 1.04)
    let a = armAngle(r, arm.offset)
    const n = clumpNoise(r, a)
    if (rng() > (1 - GALAXY_TUNING.noiseStrength) + GALAXY_TUNING.noiseStrength * n * 1.45) {
      r = sampleArmRadius(rng, arm.rStart, 0.96)
      a = armAngle(r, arm.offset)
    }
    const sig = armWidth(r)
    const spread = sig * (0.9 + 0.45 * rng())
    const rPos = Math.max(0.08, r + gauss(rng) * spread * 0.65)
    const aPos = a + gauss(rng) * (spread / Math.max(rPos, 0.2)) * 0.82
    const rad = 11 + rng() * 20
    const fade = Math.max(0.24, 1 - Math.max(0, rPos - 0.6) * 1.55)
    const alpha = (0.015 + rng() * 0.021) * arm.strength * fade * GALAXY_TUNING.hazeAlphaScale
    const tint = rPos < 0.3 ? 0 : (rPos < 0.48 ? 1 : 2)
    haze.push({ x: Math.cos(aPos) * rPos, y: Math.sin(aPos) * rPos, rad, alpha, tint })
  }

  const dust = []
  for (let i = 0; i < GALAXY_TUNING.dustBlobs; i += 1) {
    const fromBar = i < 180
    if (fromBar) {
      const side = i % 2 === 0 ? 1 : -1
      const t = 0.07 + rng() * (GALAXY_CFG.barHalf - 0.05)
      const cosB = Math.cos(GALAXY_CFG.barAngle)
      const sinB = Math.sin(GALAXY_CFG.barAngle)
      const offset = -side * (0.018 + gauss(rng) * 0.011)
      const bx = side * t * cosB - offset * sinB
      const by = side * t * sinB + offset * cosB
      dust.push({ x: bx, y: by, rad: 4.5 + rng() * 9.5, alpha: (0.055 + rng() * 0.07) * GALAXY_TUNING.dustAlphaScale })
      continue
    }
    const arm = ARMS[i % 2]
    const r = sampleArmRadius(rng, arm.rStart + 0.01, 0.96)
    const a = armAngle(r, arm.offset)
    const sig = armWidth(r)
    const n = clumpNoise(r * 1.4, a + 0.7)
    const rPos = Math.max(0.11, r - 0.85 * sig + (n - 0.5) * sig * 0.65)
    const aPos = a + (n - 0.5) * 0.09 + gauss(rng) * 0.025
    dust.push({ x: Math.cos(aPos) * rPos, y: Math.sin(aPos) * rPos, rad: 5 + rng() * 11, alpha: (0.055 + rng() * 0.075) * (0.58 + n * 0.65) * GALAXY_TUNING.dustAlphaScale })
  }

  const hii = []
  for (let i = 0; i < GALAXY_TUNING.hiiKnots; i += 1) {
    const arm = i < 32 ? ARMS[i % 2] : ARMS[2 + (i % 2)]
    const r = 0.36 + rng() * 0.58
    const a = armAngle(r, arm.offset) + gauss(rng) * (armWidth(r) * 0.42 / r)
    const rr = r + (rng() < 0.65 ? -0.35 : 0.32) * armWidth(r)
    hii.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr, rad: 1.8 + rng() * 2.8, alpha: 0.42 + rng() * 0.28 })
  }

  const clusters = []
  for (let i = 0; i < GALAXY_TUNING.blueClusters; i += 1) {
    const arm = i < 18 ? ARMS[i % 2] : ARMS[2 + (i % 2)]
    const r = 0.4 + rng() * 0.54
    const a = armAngle(r, arm.offset) + gauss(rng) * (armWidth(r) * 0.55 / r)
    clusters.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, rad: 2.2 + rng() * 3.4, alpha: 0.3 + rng() * 0.28 })
  }

  const starCount = isMobile ? GALAXY_TUNING.mobileStars : GALAXY_TUNING.desktopStars
  const armShare = Math.round(starCount * 0.6)
  const diskStars = createStarStore(starCount)
  for (let i = 0; i < starCount; i += 1) {
    const isArm = i < armShare
    let r = 0.1
    let a = 0
    if (isArm) {
      const arm = pickArm(rng, weights)
      r = sampleArmRadius(rng, arm.rStart, 1.04)
      a = armAngle(r, arm.offset)
      if (rng() > (1 - GALAXY_TUNING.noiseStrength) + GALAXY_TUNING.noiseStrength * clumpNoise(r, a) * 1.4) {
        r = sampleArmRadius(rng, arm.rStart, 0.98)
        a = armAngle(r, arm.offset)
      }
      const sig = armWidth(r)
      r = Math.max(0.06, r + gauss(rng) * sig * 0.85)
      a += gauss(rng) * (sig / Math.max(r, 0.22)) * 0.72
    } else {
      r = Math.min(1.12, Math.max(0.04, -GALAXY_CFG.diskScale * Math.log(Math.max(1 - rng(), 0.004))))
      a = rng() * Math.PI * 2
    }
    const u = rng()
    diskStars.r[i] = r
    diskStars.theta0[i] = a
    diskStars.omega[i] = diffOmega(r)
    diskStars.size[i] = 0.5 + Math.pow(u, 6) * 1.6
    diskStars.alpha[i] = (0.25 + 0.6 * u) * (r > 0.85 ? Math.max(0.25, 1 - (r - 0.85) * 2.2) : 1)
    diskStars.tint[i] = tintForRadius(r, isArm, rng)
    if (rng() < 0.15) {
      diskStars.twSpeed[i] = 1.4 + rng() * 2.2
      diskStars.twPhase[i] = rng() * Math.PI * 2
    }
  }

  const bulgeStars = createStarStore(GALAXY_TUNING.bulgeStars)
  for (let i = 0; i < GALAXY_TUNING.bulgeStars; i += 1) {
    const bx = gauss(rng) * GALAXY_CFG.bulgeSigma
    const by = gauss(rng) * GALAXY_CFG.bulgeSigma
    const r = Math.min(0.28, Math.hypot(bx, by))
    const u = rng()
    bulgeStars.r[i] = r
    bulgeStars.theta0[i] = Math.atan2(by, bx)
    bulgeStars.omega[i] = diffOmega(r)
    bulgeStars.size[i] = 0.5 + Math.pow(u, 6) * 1.5
    bulgeStars.alpha[i] = 0.25 + 0.6 * u
    bulgeStars.tint[i] = rng() < 0.72 ? 0 : 1
    if (rng() < 0.15) {
      bulgeStars.twSpeed[i] = 1.2 + rng() * 2.0
      bulgeStars.twPhase[i] = rng() * Math.PI * 2
    }
  }

  const flares = Array.from({ length: 6 }, (_, i) => {
    const ang = (i / 6) * Math.PI * 2 + 0.35 + (rng() - 0.5) * 0.45
    const dist = 0.26 + rng() * 0.52
    return {
      x: Math.cos(ang) * dist,
      y: Math.sin(ang) * dist * 0.72,
      period: 6 + rng() * 6,
      phase: rng() * Math.PI * 2,
      size: 0.8 + rng() * 0.55,
    }
  })

  const bakedCount = isMobile ? GALAXY_TUNING.bakedMobileStars : GALAXY_TUNING.bakedDesktopStars
  const bakedStars = []
  for (let i = 0; i < bakedCount; i += 1) {
    const isArm = i < bakedCount * 0.62
    let r = 0.1
    let a = 0
    if (isArm) {
      const arm = pickArm(rng, weights)
      r = sampleArmRadius(rng, arm.rStart, 1.04)
      a = armAngle(r, arm.offset)
      if (rng() > (1 - GALAXY_TUNING.noiseStrength) + GALAXY_TUNING.noiseStrength * clumpNoise(r, a) * 1.45) {
        r = sampleArmRadius(rng, arm.rStart, 0.98)
        a = armAngle(r, arm.offset)
      }
      const sig = armWidth(r)
      r = Math.max(0.06, r + gauss(rng) * sig * 0.78)
      a += gauss(rng) * (sig / Math.max(r, 0.22)) * 0.68
    } else {
      r = Math.min(1.12, Math.max(0.04, -GALAXY_CFG.diskScale * Math.log(Math.max(1 - rng(), 0.004))))
      a = rng() * Math.PI * 2
    }
    const u = rng()
    bakedStars.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      sz: 0.45 + Math.pow(u, 4) * 1.15,
      alpha: (0.2 + 0.55 * u) * (r > 0.85 ? Math.max(0.25, 1 - (r - 0.85) * 2.2) : 1),
      tint: tintForRadius(r, isArm, rng),
    })
  }

  return { haze, dust, hii, clusters, bakedStars, diskStars, bulgeStars, flares }
}
