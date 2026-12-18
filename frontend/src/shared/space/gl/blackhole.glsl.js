// Schwarzschild black hole ray-marching fragment shader (WebGL2 / GLSL ES 3.00).
// Physics units: rs = 1, c = G = 1, GM = 0.5, horizon r = 1, photon sphere r = 1.5,
// critical impact parameter b_crit = 3*sqrt(3)/2, ISCO r = 3, disk r in [3, 13],
// static observer at r0 = 40. All noise/hash/Planck helpers written from scratch.

import { SKY_GLSL } from './sky.glsl.js'

export const BLACKHOLE_FRAG = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

in vec2 vUv;
out vec4 fragColor;

uniform float uMode;
uniform vec2 uHolePos;
uniform float uHoleScale;
uniform float uHoleIntensity;
uniform vec2 uCamera;
uniform vec2 uRes;
uniform float uQuality;
uniform float uFlare;
uniform vec4 uHotSpot;
uniform float uDiskRoll;

${SKY_GLSL}

const float BH_PI = 3.14159265359;
const float BH_TAU = 6.28318530718;
const float BH_R_HORIZON = 1.0;
const float BH_R_PHOTON = 1.5;
const float BH_B_CRIT = 2.598076211;
const float BH_R_ISCO = 3.0;
const float BH_R_DISK_OUT = 13.0;
const float BH_R_OBS = 40.0;
const float BH_R_ESCAPE = 46.0;
const float BH_SHADOW_TAN = 0.0642672;
const float BH_SKY_TAN_HALF = 0.56;
// Exact Binet ODE shadow rim relative to BH_SHADOW_TAN at finite r0 = 40.0:
// tan(asin(1 / sqrt(r0^2 / b_crit^2 + 1 / r0))) / BH_SHADOW_TAN = 1.012739
const float BH_R_SHADOW_NORM = 1.012739;
const float BH_GM = 0.5;
// ISCO orbital period ~ 10s of screen time: omega(3) = sqrt(0.5 / 27) = 0.136083
const float BH_DISK_TIME_SCALE = 4.617;
const float BH_RAYMARCH_INNER = 5.0;
const float BH_RAYMARCH_OUTER = 6.2;
const int BH_MAX_STEPS_CAP = 230;

float bh_hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Seamless azimuthally periodic 2D value noise (freqAng MUST be a positive integer).
float bh_pnoise(float ang, float rad, float freqAng) {
  float a = ang * (freqAng / BH_TAU);
  float ia = floor(a);
  float fa = a - ia;
  float ir = floor(rad);
  float fr = rad - ir;
  float ua = fa * fa * (3.0 - 2.0 * fa);
  float ur = fr * fr * (3.0 - 2.0 * fr);
  float a0 = mod(ia, freqAng);
  float a1 = mod(ia + 1.0, freqAng);
  if (a0 >= freqAng) a0 = 0.0;
  if (a1 >= freqAng) a1 = 0.0;
  float n00 = bh_hash21(vec2(a0, ir));
  float n10 = bh_hash21(vec2(a1, ir));
  float n01 = bh_hash21(vec2(a0, ir + 1.0));
  float n11 = bh_hash21(vec2(a1, ir + 1.0));
  return mix(mix(n00, n10, ua), mix(n01, n11, ua), ur);
}

// Multi-octave azimuthally stretched sheared filamentary noise.
float bh_diskFbm(float ang, float r, float detailFade) {
  float lr = log(max(r, 1.0));
  float v = 0.0;
  v += 0.44 * bh_pnoise(ang, lr * 7.5, 2.0);
  v += 0.28 * bh_pnoise(ang + 1.45 * lr, lr * 16.5 + 3.1, 4.0);
  v += 0.17 * bh_pnoise(ang - 0.85 * lr, lr * 33.0 + 7.4, 8.0);
  if (detailFade > 0.15) {
    float hi = bh_pnoise(ang + 2.25 * lr, lr * 62.0 + 11.7, 16.0);
    v += 0.11 * mix(0.5, hi, detailFade);
  } else {
    v += 0.055;
  }
  return v;
}

// Rodrigues rotation of v around unit axis k by angle given (cosA, sinA).
vec3 bh_rodrigues(vec3 v, vec3 k, float cosA, float sinA) {
  return v * cosA + cross(k, v) * sinA + k * dot(k, v) * (1.0 - cosA);
}

