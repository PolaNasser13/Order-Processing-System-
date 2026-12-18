// Shared physics constants, Sgr A*-class parameters, camera/projection helpers,
// and the uniform contract shared across WebGL2 shaders, CPU simulation, and React.

export const RS = 1.0
export const C_LIGHT = 1.0
export const G_CONST = 1.0
export const GM = 0.5 // rs = 2GM/c^2 = 1 => GM = 0.5

export const R_HORIZON = 1.0
export const R_CAPTURE_SIM = 1.05
export const R_PHOTON = 1.5
export const B_CRIT = (3 * Math.sqrt(3)) / 2 // 2.598076211353316
export const R_ISCO = 3.0
export const R_DISK_OUT = 13.0
export const R_OBSERVER = 40.0

// Apparent shadow half-angle for a finite static observer at r0 = R_OBSERVER
export const SHADOW_SIN_THETA = (B_CRIT / R_OBSERVER) * Math.sqrt(1 - 1 / R_OBSERVER)
export const SHADOW_THETA = Math.asin(SHADOW_SIN_THETA)
export const SHADOW_TAN = Math.tan(SHADOW_THETA)

// Fixed sky vertical half-FOV tangent relative to 0.5 * vmin (so hero<->ambient never zooms the sky)
export const SKY_TAN_HALF = 0.56

// Default accretion-disk screen roll (radians) so the disk tilts slightly across the frame
export const DISK_ROLL = -0.24

// Default camera spherical angles (radians) in black-hole coordinates (disk in y = 0)
export const HERO_CAM_INC = (77 * Math.PI) / 180
export const HERO_CAM_AZ = Math.PI / 2

// Hero & ambient layout presets in WebGL UV coordinates (origin at bottom-left!)
// uHoleScale = shadow DIAMETER as a fraction of min(width, height).
export const LAYOUT = {
  heroDesktop: {
    holePos: [0.35, 0.5],
    holeScale: 0.088, // ~8.8 vmin shadow diameter, ~31 vmin lensed disk
    holeIntensity: 1.0,
    mode: 1.0,
    scrim: 0.22,
  },
  heroMobile: {
    holePos: [0.5, 0.87], // 13vh from top, leaving clear margin above card (padding-top: 26vh)
    holeScale: 0.078, // ~30px shadow at 390px width, inner disk ends well above 26vh
    holeIntensity: 0.96,
    mode: 1.0,
    scrim: 0.22,
  },
  ambientDesktop: {
    holePos: [0.91, 0.14],
    holeScale: 0.044,
    holeIntensity: 0.2,
    mode: 0.0,
    scrim: 0.52,
  },
  ambientMobile: {
    holePos: [0.88, 0.11],
    holeScale: 0.055,
    holeIntensity: 0.18,
    mode: 0.0,
    scrim: 0.52,
  },
}

// Normalized sun direction shared by planets and comet tails (upper-left-front)
export const SUN_DIR = normalize3([-0.72, 0.42, 0.55])

// Real SI constants for Sgr A*-class scaling (M = 4.3e6 solar masses)
export const SI = {
  G: 6.67430e-11,
  C: 2.99792458e8,
  HBAR: 1.054571817e-34,
  KB: 1.380649e-23,
  M_SUN: 1.98847e30,
  AU: 1.495978707e11,
  SGRA_SOLAR_MASSES: 4.3e6,
}

export const SHARED_UNIFORMS = [
  'uTime',
  'uMode',
  'uHolePos',
  'uHoleScale',
  'uHoleIntensity',
  'uCamera',
  'uSkyRot',
  'uSun',
  'uRes',
  'uQuality',
  'uWarp',
  'uRipple',
  'uFlare',
  'uHotSpot',
  'uScrim',
  'uDiskRoll',
]

// Simulation time scale: plunging orbit from 12 rs takes ~7-9 s of screen time
export const SIM_TIME_SCALE = 5.2

