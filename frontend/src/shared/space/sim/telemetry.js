// Real Sgr A*-class black-hole statistics, static relativity laws,
// and live telemetry metrics for the tracked infalling body.

import { B_CRIT, R_CAPTURE_SIM, R_HORIZON, R_ISCO, R_OBSERVER, SI, SIM_TIME_SCALE, dot3 } from './constants.js'
import { computeRedshiftFactor } from './physics.js'

const M_PROTON = 1.67262192369e-27
const SIGMA_T = 6.6524587321e-29
const DEFAULT_CAM_POS = [0, 0, R_OBSERVER]

export const STATIC_LAWS = [
  {
    id: 'schwarzschild-radii',
    label: 'Schwarzschild · photon sphere · shadow · ISCO',
    formula: 'r_s = 2GM/c² · r_ph = 1.5 r_s · b_crit = (3√3/2) r_s · r_ISCO = 3 r_s',
  },
  {
    id: 'metric',
    label: 'Schwarzschild metric',
    formula: 'ds² = −(1 − r_s/r)c²dt² + (1 − r_s/r)⁻¹dr² + r²dΩ²',
  },
  {
    id: 'redshift',
    label: 'Time dilation & gravitational redshift',
    formula: 'dτ/dt = √(1 − r_s/r) · 1 + z = (1 − r_s/r)⁻¹/²',
  },
  {
    id: 'hawking',
    label: 'Hawking temperature & Bekenstein-Hawking entropy',
    formula: 'T_H = ℏc³ / (8πGMk_B) · S_BH = k_B c³A / (4Gℏ)',
  },
  {
    id: 'kepler-tidal',
    label: 'Kepler 3rd law · tidal accel · Roche limit',
    formula: 'T² = 4π²a³/(GM) · a_t ≈ 2GMR/r³ · d_R ≈ 2.44 R(ρ_M/ρ_m)¹/³',
  },
  {
    id: 'lensing',
    label: 'Weak-field deflection & Einstein radius',
    formula: 'α = 4GM/(bc²) · θ_E = √(4GM D_LS / (c² D_L D_S))',
  },
  {
    id: 'disk-eddington',
    label: 'Eddington luminosity & thin-disk T(r)',
    formula: 'L_Edd = 4πGMm_p c / σ_T · T(r) ∝ r⁻³/⁴[1 − √(r_ISCO/r)]¹/⁴',
  },
  {
    id: 'einstein-geodesic',
    label: 'Einstein field equations & geodesic equation',
    formula: 'G_μν + Λg_μν = (8πG/c⁴)T_μν · d²x^μ/dτ² + Γ^μ_αβ u^α u^β = 0',
  },
]

function formatSci(val, digits = 2) {
  if (!Number.isFinite(val) || val === 0) return '0'
  const exp = Math.floor(Math.log10(Math.abs(val)))
  const mant = (val / Math.pow(10, exp)).toFixed(digits)
  return `${mant}×10^${exp}`
}

export function computeSgrAStats() {
  const massKg = SI.SGRA_SOLAR_MASSES * SI.M_SUN
  const rsMeters = (2 * SI.G * massKg) / (SI.C * SI.C)
  const rsKm = rsMeters / 1000
  const rsAu = rsMeters / SI.AU
  const rIscoMeters = R_ISCO * rsMeters
  const iscoPeriodSec = 2 * Math.PI * Math.sqrt(Math.pow(rIscoMeters, 3) / (SI.G * massKg))
  const iscoPeriodMin = iscoPeriodSec / 60
  const hawkingTempK = (SI.HBAR * Math.pow(SI.C, 3)) / (8 * Math.PI * SI.G * massKg * SI.KB)
  const shadowDiameterKm = 2 * B_CRIT * rsKm
  const eddingtonWatts = (4 * Math.PI * SI.G * massKg * M_PROTON * SI.C) / SIGMA_T

  return {
    massSolar: SI.SGRA_SOLAR_MASSES,
    rsKm,
    rsAu,
    iscoPeriodMin,
    hawkingTempK,
    shadowDiameterKm,
    eddingtonWatts,
    formatted: {
      massLabel: '4.3×10^6 M☉',
      rsKm: `${formatSci(rsKm, 2)} km`,
      rsAu: `${rsAu.toFixed(3)} AU`,
      iscoPeriodMin: `${iscoPeriodMin.toFixed(1)} min`,
      hawkingTempK: `${formatSci(hawkingTempK, 2)} K`,
      shadowDiameterKm: `${formatSci(shadowDiameterKm, 2)} km`,
      eddingtonWatts: `${formatSci(eddingtonWatts, 2)} W`,
    },
  }
}

export function computeObjectTelemetry(trackedBody, camPos = DEFAULT_CAM_POS) {
  if (!trackedBody) return null
  const { g, beta, gamma, r } = computeRedshiftFactor(trackedBody.pos, trackedBody.vel, camPos)
  const gravFactor = Math.sqrt(Math.max(1 - R_HORIZON / Math.max(r, 1.005), 0.01))
  const timeDilation = gamma / gravFactor
  const vRad = r > 1e-4 ? dot3(trackedBody.pos, trackedBody.vel) / r : 0
  let timeToHorizonSec = null
  if (trackedBody.captured) {
    timeToHorizonSec = Math.max((1 - trackedBody.captureProgress) * (trackedBody.captureDuration || 3.2), 0.1)
  } else if (vRad < -0.02) {
    const est = (r - R_CAPTURE_SIM) / Math.max(-vRad * SIM_TIME_SCALE, 0.08)
    timeToHorizonSec = Math.min(Math.max(est, 0.1), 99.9)
  }

  return {
    rRs: r / R_HORIZON,
    betaC: beta,
    gFactor: g,
    timeDilation,
    timeToHorizonSec,
    label: trackedBody.label || 'TEST BODY',
    capturing: Boolean(trackedBody.captured),
  }
}