// Exact Schwarzschild Binet null geodesic acceleration: x'' = -1.5 * h^2 * x / r^5
vec3 bh_accel(vec3 x, float h2) {
  float r2 = max(dot(x, x), 0.25);
  float invR = inversesqrt(r2);
  float invR2 = invR * invR;
  float invR5 = invR2 * invR2 * invR;
  return (-1.5 * h2 * invR5) * x;
}

// Planckian blackbody chromaticity in linear sRGB, normalized to D65 white at 6500 K.
// Sampled at (630nm, 540nm, 465nm) with hc/k = 1.4388e7 nm*K.
vec3 bh_blackbody(float tempK) {
  float T = clamp(tempK, 1100.0, 24000.0);
  float eR = 22840.0 / T;
  float eG = 26640.0 / T;
  float eB = 30940.0 / T;
  // Factor out exp(-eR) so low temperatures never underflow; calibrated to (1,1,1) at 6500 K.
  vec3 c = vec3(
    1.0 / max(1.0 - exp(-eR), 1e-5),
    1.8187 * exp(-(eG - eR)) / max(1.0 - exp(-eG), 1e-5),
    3.5529 * exp(-(eB - eR)) / max(1.0 - exp(-eB), 1e-5)
  );
  float peak = max(c.r, max(c.g, c.b));
  return c / max(peak, 1e-5);
}

