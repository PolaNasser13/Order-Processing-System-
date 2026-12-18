// CPU Paczynski-Wiita black-hole integrator (rs = 1, GM = 0.5, ISCO = 3)
// with tidal spaghettification, gravitational redshift, rim clamping, and
// weak-field Einstein lensing for objects behind the shadow.

import {
  B_CRIT, GM, R_CAPTURE_SIM, R_HORIZON, R_ISCO, R_OBSERVER,
  SHADOW_TAN, SIM_TIME_SCALE, cross3, dot3, normalize3, projectBhPoint,
} from './constants.js'

const SUBSTEPS = 6
const MAX_FRAME_DT = 0.05
const MIN_R_ACCEL = 1.001
const CAPTURE_CHECK_R = 2.95
const DEFAULT_CAM_POS = [0, 0, R_OBSERVER]

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

function pwAccel(pos) {
  const r = Math.hypot(pos[0], pos[1], pos[2])
  if (r <= MIN_R_ACCEL) return [0, 0, 0]
  const d = Math.max(r - R_HORIZON, 0.04)
  const mag = -GM / (d * d * r)
  return [pos[0] * mag, pos[1] * mag, pos[2] * mag]
}

function heatingColor(heat, capProg) {
  const amber = [1.05, 0.8, 0.52]
  const white = [1.18, 1.14, 1.06]
  const blueWhite = [0.95, 1.16, 1.48]
  const ember = [0.92, 0.24, 0.06]
  if (capProg > 0) {
    const p = clamp(capProg, 0, 1)
    if (p < 0.3) return mix3(blueWhite, white, p / 0.3)
    if (p < 0.65) return mix3(white, amber, (p - 0.3) / 0.35)
    return mix3(amber, ember, (p - 0.65) / 0.35)
  }
  return heat < 0.5 ? mix3(amber, white, heat * 2) : mix3(white, blueWhite, (heat - 0.5) * 2)
}

export function computeRedshiftFactor(pos, vel, camPos = DEFAULT_CAM_POS) {
  const r = Math.hypot(pos[0], pos[1], pos[2])
  const grav = Math.sqrt(Math.max(1 - R_HORIZON / Math.max(r, 1.005), 0.01))
  const speed = Math.hypot(vel[0], vel[1], vel[2])
  const beta = clamp(speed, 0, 0.94)
  const gamma = 1 / Math.sqrt(Math.max(1 - beta * beta, 0.06))
  const toCam = normalize3([camPos[0] - pos[0], camPos[1] - pos[1], camPos[2] - pos[2]])
  const velDir = speed > 1e-5 ? [vel[0] / speed, vel[1] / speed, vel[2] / speed] : [0, 0, 0]
  const betaDotN = beta * dot3(velDir, toCam)
  return { g: grav / (gamma * Math.max(1 - betaDotN, 0.12)), beta, gamma, r }
}

function updateDerived(body, camPos = DEFAULT_CAM_POS) {
  const r = Math.hypot(body.pos[0], body.pos[1], body.pos[2])
  const speed = Math.hypot(body.vel[0], body.vel[1], body.vel[2])
  const hVec = cross3(body.pos, body.vel)
  const h = Math.hypot(hVec[0], hVec[1], hVec[2])
  body.r = r
  body.speed = speed
  body.h = h
  body.b = h / Math.max(speed, 1e-4)
  if (r < body.minR) body.minR = r
  const tidal = Math.pow(R_ISCO / Math.max(r, R_CAPTURE_SIM), 3)
  const preHeat = clamp(0.18 + tidal * 0.24 + body.heatBias, 0, 1)
  body.maxTemp = Math.max(body.maxTemp, preHeat)
  body.heat = body.captured ? Math.max(body.maxTemp, 0.85) : preHeat
  const preStretch = clamp(1 + tidal * 0.55, 1, 3.2)
  body.stretch = body.captured
    ? Math.max(body.stretch, preStretch) * (1 - smoothstep(0, 1, body.captureProgress)) + 6.5 * smoothstep(0, 1, body.captureProgress)
    : preStretch
  const { g, beta } = computeRedshiftFactor(body.pos, body.vel, camPos)
  body.gFactor = g
  body.beta = beta
  const fade = body.captured ? Math.pow(1 - clamp(body.captureProgress, 0, 1), 1.45) : 1
  body.redshiftDim = Math.pow(clamp(g, 0.05, 1.28), 4) * fade
  const tint = heatingColor(body.heat, body.captureProgress)
  body.color = [tint[0] * body.baseColor[0], tint[1] * body.baseColor[1], tint[2] * body.baseColor[2]]
}