// Keplerian angular speed in Schwarzschild/Paczynski-Wiita units (GM = 0.5)
export function keplerOmega(r) {
  const safeR = Math.max(r, R_ISCO * 0.6)
  return Math.sqrt(GM / (safeR * safeR * safeR))
}

export function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

export function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

export function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

// Exact camera basis matching gl/blackhole.glsl.js
export function computeCameraBasis(inclination, azimuth, diskRoll = DISK_ROLL) {
  const sinI = Math.sin(inclination)
  const cosI = Math.cos(inclination)
  const cosA = Math.cos(azimuth)
  const sinA = Math.sin(azimuth)

  const camPos = [R_OBSERVER * sinI * cosA, R_OBSERVER * cosI, R_OBSERVER * sinI * sinA]
  const fwd = normalize3([-camPos[0], -camPos[1], -camPos[2]])
  const worldUp = [0, 1, 0]
  const right0 = normalize3(cross3(fwd, worldUp))
  const up0 = cross3(right0, fwd)
  const cr = Math.cos(diskRoll)
  const sr = Math.sin(diskRoll)
  const right = [cr * right0[0] - sr * up0[0], cr * right0[1] - sr * up0[1], cr * right0[2] - sr * up0[2]]
  const up = [sr * right0[0] + cr * up0[0], sr * right0[1] + cr * up0[1], sr * right0[2] + cr * up0[2]]
  return { camPos, fwd, right, up }
}

// Exact projection of a 3D BH-frame point into WebGL UV (0..1, bottom-left origin)
// Uses identical angular mapping as blackhole.glsl.js: p = (uv - holePos) * (res / vmin) * 2
export function projectBhPoint(pos, basis, holePos, holeScale, resW, resH) {
  const rel = [pos[0] - basis.camPos[0], pos[1] - basis.camPos[1], pos[2] - basis.camPos[2]]
  const z = dot3(rel, basis.fwd)
  if (z <= 0.1) return null
  const xCam = dot3(rel, basis.right) / z
  const yCam = dot3(rel, basis.up) / z
  const tanScale = SHADOW_TAN / Math.max(holeScale, 0.005)
  const px = xCam / tanScale
  const py = yCam / tanScale
  const vmin = Math.min(resW, resH)
  const u = holePos[0] + px * 0.5 * (vmin / resW)
  const v = holePos[1] + py * 0.5 * (vmin / resH)
  return { u, v, px, py, depth: z, distP: Math.hypot(px, py) }
}

// Galactic plane rotation matrix (column-major Float32Array for gl.uniformMatrix3fv)
// Tilts galactic plane ~59 deg across diagonal with bright bulge toward upper-left.
export function buildSkyRotationMatrix(timeSec) {
  const spin = (timeSec * 0.42 * Math.PI) / 180 // 0.42 deg/sec calm sky drift
  const tiltZ = (-59 * Math.PI) / 180
  const yawY = (-42 * Math.PI) / 180 + spin
  const pitchX = (18 * Math.PI) / 180

  const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ)
  const cy = Math.cos(yawY), sy = Math.sin(yawY)
  const cx = Math.cos(pitchX), sx = Math.sin(pitchX)

  // R = Ry(yawY) * Rx(pitchX) * Rz(tiltZ)
  const r00 = cy * cz + sy * sx * sz
  const r01 = -cy * sz + sy * sx * cz
  const r02 = sy * cx
  const r10 = cx * sz
  const r11 = cx * cz
  const r12 = -sx
  const r20 = -sy * cz + cy * sx * sz
  const r21 = sy * sz + cy * sx * cz
  const r22 = cy * cx

  // Column-major order for WebGL uniformMatrix3fv
  return new Float32Array([r00, r10, r20, r01, r11, r21, r02, r12, r22])
}

export function getLayoutForViewport(isHero, width, height) {
  const mobile = width < 992 || (height > width && width < 1024)
  if (isHero) return mobile ? LAYOUT.heroMobile : LAYOUT.heroDesktop
  return mobile ? LAYOUT.ambientMobile : LAYOUT.ambientDesktop
}
