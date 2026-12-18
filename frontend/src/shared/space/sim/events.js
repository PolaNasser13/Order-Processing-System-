// Event scheduler for hero black-hole space drama (comet, TDE, GW ripple,
// supernova, meteor, accretion-disk hot spot) and instanced particle packing.

import {
  HERO_CAM_AZ, HERO_CAM_INC, R_DISK_OUT, R_ISCO, SUN_DIR,
  computeCameraBasis, keplerOmega, normalize3, projectBhPoint,
} from './constants.js'
import { createBody, projectLensedBody, stepBody } from './physics.js'

export const maxInstances = 160
const FLOATS = 12
const MAX_ACTIVE = 2
const ORDER = ['tde', 'supernova', 'meteor', 'hotspot', 'comet', 'gw_ripple']

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)
const rand = (lo, hi) => lo + Math.random() * (hi - lo)
const unit2 = (x, y, fx = 1, fy = 0) => {
  const l = Math.hypot(x, y)
  return l > 1e-5 ? [x / l, y / l] : [fx, fy]
}

function makeComet(camPos, seeded = false) {
  const n = seeded ? 8 : Math.round(rand(6, 10))
  const hp = seeded ? [7.6, 3.0, 2.2] : [rand(5.5, 9.5) * (Math.random() < 0.5 ? 1 : -1), rand(-1.8, 3.2), rand(-4.0, 4.5)]
  const inDir = normalize3([-hp[0], -hp[1] * 0.85, -hp[2]])
  const side = normalize3([inDir[2], 0.14, -inDir[0]])
  const hv = seeded
    ? [-0.21, -0.07, -0.14]
    : [inDir[0] * rand(0.24, 0.34) + side[0] * rand(0.11, 0.22), inDir[1] * 0.2 + rand(-0.04, 0.04), inDir[2] * rand(0.24, 0.34) + side[2] * rand(0.11, 0.22)]
  const bodies = Array.from({ length: n }, (_, i) => {
    const f = i / Math.max(n - 1, 1)
    const lag = i * 0.58
    return createBody({
      pos: [hp[0] - hv[0] * lag * 3.1 + (seeded ? (i - 3.5) * 0.07 : rand(-0.32, 0.32)), hp[1] - hv[1] * lag * 2.6 + (seeded ? (i % 2 ? 0.12 : -0.1) : rand(-0.22, 0.22)), hp[2] - hv[2] * lag * 3.1],
      vel: [hv[0] * (1 - f * 0.08), hv[1] * (1 - f * 0.06), hv[2] * (1 - f * 0.08)],
      size: i === 0 ? 1.55 : 1.15 - f * 0.45,
      alpha: 0.96 - f * 0.34,
      heatBias: 0.18 - f * 0.12,
      baseColor: i === 0 ? [1.22, 1.18, 1.08] : [1.05, 0.96, 0.85],
      label: i === 0 ? 'C/2026 PLUNGE' : 'COMET DEBRIS',
      maxAge: 20, captureDuration: 3.1, camPos,
    })
  })
  return { type: 'comet', age: 0, duration: 18, bodies, gwTriggered: false }
}

function makeTde(camPos) {
  const a = rand(-0.7, 0.7) + (Math.random() < 0.5 ? 0 : Math.PI)
  const r0 = rand(9.5, 11.8)
  const p = [Math.cos(a) * r0, rand(-1.4, 1.4), Math.sin(a) * r0]
  const radIn = normalize3([-p[0], -p[1] * 0.7, -p[2]])
  const tang = normalize3([-Math.sin(a), rand(-0.1, 0.1), Math.cos(a)])
  const v = [radIn[0] * 0.24 + tang[0] * 0.26, radIn[1] * 0.2 + tang[1] * 0.2, radIn[2] * 0.24 + tang[2] * 0.26]
  const n = Math.round(rand(45, 62))
  const bodies = Array.from({ length: n }, (_, i) => {
    const f = i / n
    const j = rand(-0.18, 0.18)
    return createBody({
      pos: [p[0] + j, p[1] + rand(-0.14, 0.14), p[2] + j],
      vel: [v[0] + (f - 0.5) * 0.11 + rand(-0.02, 0.02), v[1] + rand(-0.02, 0.02), v[2] + (f - 0.5) * 0.11 + rand(-0.02, 0.02)],
      size: i === 0 ? 1.85 : rand(0.62, 1.18),
      alpha: i === 0 ? 1 : rand(0.45, 0.85),
      heatBias: 0.42,
      baseColor: i % 3 === 0 ? [1.28, 1.12, 0.92] : [1.35, 0.88, 0.52],
      label: i === 0 ? 'TDE PROGENITOR' : 'TIDAL STREAM',
      maxAge: 21, captureDuration: 3.6, camPos,
    })
  })
  return { type: 'tde', age: 0, duration: 18, bodies, flare: 0, gwTriggered: false }
}