export function createBody(opts = {}) {
  const pos = opts.pos ? [...opts.pos] : [10, 1.5, 0]
  const vel = opts.vel ? [...opts.vel] : [-0.22, -0.02, -0.14]
  const r0 = Math.hypot(pos[0], pos[1], pos[2])
  const body = {
    pos, vel, r: r0, minR: r0, speed: Math.hypot(vel[0], vel[1], vel[2]), h: 0, b: 0,
    age: 0, maxAge: opts.maxAge ?? 24,
    captured: false, captureProgress: 0, captureStartR: R_CAPTURE_SIM,
    captureDuration: opts.captureDuration ?? 3.2, captureAxis: [0, 1, 0],
    escaped: false, maxTemp: 0.2, heat: 0.2, heatBias: opts.heatBias ?? 0,
    stretch: 1, gFactor: 1, beta: 0, redshiftDim: 1,
    baseColor: opts.baseColor ? [...opts.baseColor] : [1, 1, 1],
    color: opts.baseColor ? [...opts.baseColor] : [1, 1, 1],
    size: opts.size ?? 1, kind: opts.kind ?? 0, alpha: opts.alpha ?? 1,
    label: opts.label ?? 'INFALL BODY',
  }
  updateDerived(body, opts.camPos)
  return body
}

function rk4Step(pos, vel, dt) {
  const a1 = pwAccel(pos)
  const p2 = [pos[0] + 0.5 * dt * vel[0], pos[1] + 0.5 * dt * vel[1], pos[2] + 0.5 * dt * vel[2]]
  const v2 = [vel[0] + 0.5 * dt * a1[0], vel[1] + 0.5 * dt * a1[1], vel[2] + 0.5 * dt * a1[2]]
  const a2 = pwAccel(p2)
  const p3 = [pos[0] + 0.5 * dt * v2[0], pos[1] + 0.5 * dt * v2[1], pos[2] + 0.5 * dt * v2[2]]
  const v3 = [vel[0] + 0.5 * dt * a2[0], vel[1] + 0.5 * dt * a2[1], vel[2] + 0.5 * dt * a2[2]]
  const a3 = pwAccel(p3)
  const p4 = [pos[0] + dt * v3[0], pos[1] + dt * v3[1], pos[2] + dt * v3[2]]
  const v4 = [vel[0] + dt * a3[0], vel[1] + dt * a3[1], vel[2] + dt * a3[2]]
  const a4 = pwAccel(p4)
  const s = dt / 6
  for (let i = 0; i < 3; i++) {
    pos[i] += s * (vel[i] + 2 * v2[i] + 2 * v3[i] + v4[i])
    vel[i] += s * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i])
  }
}

export function stepBody(body, dtSec, camPos = DEFAULT_CAM_POS) {
  const dt = clamp(dtSec || 0, 0, MAX_FRAME_DT)
  if (dt <= 0 || body.escaped) return body
  body.age += dt
  if (body.captured) {
    body.captureProgress = clamp(body.captureProgress + dt / body.captureDuration, 0, 1)
    const p = body.captureProgress
    const targetR = body.captureStartR + (1.02 - body.captureStartR) * (1 - Math.pow(1 - p, 2.2))
    const dir = normalize3(body.pos)
    const tang = normalize3(cross3(body.captureAxis, dir))
    const omega = clamp((body.h / Math.max(targetR * targetR, 1.04)) * (1 - 0.65 * p), 0.12, 1.15)
    const dTh = omega * dt * SIM_TIME_SCALE * 0.45
    const nextDir = normalize3([dir[0] + tang[0] * dTh, dir[1] + tang[1] * dTh, dir[2] + tang[2] * dTh])
    const vRad = -0.35 * (1 - p) - 0.08
    const vTang = omega * targetR * (1 - 0.35 * p)
    body.pos = [nextDir[0] * targetR, nextDir[1] * targetR, nextDir[2] * targetR]
    body.vel = [nextDir[0] * vRad + tang[0] * vTang, nextDir[1] * vRad + tang[1] * vTang, nextDir[2] * vRad + tang[2] * vTang]
    updateDerived(body, camPos)
    return body
  }
  const subDt = (dt * SIM_TIME_SCALE) / SUBSTEPS
  for (let i = 0; i < SUBSTEPS; i++) {
    rk4Step(body.pos, body.vel, subDt)
    const r = Math.hypot(body.pos[0], body.pos[1], body.pos[2])
    const speed = Math.hypot(body.vel[0], body.vel[1], body.vel[2])
    const hVec = cross3(body.pos, body.vel)
    const h = Math.hypot(hVec[0], hVec[1], hVec[2])
    const rDotV = dot3(body.pos, body.vel)
    if (r < R_CAPTURE_SIM || (rDotV < 0 && h / Math.max(speed, 1e-4) < B_CRIT && r < CAPTURE_CHECK_R)) {
      body.captured = true
      body.captureProgress = 0
      body.captureStartR = Math.max(r, R_CAPTURE_SIM)
      body.captureAxis = h > 1e-4 ? [hVec[0] / h, hVec[1] / h, hVec[2] / h] : [0, 1, 0]
      break
    }
    if (r > R_OBSERVER * 1.15 && rDotV > 0) {
      body.escaped = true
      break
    }
  }
  if (body.age >= body.maxAge) body.escaped = true
  updateDerived(body, camPos)
  return body
}