// Evaluates emission and optical depth at an equatorial accretion-disk crossing.
void bh_evalDisk(
  vec3 xHit,
  vec3 vHit,
  float detailFade,
  out vec3 emit,
  out float alpha
) {
  float r = length(xHit.xz);
  float inMask = smoothstep(BH_R_ISCO, BH_R_ISCO + 0.45, r);
  float outMask = 1.0 - smoothstep(7.8, BH_R_DISK_OUT, r);
  float radialEnv = inMask * outMask;

  if (radialEnv <= 0.001) {
    emit = vec3(0.0);
    alpha = 0.0;
    return;
  }

  float phi = atan(xHit.z, xHit.x);
  // Keplerian differential angular velocity: omega(r) = sqrt(0.5 / r^3)
  float omega = sqrt(BH_GM / max(r * r * r, 0.5));

  // Dual-phase periodic advection prevents infinite over-winding over long sessions.
  // Prograde rotation decreases phi, so sampling particle origin uses phi + omega * t.
  const float advPeriod = 22.0;
  float ph0 = fract(uTime / advPeriod);
  float ph1 = fract(uTime / advPeriod + 0.5);
  float t0 = (ph0 - 0.5) * advPeriod * BH_DISK_TIME_SCALE;
  float t1 = (ph1 - 0.5) * advPeriod * BH_DISK_TIME_SCALE;
  float blendW = abs(ph0 * 2.0 - 1.0);
  blendW = blendW * blendW * (3.0 - 2.0 * blendW);

  float f0 = bh_diskFbm(phi + omega * t0, r, detailFade);
  float f1 = bh_diskFbm(phi + omega * t1 + 2.0944, r, detailFade);
  float fbm = mix(f0, f1, blendW);

  // Fine radial shear lanes (fade cleanly at tiny ambient scale to avoid moire)
  float lr = log(max(r, 1.0));
  float laneBroad = 0.52 + 0.48 * sin(lr * 21.0 + 3.2 * fbm);
  float laneFine = 0.5 + 0.5 * sin(lr * 48.0 - 3.8 * fbm);
  float lanes = mix(0.68, laneBroad * mix(1.0, 0.72 + 0.48 * laneFine, detailFade), 0.72);

  // Two sweeping trailing logarithmic spiral density-wave arms (steady pattern speed)
  float patternAngle = mod(uTime * 0.19, BH_TAU);
  float spiralPhase = 2.0 * (phi + patternAngle) - 5.2 * lr + 1.15 * (fbm - 0.5);
  float arms = 0.5 + 0.5 * cos(spiralPhase);
  arms = pow(max(arms, 1e-4), 1.65);

  float filament = mix(0.32, 1.48, smoothstep(0.24, 0.84, fbm)) * (0.68 + 0.58 * arms) * (0.7 + 0.45 * lanes);

  // Inner peak edge highlights crisp ISCO boundary
  float iscoRim = exp(-(r - BH_R_ISCO) * 0.95) * 0.42;
  filament += iscoRim * (0.65 + 0.55 * fbm);

  // Relativistic circular orbital velocity measured by a local static observer
  float beta = sqrt(1.0 / max(2.0 * (r - 1.0), 0.1));
  beta = min(beta, 0.89);
  float gamma = inversesqrt(max(1.0 - beta * beta, 0.05));

  // Prograde tangent in y=0 plane: at HERO_CAM_AZ=pi/2 (camPos=(0,y,+R), right=+X),
  // left side x=(-r,0,0) gives orbDir=(0,0,+1) approaching camera -> bright blue-white!
  vec3 orbDir = normalize(vec3(xHit.z, 0.0, -xHit.x));
  // Photon propagation direction from emitter toward observer is reverse of traced ray
  vec3 nPhot = -normalize(vHit);
  float gravRedshift = sqrt(max(1.0 - 1.0 / max(r, 1.05), 0.02));
  float doppler = 1.0 / max(gamma * (1.0 - beta * dot(orbDir, nPhot)), 0.08);
  float g = gravRedshift * doppler;

  // Temperature profile T ~ r^(-3/4) normalized near ~9800 K at ISCO
  float tRest = 9800.0 * pow(BH_R_ISCO / max(r, BH_R_ISCO), 0.75);
  float flareMask = exp(-(r - BH_R_ISCO) * 0.38);
  float flareBoost = uFlare * flareMask;
  tRest += 3400.0 * flareBoost;

  float tObs = g * tRest;
  float beam = pow(clamp(g, 0.1, 3.0), 3.3);
  float radialRad = pow(BH_R_ISCO / max(r, BH_R_ISCO), 1.45);

  vec3 bbCol = bh_blackbody(tObs);
  // Subtle warm scattering floor prevents receding outer lanes from clipping to pure black
  vec3 warmFloor = bh_blackbody(tRest * 0.72) * 0.085;

  float baseStrength = 2.45 * radialEnv * radialRad * filament * (1.0 + 1.35 * flareBoost);
  emit = bbCol * baseStrength * beam + warmFloor * radialEnv * radialRad * filament * (1.0 + 0.8 * flareBoost);

  // Orbiting sheared hot spot (uHotSpot = r, angleRad, intensity, shear)
  float hsInt = uHotSpot.z;
  if (hsInt > 0.001) {
    float hsR = uHotSpot.x;
    float hsAng = uHotSpot.y;
    float hsShear = max(uHotSpot.w, 0.0);
    float dPhi = mod(phi - hsAng + BH_PI, BH_TAU) - BH_PI;
    float dR = r - hsR;
    // Inner edge leads in decreasing-phi rotation (trailing shear arc)
    float shearedPhi = dPhi - hsShear * (dR / max(hsR, 2.0)) * 0.65;
    float sigPhi = 0.28 + 0.32 * hsShear;
    float sigR = 0.42 + 0.018 * hsR;
    float hsGauss = exp(-(dR * dR) / max(sigR * sigR, 0.04) - (shearedPhi * shearedPhi) / max(sigPhi * sigPhi, 0.04));
    float hsBeam = pow(clamp(g, 0.2, 2.8), 2.3);
    vec3 hsCol = bh_blackbody(tObs + 4200.0 + 2500.0 * hsGauss);
    emit += hsCol * (hsInt * hsGauss * radialEnv * 2.85 * hsBeam);
  }

  alpha = clamp(radialEnv * (0.24 + 0.62 * smoothstep(0.18, 1.05, filament)) * (1.0 + 0.22 * flareBoost), 0.0, 0.92);
}

// Very faint astrophysical polar jet wisps (only active when uHoleIntensity > 0.4).
vec3 bh_evalJet(vec3 x, float ds, float jetVis) {
  float absY = abs(x.y);
  if (absY < 1.35 || absY > 17.0) return vec3(0.0);
  float rho = length(x.xz);
  float jetW = 0.24 + 0.082 * pow(max(absY, 0.0), 1.15);
  float rNorm = rho / max(jetW, 0.08);
  if (rNorm > 3.2) return vec3(0.0);

  float envY = smoothstep(1.35, 3.8, absY) * (1.0 - smoothstep(7.5, 16.5, absY));
  float radProf = exp(-rNorm * rNorm);
  float ang = atan(x.z, x.x);
  float knot = 0.55 * bh_pnoise(ang, absY * 0.55 - uTime * 0.85, 2.0)
             + 0.45 * bh_pnoise(ang * 1.0 + 0.7 * absY, absY * 1.1 - uTime * 1.35, 4.0);
  float wisp = smoothstep(0.32, 0.88, knot);
  float strength = 0.032 * jetVis * envY * radProf * wisp * (1.0 + 0.65 * uFlare) * ds;
  return vec3(0.42, 0.64, 1.0) * strength;
}