const makeGwRipple = () => ({ type: 'gw_ripple', age: 0, duration: 4.8, strength: rand(0.55, 0.95) })
const makeSupernova = () => {
  const left = Math.random() < 0.55
  return { type: 'supernova', age: 0, duration: rand(3.6, 5.2), u: left ? rand(0.08, 0.25) : rand(0.52, 0.72), v: left ? rand(0.68, 0.88) : rand(0.76, 0.92), peak: rand(1.15, 1.55) }
}
const makeMeteor = () => {
  const left = Math.random() < 0.6
  const ang = left ? rand(-0.62, -0.24) : rand(-2.9, -2.52)
  const spd = rand(0.36, 0.58)
  return { type: 'meteor', age: 0, duration: rand(1.3, 2.2), u0: left ? rand(0.02, 0.28) : rand(0.72, 0.96), v0: rand(0.62, 0.95), vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd }
}
const makeHotSpot = () => {
  const r = rand(R_ISCO + 0.5, R_DISK_OUT * 0.62)
  return { type: 'hotspot', age: 0, r, omega: keplerOmega(r) * 1.15, angle: rand(0, Math.PI * 2), orbitsTarget: 1.5 }
}

export function createEventScheduler() {
  const b = computeCameraBasis(HERO_CAM_INC, HERO_CAM_AZ)
  return { active: [makeComet(b.camPos, true)], nextEventIn: 7.5, cycleIdx: 0, ripple: [0.35, 0.5, 0, 0], hotSpot: [0, 0, 0, 0], flare: 0, tracked: null }
}

function spawnNext(sched, camPos) {
  const type = ORDER[sched.cycleIdx++ % ORDER.length]
  if (type === 'comet') return makeComet(camPos, false)
  if (type === 'tde') return makeTde(camPos)
  if (type === 'gw_ripple') return makeGwRipple()
  if (type === 'supernova') return makeSupernova()
  if (type === 'meteor') return makeMeteor()
  return makeHotSpot()
}

export function updateEvents(sched, dtSec, _timeSec, holePos, basis) {
  const dt = clamp(dtSec || 0, 0, 0.05)
  const camPos = basis?.camPos
  let flare = 0
  let ripple = [holePos[0], holePos[1], 0, 0]
  let hotSpot = [0, 0, 0, 0]
  let tracked = null
  const pending = []

  for (let i = sched.active.length - 1; i >= 0; i--) {
    const ev = sched.active[i]
    ev.age += dt
    let done = false
    if (ev.type === 'comet' || ev.type === 'tde') {
      let alive = 0
      let cap = 0
      for (const b of ev.bodies) {
        stepBody(b, dt, camPos)
        if (!b.escaped && (!b.captured || b.captureProgress < 0.99)) alive++
        if (b.captured) cap++
      }
      if (!tracked) tracked = ev.bodies.find((b) => !b.escaped && b.captureProgress < 0.97) || null
      if (ev.type === 'tde') {
        ev.flare = clamp(Math.sin(clamp(ev.age / ev.duration, 0, 1) * Math.PI) * 0.65 + (cap / Math.max(ev.bodies.length, 1)) * 0.55, 0, 1)
        flare = Math.max(flare, ev.flare)
      }
      if (!ev.gwTriggered && cap >= (ev.type === 'tde' ? 6 : 2)) {
        ev.gwTriggered = true
        if (sched.active.length + pending.length < MAX_ACTIVE) pending.push(makeGwRipple())
      }
      done = alive === 0 || ev.age >= ev.duration
    } else if (ev.type === 'gw_ripple') {
      const p = clamp(ev.age / ev.duration, 0, 1)
      ripple = [holePos[0], holePos[1], p, ev.strength * Math.sin(p * Math.PI) * (1 - p * 0.35)]
      done = p >= 1
    } else if (ev.type === 'hotspot') {
      ev.angle += ev.omega * dt * 2.2
      const p = clamp((ev.age * ev.omega * 2.2) / (Math.PI * 2 * ev.orbitsTarget), 0, 1)
      hotSpot = [ev.r, ev.angle, Math.sin(p * Math.PI), clamp(p * 1.4, 0, 1.4)]
      done = p >= 1
    } else {
      done = ev.age >= ev.duration
    }
    if (done) sched.active.splice(i, 1)
  }

  for (const p of pending) if (sched.active.length < MAX_ACTIVE) sched.active.push(p)
  sched.nextEventIn -= dt
  if (sched.nextEventIn <= 0 && sched.active.length < MAX_ACTIVE) {
    sched.active.push(spawnNext(sched, camPos))
    sched.nextEventIn = rand(6, 15)
  }
  sched.flare = flare; sched.ripple = ripple; sched.hotSpot = hotSpot; sched.tracked = tracked
  return { flare, ripple, hotSpot, tracked }
}