export function projectLensedBody(body, basis, holePos, holeScale, resW, resH) {
  const proj = projectBhPoint(body.pos, basis, holePos, holeScale, resW, resH)
  if (!proj) return null
  const tanScale = SHADOW_TAN / Math.max(holeScale, 0.005)
  const vmin = Math.min(resW, resH)
  let { px, py, distP } = proj
  const behind = Math.max(
    smoothstep(0.5, -2.5, dot3(body.pos, basis.camPos) / Math.max(R_OBSERVER, 1)),
    smoothstep(R_OBSERVER - 1, R_OBSERVER + 2.5, proj.depth),
  )
  let arcStretch = 1
  let tangW = 0
  if (behind > 0.001) {
    const dLS = Math.max(-dot3(body.pos, normalize3(basis.camPos)), proj.depth - R_OBSERVER, 0.5)
    const betaAng = Math.max(distP * tanScale, 1e-4)
    const thetaE = Math.sqrt((2 * R_HORIZON * dLS) / (R_OBSERVER * Math.max(proj.depth, 1)))
    const alphaDeflect = (2 * R_HORIZON) / Math.max(betaAng * R_OBSERVER, 0.35)
    const deflect = Math.max(0.5 * (betaAng + Math.sqrt(betaAng * betaAng + 4 * thetaE * thetaE)), betaAng + alphaDeflect * (dLS / Math.max(proj.depth, 1)) * 0.45)
    const nextDist = distP + (Math.max(deflect / tanScale, holeScale * 1.06) - distP) * behind
    const inv = distP > 1e-4 ? 1 / distP : 0
    px = (inv ? px * inv : 1) * nextDist
    py = (inv ? py * inv : 0) * nextDist
    arcStretch = clamp(1 + ((nextDist - distP) / Math.max(distP, 0.05)) * 0.65, 1, 3.8)
    tangW = behind * smoothstep(0.05, 0.55, (nextDist - distP) / Math.max(holeScale, 0.02))
    distP = nextDist
  }
  if (body.captured) {
    const p = smoothstep(0, 1, body.captureProgress)
    const clampedP = Math.max(distP + (holeScale * (1.12 - 0.09 * p) - distP) * (0.35 + 0.65 * p), holeScale * 1.03)
    const inv = distP > 1e-4 ? 1 / distP : 0
    px = (inv ? px * inv : 1) * clampedP
    py = (inv ? py * inv : 0) * clampedP
    distP = clampedP
  }
  const ahead = projectBhPoint([body.pos[0] + body.vel[0] * 0.35, body.pos[1] + body.vel[1] * 0.35, body.pos[2] + body.vel[2] * 0.35], basis, holePos, holeScale, resW, resH)
  let dx = ahead ? ahead.px - proj.px : -px
  let dy = ahead ? ahead.py - proj.py : -py
  const dl = Math.hypot(dx, dy) || 1
  dx /= dl; dy /= dl
  const rl = distP > 1e-4 ? distP : 1
  if (body.captured) {
    const w = 0.5 + 0.48 * body.captureProgress
    dx = dx * (1 - w) + (-px / rl) * w
    dy = dy * (1 - w) + (-py / rl) * w
  } else if (tangW > 0.01) {
    dx = dx * (1 - tangW) + (-py / rl) * tangW
    dy = dy * (1 - tangW) + (px / rl) * tangW
  }
  const nl = Math.hypot(dx, dy) || 1
  return {
    u: holePos[0] + px * 0.5 * (vmin / resW),
    v: holePos[1] + py * 0.5 * (vmin / resH),
    px, py, distP, depth: proj.depth, dirX: dx / nl, dirY: dy / nl,
    stretch: Math.max(body.stretch, arcStretch), lensed: tangW,
  }
}