void main() {
  // Camera basis matching computeCameraBasis in sim/constants.js
  float sinI = sin(uCamera.x);
  float cosI = cos(uCamera.x);
  float cosA = cos(uCamera.y);
  float sinA = sin(uCamera.y);
  vec3 camPos = vec3(BH_R_OBS * sinI * cosA, BH_R_OBS * cosI, BH_R_OBS * sinI * sinA);
  vec3 fwd = normalize(-camPos);
  vec3 right0 = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 up0 = cross(right0, fwd);
  float cr = cos(uDiskRoll);
  float sr = sin(uDiskRoll);
  vec3 right = cr * right0 - sr * up0;
  vec3 up = sr * right0 + cr * up0;

  float vmin = max(min(uRes.x, uRes.y), 1.0);
  vec2 aspect = uRes / vmin;

  // Decoupled sky FOV so hero<->ambient glide never zooms the Milky Way
  vec2 pSky = (vUv - 0.5) * aspect * 2.0;
  vec3 skyBaseDir = normalize(fwd + (pSky.x * right + pSky.y * up) * BH_SKY_TAN_HALF);

  // Local black hole ray coordinates (uHoleScale = shadow DIAMETER in vmin, so radius = uHoleScale in p)
  float safeScale = max(uHoleScale, 0.005);
  vec2 p = (vUv - uHolePos) * aspect * 2.0;
  float rP = length(p);
  float normR = rP / safeScale;

  // Screen-space derivatives strictly outside any non-uniform branch
  vec3 skyDx = dFdx(skyBaseDir);
  vec3 skyDy = dFdy(skyBaseDir);
  float aaWidth = max(fwidth(normR), 0.008);

  vec3 radialDir = (rP > 1e-5) ? (p.x * right + p.y * up) / rP : right;
  vec3 nPlane = normalize(cross(fwd, radialDir));

  // Weak-field analytic deflection matching geodesic impact parameter across transition zone
  float tanTheta = rP * BH_SHADOW_TAN / safeScale;
  float sinTheta = tanTheta * inversesqrt(1.0 + tanTheta * tanTheta);
  float bGeoWeak = max(BH_R_OBS * sinTheta, 0.5);
  float bApprox = max(normR * BH_B_CRIT, 0.5);
  float bWeak = mix(bGeoWeak, bApprox, smoothstep(5.5, 10.5, normR));
  float weakEnv = 1.0 - smoothstep(14.0, 42.0, normR);
  // First-order Einstein 2/b (with rs=1) + second-order 15*pi/(16*b^2)
  float alphaWeak = (1.992 / bWeak + 2.945 / (bWeak * bWeak)) * weakEnv;
  vec3 skyWeakDir = bh_rodrigues(skyBaseDir, nPlane, cos(alphaWeak), -sin(alphaWeak));

  vec3 skyDir = skyWeakDir;
  vec3 holeEmission = vec3(0.0);
  float shadowMask = 0.0;

  if (normR <= BH_RAYMARCH_OUTER) {
    vec3 rd = normalize(fwd + (p.x * right + p.y * up) * (BH_SHADOW_TAN / safeScale));
    vec3 x = camPos;
    vec3 v = rd;
    vec3 hVec = cross(x, v);
    float h2 = dot(hVec, hVec);

    float q = clamp(uQuality, 0.0, 1.0);
    int maxSteps = int(mix(120.0, 220.0, q));
    float dtQual = mix(1.32, 0.86, q);
    float detailFade = smoothstep(0.03, 0.075, safeScale) * mix(0.65, 1.0, q);
    float haloEdgeFade = 1.0 - smoothstep(4.4, 5.95, normR);
    float jetVis = smoothstep(0.4, 0.85, uHoleIntensity) * haloEdgeFade;

    bool captured = false;
    bool escaped = false;
    float minR = length(x);
    int crossings = 0;

    vec3 diskCol = vec3(0.0);
    float transmittance = 1.0;
    vec3 coronaCol = vec3(0.0);
    vec3 jetCol = vec3(0.0);

    for (int i = 0; i < BH_MAX_STEPS_CAP; i++) {
      if (i >= maxSteps) break;

      float r = length(x);
      if (r < minR) minR = r;

      if (r < BH_R_HORIZON) {
        captured = true;
        break;
      }
      if (r > BH_R_ESCAPE && dot(x, v) > 0.0) {
        escaped = true;
        break;
      }

      // Adaptive step with refinement near photon sphere and equatorial disk plane
      float dt = clamp(0.064 * r, 0.025, 1.6) * dtQual;
      float psRef = smoothstep(3.0, 1.6, r);
      dt *= mix(1.0, 0.48, psRef);

      if (r > 2.2 && r < 15.0) {
        float planeBand = 1.2 + 0.08 * r;
        float diskRef = 1.0 - smoothstep(0.0, planeBand, abs(x.y));
        dt *= mix(1.0, 0.55, diskRef);
      }

      // Keep spatial step bounded as |v| accelerates in Binet coordinates near r = 1.5
      float vLen = max(length(v), 1.0);
      dt = min(dt, (0.14 * max(r, 0.8)) / vLen);

      vec3 xPrev = x;
      vec3 vPrev = v;

      // 4th-order Runge-Kutta step on (x, v)
      vec3 k1x = v;
      vec3 k1v = bh_accel(x, h2);

      vec3 x2 = x + 0.5 * dt * k1x;
      vec3 k2x = v + 0.5 * dt * k1v;
      vec3 k2v = bh_accel(x2, h2);

      vec3 x3 = x + 0.5 * dt * k2x;
      vec3 k3x = v + 0.5 * dt * k2v;
      vec3 k3v = bh_accel(x3, h2);

      vec3 x4 = x + dt * k3x;
      vec3 k4x = v + dt * k3v;
      vec3 k4v = bh_accel(x4, h2);

      x += (dt / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x);
      v += (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);

      float ds = length(x - xPrev);

      // Multi-crossing equatorial accretion disk (up to 3 crossings, front-to-back)
      if (crossings < 3 && transmittance > 0.015) {
        bool crossed = (xPrev.y > 0.0 && x.y <= 0.0) || (xPrev.y < 0.0 && x.y >= 0.0);
        if (crossed) {
          float denom = xPrev.y - x.y;
          float tHit = (abs(denom) > 1e-7) ? clamp(xPrev.y / denom, 0.0, 1.0) : 0.5;
          vec3 xHit = mix(xPrev, x, tHit);
          vec3 vHit = normalize(mix(vPrev, v, tHit));
          float rHit = length(xHit.xz);
          if (rHit >= BH_R_ISCO && rHit <= BH_R_DISK_OUT) {
            vec3 dEmit;
            float dAlpha;
            bh_evalDisk(xHit, vHit, detailFade, dEmit, dAlpha);
            diskCol += transmittance * dEmit * dAlpha;
            transmittance *= (1.0 - dAlpha * 0.85);
            crossings++;
          }
        }
      }

      // Soft optically-thin volumetric corona / dust halo around inner disk
      if (haloEdgeFade > 0.001 && r > 1.55 && r < 12.5 && transmittance > 0.02) {
        float midR = 0.5 * (r + length(xPrev));
        float midAbsY = 0.5 * (abs(x.y) + abs(xPrev.y));
        float hScale = 0.24 + 0.068 * midR;
        float vProf = exp(-midAbsY / hScale);
        float rProf = smoothstep(1.55, 3.05, midR) * exp(-max(midR - 3.0, 0.0) * 0.32);
        vec3 midPos = 0.5 * (x + xPrev);
        float midXZLen = length(midPos.xz);
        vec3 orbMid = (midXZLen > 1e-4) ? vec3(midPos.z / midXZLen, 0.0, -midPos.x / midXZLen) : right;
        float doppMid = dot(orbMid, -normalize(v));
        float gHalo = clamp(0.8 + 0.42 * doppMid, 0.38, 1.38);
        float hTemp = mix(3600.0, 8800.0, exp(-max(midR - 3.0, 0.0) * 0.28)) * gHalo;
        float hDens = 0.055 * vProf * rProf * pow(gHalo, 1.4) * (1.0 + 0.9 * uFlare) * haloEdgeFade;
        coronaCol += transmittance * bh_blackbody(hTemp) * (hDens * ds);
      }

      // Optional faint relativistic polar jets (smoothly disabled when ambient)
      if (jetVis > 0.002 && transmittance > 0.05) {
        jetCol += transmittance * bh_evalJet(0.5 * (x + xPrev), ds, jetVis);
      }
    }

    // Any ray stalling strictly below the photon sphere peak cannot escape in Schwarzschild
    if (!captured && !escaped && length(x) < 1.48) {
      captured = true;
    }

    // Map raymarched deflection angle between rd and exitDir onto unlensed skyBaseDir
    vec3 exitDir = normalize(v);
    float cGeo = clamp(dot(rd, exitDir), -1.0, 1.0);
    float sGeo = dot(cross(rd, exitDir), nPlane);
    vec3 skyGeoDir = bh_rodrigues(skyBaseDir, nPlane, cGeo, sGeo);

    float blendOut = smoothstep(BH_RAYMARCH_INNER, BH_RAYMARCH_OUTER, normR);
    skyDir = normalize(mix(skyGeoDir, skyWeakDir, blendOut));

    // Smooth 1px anti-aliased shadow mask at the Schwarzschild shadow boundary
    float analyticShadow = 1.0 - smoothstep(BH_R_SHADOW_NORM - aaWidth * 0.7, BH_R_SHADOW_NORM + aaWidth * 0.7, normR);
    if (captured) {
      shadowMask = max(analyticShadow, 1.0 - smoothstep(BH_R_SHADOW_NORM, BH_R_SHADOW_NORM + aaWidth * 1.4, normR));
    } else {
      shadowMask = analyticShadow;
    }

    // Crisp Doppler-modulated photon ring (analytic caustic + escaping grazing glow)
    float ringDist = normR - BH_R_SHADOW_NORM;
    float innerCut = smoothstep(-aaWidth * 0.65, aaWidth * 0.35, ringDist);
    float ringArg = (ringDist - 0.008) / max(aaWidth * 0.9, 0.018);
    float ringCore = exp(-ringArg * ringArg) * innerCut;
    float ringSkirt = exp(-abs(ringDist - 0.014) / max(aaWidth * 2.8, 0.055)) * innerCut;
    float grazeGlow = 0.0;
    if (!captured && minR < 2.25) {
      grazeGlow = exp(-max(minR - BH_R_PHOTON, 0.0) * 6.5) * smoothstep(2.25, 1.55, minR);
    }

    // Match prograde Doppler beaming around the photon ring (left bright/blue, right warm/dim)
    vec2 dirXZ = vec2(radialDir.x, radialDir.z);
    float dirXZLen = length(dirXZ);
    vec3 orbRim = (dirXZLen > 1e-4) ? vec3(dirXZ.y / dirXZLen, 0.0, -dirXZ.x / dirXZLen) : right;
    float rimDopp = dot(orbRim, -fwd);
    float rimG = clamp(0.82 + 0.36 * rimDopp, 0.42, 1.32);
    vec3 rimCol = bh_blackbody(mix(4800.0, 11800.0, clamp(0.5 + 0.5 * rimDopp, 0.0, 1.0)));
    float ringStrength = (1.6 * ringCore + 0.36 * ringSkirt + 0.58 * grazeGlow)
                       * pow(rimG, 1.8) * (1.0 + 0.45 * uFlare) * haloEdgeFade;
    // Foreground optically thick disk naturally sits in front of the photon ring
    vec3 photonRingCol = rimCol * ringStrength * mix(0.32, 1.0, transmittance);

    holeEmission = diskCol + coronaCol + photonRingCol + jetCol;
  }

  // Sky stays full strength across ambient and hero; black hole emission scales by uHoleIntensity
  vec3 skyCol = sb_sampleSky(skyDir, skyDx, skyDy);
  vec3 finalCol = skyCol * (1.0 - shadowMask) + holeEmission * max(uHoleIntensity, 0.0);

  // Clamp linear HDR safely to prevent NaN/Inf overflow on half-float FBOs
  finalCol = clamp(finalCol, vec3(0.0), vec3(14.0));
  fragColor = vec4(finalCol, clamp(shadowMask, 0.0, 1.0));
}
`