function pushInst(data, idx, u, v, lenPx, widPx, dx, dy, alpha, kind, r, g, b, redDim) {
  if (idx >= maxInstances || alpha <= 0.004) return idx
  const o = idx * FLOATS
  data[o] = u; data[o + 1] = v; data[o + 2] = lenPx; data[o + 3] = widPx
  data[o + 4] = dx; data[o + 5] = dy; data[o + 6] = alpha; data[o + 7] = kind
  data[o + 8] = r; data[o + 9] = g; data[o + 10] = b; data[o + 11] = redDim
  return idx + 1
}

export function buildParticleInstances(sched, basis, holePos, holeScale, resW, resH, warp = 0) {
  if (holeScale < 0.01) return { data: new Float32Array(0), count: 0, trackedScreen: null }
  const data = new Float32Array(maxInstances * FLOATS)
  const vmin = Math.min(resW, resH)
  const warpDamp = 1 - clamp(warp || 0, 0, 1) * 0.65
  const pxScale = vmin / 900
  let count = 0
  let trackedScreen = null

  for (let i = 0; i < sched.active.length && count < maxInstances; i++) {
    const ev = sched.active[i]
    if (ev.type === 'comet' || ev.type === 'tde') {
      for (let j = 0; j < ev.bodies.length && count < maxInstances; j++) {
        const body = ev.bodies[j]
        if (body.escaped || (body.captured && body.captureProgress >= 0.99)) continue
        const p = projectLensedBody(body, basis, holePos, holeScale, resW, resH)
        if (!p) continue
        const baseSz = (ev.type === 'tde' ? 16 : 18) * body.size * pxScale
        const a = body.alpha * warpDamp
        count = pushInst(data, count, p.u, p.v, Math.max(baseSz * (1.2 + p.stretch * 0.85), 6), Math.max(baseSz * (ev.type === 'tde' ? 0.42 : 0.48), 3), p.dirX, p.dirY, a, 0, body.color[0], body.color[1], body.color[2], body.redshiftDim)
        if (ev.type === 'comet' && j === 0 && count < maxInstances) {
          const tip = projectBhPoint([body.pos[0] - SUN_DIR[0] * 1.4, body.pos[1] - SUN_DIR[1] * 1.4, body.pos[2] - SUN_DIR[2] * 1.4], basis, holePos, holeScale, resW, resH)
          const [tdx, tdy] = tip ? unit2(p.px - tip.px, p.py - tip.py, p.dirX, p.dirY) : [p.dirX, p.dirY]
          const tailLen = 78 * pxScale * (0.9 + p.stretch * 0.2)
          const headOff = tailLen * 0.33
          count = pushInst(data, count, p.u - (tdx * headOff) / resW, p.v - (tdy * headOff) / resH, tailLen, 18 * pxScale, tdx, tdy, 0.48 * a, 1, 0.72, 0.92, 1.25, body.redshiftDim)
          count = pushInst(data, count, p.u, p.v, 42 * pxScale, 42 * pxScale, 1, 0, 0.34 * a, 3, body.color[0], body.color[1], body.color[2], body.redshiftDim)
        }
        if (body === sched.tracked) {
          trackedScreen = { u: p.u, v: p.v, visible: p.u > 0.04 && p.u < 0.96 && p.v > 0.04 && p.v < 0.96 && a * body.redshiftDim > 0.03 }
        }
      }
    } else if (ev.type === 'supernova') {
      const t = ev.age / ev.duration
      const env = t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.65)
      const a = clamp(env * warpDamp, 0, 1)
      const sz = (34 + 30 * env) * pxScale
      count = pushInst(data, count, ev.u, ev.v, sz * 1.8, sz * 1.8, 1, 0, 0.38 * a, 3, 0.72, 0.88, 1.35, 1)
      count = pushInst(data, count, ev.u, ev.v, sz, sz, 1, 0, a * ev.peak, 2, 1.35, 1.28, 1.18, 1)
    } else if (ev.type === 'meteor') {
      const [dx, dy] = unit2(ev.vx * resW, ev.vy * resH)
      const a = Math.sin(clamp(ev.age / ev.duration, 0, 1) * Math.PI) * 0.9 * warpDamp
      count = pushInst(data, count, ev.u0 + ev.vx * ev.age, ev.v0 + ev.vy * ev.age, 128 * pxScale, 8 * pxScale, dx, dy, a, 1, 1.15, 1.24, 1.4, 1)
    }
  }
  return { data: count > 0 ? data.subarray(0, count * FLOATS) : new Float32Array(0), count, trackedScreen }
}
