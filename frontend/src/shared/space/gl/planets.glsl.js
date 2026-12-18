// Photoreal analytic ray-sphere / ray-ellipsoid / ray-ring-plane fragment shader
// rendering both hero-mode planets (oblate banded gas giant with Cassini-proportioned
// rings + Earth-like ocean world with clouds, city lights, auroras, and tidally locked
// eclipsing Moon) in premultiplied linear HDR onto the sky + black-hole FBO.

export const PLANETS_FRAG = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform float uTime;
uniform float uMode;
uniform vec2 uRes;
uniform vec3 uSun;
uniform vec2 uHolePos;
uniform float uHoleScale;
uniform float uQuality;
uniform sampler2D uJupiterTex;
uniform float uHasJupiterTex;
uniform sampler2D uSaturnRingTex;
uniform float uHasSaturnRingTex;
uniform sampler2D uEarthDayTex;
uniform float uHasEarthDayTex;
uniform sampler2D uEarthNightTex;
uniform float uHasEarthNightTex;
uniform sampler2D uEarthCloudsTex;
uniform float uHasEarthCloudsTex;
uniform sampler2D uEarthSpecTex;
uniform float uHasEarthSpecTex;
uniform sampler2D uMoonTex;
uniform float uHasMoonTex;

out vec4 fragColor;

const float PI = 3.14159265359;
const float TWO_PI = 6.28318530718;
const float GIANT_OBLATE = 0.93;
const float RING_INNER = 1.24;
const float RING_OUTER = 2.38;

// -----------------------------------------------------------------------------
// Math & original procedural noise primitives (no external code)
// -----------------------------------------------------------------------------

mat3 rotX(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat3(
    1.0, 0.0, 0.0,
    0.0, c, s,
    0.0, -s, c
  );
}

mat3 rotY(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat3(
    c, 0.0, -s,
    0.0, 1.0, 0.0,
    s, 0.0, c
  );
}

mat3 rotZ(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat3(
    c, s, 0.0,
    -s, c, 0.0,
    0.0, 0.0, 1.0
  );
}

float hash31(vec3 p) {
  vec3 q = fract(p * vec3(0.1373, 0.1731, 0.1197));
  q += dot(q, q.yzx + 29.47);
  return fract((q.x + q.y) * q.z);
}

vec3 hash33(vec3 p) {
  vec3 q = fract(p * vec3(0.1499, 0.1187, 0.1637));
  q += dot(q, q.zxy + 41.13);
  return fract((q.xxy + q.yzz) * q.zyx);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, u.x);
  float nx10 = mix(n010, n110, u.x);
  float nx01 = mix(n001, n101, u.x);
  float nx11 = mix(n011, n111, u.x);
  float nxy0 = mix(nx00, nx10, u.y);
  float nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z);
}

float fbm(vec3 p, int octaves) {
  float sum = 0.0;
  float amp = 0.5;
  float norm = 0.0;
  mat3 basis = mat3(
    0.80, -0.60, 0.00,
    0.48,  0.64, -0.60,
    0.36,  0.48,  0.80
  );
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    sum += amp * vnoise(p);
    norm += amp;
    p = basis * p * 2.04 + vec3(13.7, -7.3, 19.1);
    amp *= 0.5;
  }
  return sum / max(norm, 1e-5);
}

float sq(float x) {
  return x * x;
}

float gauss(float x, float center, float width) {
  float d = (x - center) / max(width, 1e-5);
  return exp(-(d * d));
}

vec3 srgbToLinear(vec3 c) {
  return pow(max(c, vec3(1e-5)), vec3(2.2));
}

// Seam-free equirectangular lookup using explicit analytic mip LOD (avoids atan dFdx seams)
vec3 sampleEquirect(sampler2D tex, float u, float v, float bodyDiamPx) {
  float uu = fract(u);
  float vv = clamp(v, 0.001, 0.999);
  vec2 ts = vec2(textureSize(tex, 0));
  float lod = clamp(log2(max(ts.y / max(bodyDiamPx, 1.0), 1.0)) - 0.35, 0.0, 7.0);
  return textureLod(tex, vec2(uu, vv), lod).rgb;
}

// Premultiplied front-to-back 'over' composite
void overPremul(inout vec3 dstRgb, inout float dstA, vec3 srcRgb, float srcA) {
  float remain = max(1.0 - dstA, 0.0);
  dstRgb += remain * srcRgb;
  dstA += remain * clamp(srcA, 0.0, 1.0);
}

// -----------------------------------------------------------------------------
// Analytic ray intersections
// -----------------------------------------------------------------------------

// Intersect orthographic ray (ro, rd=(0,0,-1)) with unit sphere centered at 'center' of radius 'rad'.
// Returns cov (AA coverage), hitT, and unit surface normal (clamped smoothly in AA fringe).
void hitSphereAA(
  vec3 ro,
  vec3 rd,
  vec3 center,
  float rad,
  float pxLocal,
  out float cov,
  out float hitT,
  out vec3 hitN
) {
  vec3 rel = ro - center;
  float b = dot(rel, rd);
  float c = dot(rel, rel) - rad * rad;
  float disc = b * b - c;
  float perpSq = max(dot(rel, rel) - b * b, 0.0);
  float perp = sqrt(perpSq);

  float aa = max(pxLocal * 0.85, 1e-4);
  cov = smoothstep(rad + aa, rad - aa, perp);

  if (disc >= 0.0) {
    hitT = -b - sqrt(max(disc, 0.0));
  } else {
    hitT = -b;
  }
  vec3 p = rel + rd * hitT;
  float plen = length(p);
  hitN = p / max(plen, 1e-6);
}

// Intersect orthographic ray with oblate ellipsoid (unit X/Z, 'oblate' Y) centered at origin.
void hitOblateAA(
  vec3 ro,
  vec3 rd,
  float oblate,
  float pxLocal,
  out float cov,
  out float hitT,
  out vec3 hitPos,
  out vec3 hitN
) {
  vec3 invS = vec3(1.0, 1.0 / oblate, 1.0);
  vec3 roS = ro * invS;
  vec3 rdS = rd * invS;
  float a = max(dot(rdS, rdS), 1e-6);
  float b = dot(roS, rdS);
  float c = dot(roS, roS) - 1.0;
  float disc = b * b - a * c;

  float perpSq = max(dot(roS, roS) - (b * b) / a, 0.0);
  float perp = sqrt(perpSq);

  float aa = max(pxLocal * 0.90, 1e-4);
  cov = smoothstep(1.0 + aa, 1.0 - aa, perp);

  if (disc >= 0.0) {
    hitT = (-b - sqrt(max(disc, 0.0))) / a;
    hitPos = ro + rd * hitT;
  } else {
    hitT = -b / a;
    vec3 pLimb = roS + rdS * hitT;
    float lLen = max(length(pLimb), 1e-6);
    hitPos = (pLimb / lLen) * vec3(1.0, oblate, 1.0);
  }
  hitN = normalize(vec3(hitPos.x, hitPos.y / (oblate * oblate), hitPos.z));
}

// -----------------------------------------------------------------------------
// A) Banded Gas Giant with Cassini-proportioned Rings
// -----------------------------------------------------------------------------

// Evaluates Saturn-style ring optical depth and linear albedo at radial distance r (in R_eq).
void evalRingProfile(
  float r,
  float phi,
  float pxR,
  float ringWidthPx,
  out float tau,
  out vec3 albedo
) {
  float radialFade = smoothstep(RING_INNER - pxR, RING_INNER + pxR * 1.4, r)
                   * smoothstep(RING_OUTER + pxR * 1.2, RING_OUTER - pxR, r);
  if (radialFade <= 0.001) {
    tau = 0.0;
    albedo = vec3(0.0);
    return;
  }

  // Analytic fine ringlet modulation (attenuated gently before Nyquist aliasing)
  float nyqMed = 1.0 - smoothstep(0.006, 0.032, pxR);
  float nyqFine = 1.0 - smoothstep(0.0025, 0.015, pxR);
  float wave1 = sin(r * 135.0) * 0.5 + 0.5;
  float wave2 = sin(r * 290.0 + 1.4) * 0.5 + 0.5;
  float wave3 = sin(r * 620.0 + 0.7) * 0.5 + 0.5;
  float ringlets = 1.0
    + nyqMed * (0.19 * (wave1 - 0.5) + 0.14 * (wave2 - 0.5))
    + nyqFine * (0.11 * (wave3 - 0.5));

  // Real Cassini proportions: C (1.24-1.53), B (1.53-1.95), Cassini (1.95-2.03), A (2.03-2.27), F (2.34)
  float cMask = smoothstep(1.24, 1.275, r) * (1.0 - smoothstep(1.515, 1.545, r));
  float bMask = smoothstep(1.525, 1.555, r) * (1.0 - smoothstep(1.942, 1.958, r));
  float cassiniGap = smoothstep(1.946, 1.958, r) * (1.0 - smoothstep(2.018, 2.032, r));
  float aMask = smoothstep(2.018, 2.036, r) * (1.0 - smoothstep(2.262, 2.276, r));

  // Encke gap near 2.21 + subtle Keeler whisper near 2.265
  float enckeHW = max(0.009, pxR * 0.9);
  float enckeGap = 1.0 - smoothstep(enckeHW * 0.45, enckeHW * 1.15, abs(r - 2.21));
  float keelerHW = max(0.0038, pxR * 0.75);
  float keelerGap = 1.0 - smoothstep(keelerHW * 0.4, keelerHW * 1.1, abs(r - 2.264));

  // Narrow wispy braided F ring at ~2.34
  float fWobble = 0.004 * sin(phi * 3.0 + uTime * 0.14) + 0.002 * sin(phi * 7.0 - uTime * 0.09);
  float fHW = max(0.011, pxR * 1.35);
  float fMask = gauss(r, 2.34 + fWobble, fHW);
  float fClump = 0.65 + 0.35 * sin(phi * 11.0 + uTime * 0.22);

  // Subtle regional color & opacity profiles
  float bGrad = smoothstep(1.54, 1.88, r);
  float tauProc = cMask * (0.14 + 0.14 * smoothstep(1.25, 1.52, r))
                + bMask * (0.72 + 0.48 * bGrad + 0.22 * wave1)
                + cassiniGap * 0.025
                + aMask * (0.50 + 0.14 * (1.0 - smoothstep(2.04, 2.25, r)))
                + fMask * (0.28 * fClump);
  tauProc *= (1.0 - 0.92 * enckeGap) * (1.0 - 0.65 * keelerGap);
  tauProc *= ringlets;

  vec3 colC = vec3(0.32, 0.28, 0.24);
  vec3 colB = mix(vec3(0.76, 0.63, 0.44), vec3(0.95, 0.87, 0.70), 0.5 * bGrad + 0.5 * wave1 * nyqMed);
  vec3 colA = mix(vec3(0.68, 0.63, 0.55), vec3(0.56, 0.53, 0.49), smoothstep(2.04, 2.26, r));
  vec3 colF = vec3(0.78, 0.73, 0.64);
  vec3 colCassini = vec3(0.18, 0.16, 0.15);

  float wSum = max(cMask + bMask + aMask + fMask + cassiniGap * 0.3, 1e-4);
  vec3 albProc = (colC * cMask + colB * bMask + colA * aMask + colF * fMask + colCassini * cassiniGap * 0.3) / wSum;
  albProc *= (0.90 + 0.18 * wave2 * nyqMed);

  // Blend in uSaturnRingTex radial lookup when provided while keeping crisp analytic gaps/ringlets
  if (uHasSaturnRingTex > 0.5) {
    float ru = clamp((r - RING_INNER) / (RING_OUTER - RING_INNER), 0.001, 0.999);
    float tw = float(textureSize(uSaturnRingTex, 0).x);
    float lod = clamp(log2(max(tw / max(ringWidthPx, 1.0), 1.0)) - 0.4, 0.0, 6.0);
    vec4 rt = textureLod(uSaturnRingTex, vec2(ru, 0.5), lod);
    vec3 texAlb = srgbToLinear(rt.rgb);
    float texLum = dot(texAlb, vec3(0.299, 0.587, 0.114));
    float texAlpha = rt.a > 0.005 ? rt.a : smoothstep(0.03, 0.55, texLum);
    float texTau = -log(max(1.0 - clamp(texAlpha * 0.92, 0.0, 0.96), 0.04)) * 0.75;
    tau = mix(tauProc, max(texTau * ringlets, fMask * 0.25 * fClump), 0.72);
    tau *= (1.0 - 0.88 * enckeGap) * (1.0 - 0.80 * cassiniGap);
    albedo = mix(albProc, texAlb * (0.92 + 0.18 * wave1 * nyqMed), 0.75);
  } else {
    tau = tauProc;
    albedo = albProc;
  }

  tau = max(tau, 0.0) * radialFade;
}

// Ring shadow optical depth queried along planet surface point toward sunL
float queryRingShadowTau(vec3 hitPos, vec3 sunL, float pxR, float ringWidthPx) {
  if (abs(sunL.y) < 0.003) return 0.0;
  float t = -hitPos.y / sunL.y;
  if (t <= 0.0) return 0.0;

  vec3 rp = hitPos + t * sunL;
  float r = length(rp.xz);
  if (r < RING_INNER - 0.08 || r > RING_OUTER + 0.08) return 0.0;

  // Soft 3-tap radial filter approximating solar angular disk penumbra
  float pen = max(0.008, t * 0.009);
  float phi = atan(rp.z, rp.x);
  float tauSum = 0.0;
  vec3 dummy = vec3(0.0);
  float t0 = 0.0, t1 = 0.0, t2 = 0.0;
  evalRingProfile(r - pen, phi, max(pxR, pen * 0.7), ringWidthPx, t0, dummy);
  evalRingProfile(r,       phi, max(pxR, pen * 0.7), ringWidthPx, t1, dummy);
  evalRingProfile(r + pen, phi, max(pxR, pen * 0.7), ringWidthPx, t2, dummy);
  tauSum = 0.25 * t0 + 0.50 * t1 + 0.25 * t2;
  return tauSum;
}

vec3 shadeGasGiantBody(
  vec3 p,
  vec3 n,
  vec3 viewL,
  vec3 sunL,
  float bodyDiamPx,
  float pxLocal,
  float ringWidthPx
) {
  int oct = uQuality < 0.6 ? 3 : 5;
  vec3 pGeo = normalize(vec3(p.x, p.y / GIANT_OBLATE, p.z));
  float lat = asin(clamp(pGeo.y, -1.0, 1.0));
  float absLat = abs(lat);

  // Per-latitude differential zonal jet speed (fast equatorial jet, slower polar hoods)
  float cosLat = cos(lat);
  float jetOmega = 0.048 + 0.042 * pow(max(cosLat, 1e-5), 2.4) - 0.015 * cos(lat * 4.5);
  float lonBase = atan(pGeo.z, pGeo.x);
  float lonRot = lonBase - uTime * jetOmega;

  // 3D advected coordinates for domain-warped turbulent shear eddies
  vec3 pRot = vec3(cos(lonRot) * cosLat, pGeo.y, sin(lonRot) * cosLat);
  float jetShear = pow(max(abs(sin(lat * 11.0)), 1e-5), 1.5) * smoothstep(1.32, 0.15, absLat);
  vec3 warpIn = pRot * vec3(4.2, 11.0, 4.2) + vec3(uTime * 0.035, 0.0, -uTime * 0.022);
  float w1 = fbm(warpIn, oct) - 0.5;
  float w2 = fbm(warpIn * 1.9 + vec3(7.1, 3.4, -5.2), max(oct - 1, 2)) - 0.5;
  float w3 = fbm(pRot * vec3(8.5, 22.0, 8.5) + vec3(-w1 * 1.6, w2 * 0.9, uTime * 0.04), max(oct - 1, 2)) - 0.5;

  float latW = lat + (w1 * 0.055 + w2 * 0.024) * (0.35 + 0.95 * jetShear);
  float lonW = lonRot + (w2 * 0.095 + w3 * 0.038) * (0.35 + 0.90 * jetShear);

  // Banded procedural Jupiter/Saturn palette (creams, ochres, rust belts, slate-blue polar hoods)
  float bWave = sin(latW * 13.5 + w1 * 1.25);
  float bFine = sin(latW * 31.0 + w2 * 1.8) * 0.5 + 0.5;
  float bMicro = sin(latW * 58.0 + w3 * 1.6) * 0.5 + 0.5;

  vec3 colCream = vec3(0.84, 0.74, 0.58);
  vec3 colOchre = vec3(0.67, 0.49, 0.31);
  vec3 colRust  = vec3(0.49, 0.27, 0.16);
  vec3 colSlate = vec3(0.24, 0.29, 0.35);

  float eqBeltS = gauss(latW, -0.24, 0.13);
  float eqBeltN = gauss(latW,  0.23, 0.11);
  float eqZone  = gauss(latW,  0.00, 0.13);
  float tempBand = smoothstep(-0.35, 0.55, bWave);

  vec3 colProc = mix(colOchre, colCream, tempBand);
  colProc = mix(colProc, colRust, clamp((eqBeltS * 0.72 + eqBeltN * 0.62) * (0.65 + 0.45 * bFine), 0.0, 0.95));
  colProc = mix(colProc, vec3(0.90, 0.84, 0.72), eqZone * (0.48 + 0.32 * bFine));
  // Subtle turbulent dark festoon wisps along equatorial edges
  float festoon = smoothstep(0.54, 0.82, fbm(vec3(lonW * 4.0, latW * 18.0, uTime * 0.04), max(oct - 1, 2)));
  colProc = mix(colProc, vec3(0.36, 0.39, 0.44), festoon * 0.28 * gauss(absLat, 0.14, 0.09));
  // Fine zonal striations
  colProc *= 0.88 + 0.18 * bFine + 0.07 * bMicro;
  // Polar slate-blue hoods with subtle hexagonal standing wave near +-73 deg
  float hexWave = 0.032 * cos(lonRot * 6.0 - uTime * 0.035);
  float polarMask = smoothstep(0.90, 1.24, absLat + hexWave + w1 * 0.04);
  colProc = mix(colProc, colSlate * (0.78 + 0.32 * bFine), polarMask * 0.82);

  vec3 albedo = colProc;

  // Optional equirectangular Jupiter texture sampled with differential shear warp
  if (uHasJupiterTex > 0.5) {
    float u = lonW / TWO_PI + 0.5;
    float v = 0.5 + latW / PI;
    vec3 texLin = srgbToLinear(sampleEquirect(uJupiterTex, u, v, bodyDiamPx));
    // Retain faint procedural shear eddies blended on top for continuous living flow
    albedo = texLin * (0.94 + 0.14 * w3) + colProc * 0.06;
  }

  // Prominent Great-Red-Spot-like anticyclonic oval vortex drifting slowly in longitude
  float grsLonCenter = 1.84 + uTime * 0.024;
  float grsDlon = atan(sin(lonBase - grsLonCenter), cos(lonBase - grsLonCenter));
  float grsDlat = lat - (-0.36);
  vec2 grsUV = vec2(grsDlon / 0.24, grsDlat / 0.115);
  float grsR = length(grsUV);
  if (grsR < 1.35) {
    float swirlA = atan(grsUV.y, grsUV.x) + 3.8 * exp(-grsR * grsR * 2.1) + uTime * 0.20;
    vec3 swirlCoord = vec3(cos(swirlA) * grsR * 2.8, sin(swirlA) * grsR * 2.8, grsR * 1.6);
    float swirlN = fbm(swirlCoord, max(oct - 1, 2));
    float grsMask = 1.0 - smoothstep(0.68, 1.06, grsR + (swirlN - 0.5) * 0.14);
    vec3 grsCol = mix(vec3(0.76, 0.32, 0.18), vec3(0.56, 0.16, 0.10), smoothstep(0.2, 0.92, swirlN));
    grsCol = mix(grsCol, vec3(0.88, 0.62, 0.42), gauss(grsR, 0.68, 0.20) * 0.48);
    albedo = mix(albedo, grsCol, grsMask * (uHasJupiterTex > 0.5 ? 0.58 : 0.90));
    // Soft pale collar framing the anticyclone
    float collar = gauss(grsR, 1.08, 0.14) * 0.26;
    albedo = mix(albedo, vec3(0.88, 0.80, 0.66), collar * (1.0 - grsMask));
  }

  // Slow-moving secondary dark atmospheric storm barge in the northern belt
  float stormLon = 1.20 + uTime * 0.041;
  float stDlon = atan(sin(lonBase - stormLon), cos(lonBase - stormLon));
  float stDlat = lat - 0.27;
  float stR = length(vec2(stDlon / 0.16, stDlat / 0.075));
  if (stR < 1.25) {
    float stNoise = fbm(vec3(stDlon * 12.0, stDlat * 18.0, uTime * 0.08), 3);
    float stMask = (1.0 - smoothstep(0.42, 1.05, stR + (stNoise - 0.5) * 0.22)) * 0.52;
    albedo = mix(albedo, vec3(0.16, 0.12, 0.11), stMask);
  }

  // Lighting: Minnaert limb darkening + soft wrap terminator
  float nlRaw = dot(n, sunL);
  float nv = max(dot(n, viewL), 0.03);
  float minnaert = (nlRaw > 0.0 ? pow(nlRaw, 0.78) : 0.0) * pow(nv, -0.14);
  float softTerm = smoothstep(-0.09, 0.24, nlRaw) * (0.28 + 0.72 * minnaert);
  float directLight = mix(max(nlRaw, 0.0), softTerm, 0.75);

  // Analytic ring shadow cast onto the planet surface
  float shadowTau = queryRingShadowTau(p, sunL, pxLocal * 0.8, ringWidthPx);
  float ringTrans = exp(-shadowTau * 1.65);
  // Subtle warm scattering tint inside thin C-ring / penumbra edges
  vec3 sunColor = mix(vec3(1.10, 0.96, 0.80), vec3(1.14, 1.04, 0.92), smoothstep(0.0, 0.5, nlRaw));
  vec3 col = albedo * sunColor * directLight * ringTrans;

  // Warm golden ring-shine bounce light on the planet's dark hemisphere
  float seesRing = pow(max(1.0 - abs(n.y), 1e-5), 1.2) * smoothstep(0.04, 0.58, abs(p.y));
  float ringBounceSun = 0.30 + 0.70 * smoothstep(-0.65, 0.45, -p.x);
  float nightWeight = smoothstep(0.32, -0.45, nlRaw);
  col += albedo * vec3(0.55, 0.42, 0.27) * (0.14 * seesRing * ringBounceSun * (0.35 + 0.65 * nightWeight));

  // Faint ambient space fill so dark hemisphere retains subtle silhouette readability
  col += albedo * vec3(0.020, 0.026, 0.038);

  // Living detail 1: Breathing atmospheric blue-amber single-scattering limb glow
  float breathe = 1.0 + 0.06 * sin(uTime * 0.38);
  float fres = pow(max(1.0 - max(dot(n, viewL), 0.0), 1e-5), 3.4);
  float sunRim = 0.14 + 0.86 * smoothstep(-0.32, 0.68, nlRaw);
  float termWarm = gauss(nlRaw, 0.04, 0.24);
  vec3 rimTint = mix(vec3(0.36, 0.58, 0.95), vec3(0.95, 0.66, 0.34), termWarm * 0.65);
  col += rimTint * fres * sunRim * 0.46 * breathe;

  // Living detail 2: Pulsing polar aurora ovals on dark/limb side of both poles
  float auroraBand = gauss(absLat, 1.26, 0.085);
  if (auroraBand > 0.02) {
    float curLon = lonBase * 3.0 + uTime * 0.22;
    float curNoise = fbm(vec3(cos(curLon) * 2.1, sin(curLon) * 2.1, pGeo.y * 4.5 + uTime * 0.18), 3);
    float pulse = 0.55 + 0.45 * sin(uTime * 0.72 + curLon * 1.3 + pGeo.y * 2.0);
    float darkVis = smoothstep(0.26, -0.30, nlRaw) * 0.75 + fres * 0.55;
    float auroraStr = auroraBand * smoothstep(0.42, 0.80, curNoise) * pulse * darkVis;
    vec3 aurCol = mix(vec3(0.16, 0.85, 0.78), vec3(0.55, 0.26, 0.92), smoothstep(1.22, 1.36, absLat));
    col += aurCol * auroraStr * 0.55;
  }

  // Living detail 3: Occasional tiny lightning flashes inside deep storms on the night side
  if (nlRaw < -0.10 && absLat > 0.12 && absLat < 0.62) {
    vec3 cellCoord = vec3(lonRot * 11.0, lat * 16.0, floor(uTime * 2.6));
    float cellId = hash31(floor(cellCoord));
    vec3 cellF = fract(cellCoord) - 0.5;
    float bolt = exp(-dot(cellF.xy, cellF.xy) * 26.0);
    float phase = fract(uTime * 2.6);
    float flashEnv = exp(-phase * 14.0) * smoothstep(0.968, 0.996, cellId);
    float nightOnly = smoothstep(-0.10, -0.34, nlRaw);
    col += vec3(0.75, 0.88, 1.35) * bolt * flashEnv * nightOnly * 1.45;
  }

  return col;
}

vec4 shadeGasGiantRing(
  vec3 hit,
  vec3 rdL,
  vec3 sunL,
  float pxR,
  float ringWidthPx
) {
  float r = length(hit.xz);
  float phi = atan(hit.z, hit.x);
  float tau = 0.0;
  vec3 alb = vec3(0.0);
  evalRingProfile(r, phi, pxR, ringWidthPx, tau, alb);
  if (tau <= 0.001) return vec4(0.0);

  float alpha = 1.0 - exp(-tau * 1.55);

  // Two-sided illumination: lit reflection when viewer & sun share side, transmission otherwise
  float viewSide = -rdL.y;
  float sunSame = viewSide * sunL.y;
  float cosSunElev = abs(sunL.y);
  float litFactor = 0.0;
  if (sunSame > 0.0) {
    litFactor = 0.72 + 0.42 * smoothstep(0.05, 0.45, cosSunElev);
  } else {
    litFactor = exp(-tau * 1.05) * (0.35 + 0.55 * smoothstep(0.02, 0.35, cosSunElev));
  }

  // Analytic oblate-cylinder planet shadow cast onto the rings
  vec3 invS = vec3(1.0, 1.0 / GIANT_OBLATE, 1.0);
  vec3 ps = hit * invS;
  vec3 ls = normalize(sunL * invS);
  float dProj = dot(ps, ls);
  float shadow = 1.0;
  vec3 penTint = vec3(1.0);
  if (dProj < 0.0) {
    float perpSq = max(dot(ps, ps) - dProj * dProj, 0.0);
    float perp = sqrt(perpSq);
    shadow = smoothstep(0.975, 1.055, perp);
    // Faint warm-amber grazing scatter right along the umbra edge
    float penEdge = (1.0 - smoothstep(0.96, 1.08, perp)) * smoothstep(0.84, 0.99, perp);
    penTint = mix(vec3(1.0), vec3(1.18, 0.76, 0.46), penEdge * 0.65);
  }

  // Henyey-Greenstein forward scattering when backlit + icy opposition sheen when front-lit
  float cosFwd = dot(rdL, sunL);
  float g = 0.58;
  float hg = (1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * cosFwd, 0.06), 1.5);
  float fwdScatter = 0.075 * hg * (0.45 + 0.55 * smoothstep(1.8, 1.24, r));

  float cosBack = max(dot(-rdL, sunL), 0.0);
  float opposition = 1.0 + 0.24 * cosBack * cosBack;

  vec3 sunCol = vec3(1.08, 0.98, 0.85) * penTint;
  vec3 col = alb * sunCol * (litFactor * opposition * shadow + fwdScatter * shadow);
  // Subtle planetshine glow illuminating the inner rings in shadow
  float planetShine = exp(-max(r - 1.20, 0.0) * 1.45) * 0.09;
  col += alb * vec3(0.42, 0.36, 0.28) * planetShine * (1.0 - 0.5 * shadow);

  // Premultiplied RGB output (note: rings brighten via forward scatter even when semi-transparent)
  return vec4(col * alpha, alpha);
}

void renderGasGiant(
  vec2 fragPx,
  vec2 res,
  float vmin,
  float pxVmin,
  bool isMobile,
  vec3 sunWorld,
  inout vec3 accRgb,
  inout float accA
) {
  vec2 anchorUV = isMobile
    ? vec2(0.15, 0.88) + vec2(0.004 * cos(uTime * 0.048), 0.002 * sin(uTime * 0.048))
    : vec2(0.125, 0.80) + vec2(0.010 * cos(uTime * 0.052 + 0.4), 0.006 * sin(uTime * 0.052 + 0.4));
  float giantR = isMobile ? 0.042 : 0.052;

  vec2 pVmin = (fragPx - anchorUV * res) / vmin;
  float boundR = giantR * (RING_OUTER + 0.16);
  if (dot(pVmin, pVmin) > boundR * boundR) return;

  vec2 pLocal = pVmin / giantR;
  float pxLocal = pxVmin / giantR;
  float bodyDiamPx = 2.0 * giantR * vmin;
  float ringWidthPx = (RING_OUTER - RING_INNER) * giantR * vmin;

  // Tilt 24 deg toward viewer & roll -22 deg so solar elevation is ~19.5 deg (classic Cassini lighting)
  float nod = 0.011 * sin(uTime * 0.058);
  mat3 invRot = rotX(-0.419 - nod) * rotZ(0.384);
  vec3 roL = invRot * vec3(pLocal, 12.0);
  vec3 rdL = invRot * vec3(0.0, 0.0, -1.0);
  vec3 sunL = normalize(invRot * sunWorld);
  vec3 viewL = -rdL;

  // Intersect oblate body
  float bodyCov = 0.0;
  float tBody = 1e9;
  vec3 bodyPos = vec3(0.0);
  vec3 bodyN = vec3(0.0, 0.0, 1.0);
  hitOblateAA(roL, rdL, GIANT_OBLATE, pxLocal, bodyCov, tBody, bodyPos, bodyN);

  vec4 bodySample = vec4(0.0);
  if (bodyCov > 0.001) {
    vec3 bodyCol = shadeGasGiantBody(bodyPos, bodyN, viewL, sunL, bodyDiamPx, pxLocal, ringWidthPx);
    bodySample = vec4(bodyCol * bodyCov, bodyCov);
  }

  // Faint outer exospheric halo outside the tilted oblate limb (low alpha so stars shine through)
  vec2 pTilt2D = (rotZ(0.384) * vec3(pLocal, 0.0)).xy;
  float appOblate = sqrt(GIANT_OBLATE * GIANT_OBLATE * sq(cos(0.419 + nod)) + sq(sin(0.419 + nod)));
  float ellR = length(vec2(pTilt2D.x, pTilt2D.y / appOblate));
  float haloR = max(ellR - 1.0, 0.0);
  float halo = exp(-haloR * 26.0) * smoothstep(1.13, 1.0, ellR);
  float breathe = 1.0 + 0.06 * sin(uTime * 0.38);
  float haloSun = 0.14 + 0.86 * smoothstep(-0.4, 0.7, dot(normalize(pLocal + vec2(1e-5)), normalize(sunWorld.xy + vec2(1e-5))));
  vec3 haloCol = vec3(0.28, 0.50, 0.88) * halo * haloSun * 0.34 * breathe;
  float haloA = halo * 0.06 * haloSun;

  // Intersect ring plane (y = 0)
  vec4 ringSample = vec4(0.0);
  float tRing = 1e9;
  if (abs(rdL.y) > 1e-4) {
    tRing = -roL.y / rdL.y;
    vec3 rHit = roL + tRing * rdL;
    float rDist = length(rHit.xz);
    float pxR = pxLocal / max(abs(rdL.y), 0.25);
    if (rDist > RING_INNER - pxR * 2.0 && rDist < RING_OUTER + pxR * 2.0) {
      ringSample = shadeGasGiantRing(rHit, rdL, sunL, pxR, ringWidthPx);
    }
  }

  // Strict depth-sort: front ring -> planet + halo -> back ring
  vec3 pRgb = vec3(0.0);
  float pA = 0.0;
  if (tRing < tBody) {
    if (ringSample.a > 0.001) overPremul(pRgb, pA, ringSample.rgb, ringSample.a);
    if (bodySample.a > 0.001) overPremul(pRgb, pA, bodySample.rgb, bodySample.a);
    if (halo > 0.001) overPremul(pRgb, pA, haloCol, haloA);
  } else {
    if (bodySample.a > 0.001) overPremul(pRgb, pA, bodySample.rgb, bodySample.a);
    if (halo > 0.001) overPremul(pRgb, pA, haloCol, haloA);
    if (ringSample.a > 0.001) overPremul(pRgb, pA, ringSample.rgb, ringSample.a);
  }

  overPremul(accRgb, accA, pRgb, pA);
}

// -----------------------------------------------------------------------------
// B) Earth-like Ocean World + Clouds + City Lights + Tidally Locked Moon
// -----------------------------------------------------------------------------

float earthHeightProc(vec3 p) {
  int oct = uQuality < 0.6 ? 3 : 5;
  vec3 q = p * 2.05 + vec3(1.8, -0.7, 2.3);
  vec3 warp = vec3(
    fbm(q + vec3(0.0, 2.4, 1.1), 3) - 0.5,
    fbm(q + vec3(3.1, -1.7, 0.5), 3) - 0.5,
    fbm(q + vec3(-2.3, 1.2, 3.8), 3) - 0.5
  );
  float n = fbm(q * 1.15 + warp * 1.05, oct);
  return n - 0.49;
}

float earthCloudProc(vec3 p, float timeShift) {
  int oct = uQuality < 0.6 ? 3 : 5;
  // Swirling trade-wind domain warp + mid-latitude cyclone curls
  vec3 base = p * 3.1 + vec3(timeShift * 0.14, 0.0, -timeShift * 0.09);
  float lat = asin(clamp(p.y, -1.0, 1.0));
  vec3 swirl = vec3(
    fbm(base + vec3(4.2, 0.7, -1.9), 3) - 0.5,
    fbm(base + vec3(-2.1, 3.4, 1.2), 3) - 0.5,
    fbm(base + vec3(1.5, -2.8, 2.9), 3) - 0.5
  );
  float tradeBias = 0.07 * sin(lat * 6.0 + swirl.x * 2.0);
  float c = fbm(base * vec3(1.1, 1.45, 1.1) + swirl * 1.35 + vec3(tradeBias, 0.0, 0.0), oct);
  return smoothstep(0.47, 0.78, c);
}

float sampleCloudDensity(vec3 pNorm, float cloudSpin, float bodyDiamPx) {
  float lon = atan(pNorm.z, pNorm.x) + cloudSpin;
  float lat = asin(clamp(pNorm.y, -1.0, 1.0));
  if (uHasEarthCloudsTex > 0.5) {
    float u = lon / TWO_PI + 0.5;
    float v = 0.5 + lat / PI;
    vec3 ct = sampleEquirect(uEarthCloudsTex, u, v, bodyDiamPx);
    return clamp(max(ct.r, dot(ct, vec3(0.333))), 0.0, 1.0);
  }
  vec3 pRot = rotY(cloudSpin) * pNorm;
  return earthCloudProc(pRot, uTime * 0.055);
}

vec3 shadeEarthSurface(
  vec3 nWorld,
  vec3 viewDir,
  vec3 sunDir,
  mat3 invEarthTilt,
  float earthSpin,
  float cloudSpin,
  float bodyDiamPx
) {
  vec3 nTilt = normalize(invEarthTilt * nWorld);
  float lat = asin(clamp(nTilt.y, -1.0, 1.0));
  float absLat = abs(lat);
  float lonBase = atan(nTilt.z, nTilt.x);
  float lonRot = lonBase + earthSpin;
  vec3 pRot = rotY(earthSpin) * nTilt;

  vec3 dayCol = vec3(0.0);
  float oceanMask = 0.0;
  float procH = 0.0;

  if (uHasEarthDayTex > 0.5) {
    float u = lonRot / TWO_PI + 0.5;
    float v = 0.5 + lat / PI;
    dayCol = srgbToLinear(sampleEquirect(uEarthDayTex, u, v, bodyDiamPx));
    if (uHasEarthSpecTex > 0.5) {
      vec3 sp = sampleEquirect(uEarthSpecTex, u, v, bodyDiamPx);
      oceanMask = clamp(max(sp.r, dot(sp, vec3(0.333))), 0.0, 1.0);
    } else {
      float blueLead = dayCol.b - max(dayCol.r, dayCol.g * 0.92);
      oceanMask = smoothstep(-0.01, 0.06, blueLead);
    }
  } else {
    procH = earthHeightProc(pRot);
    oceanMask = smoothstep(0.018, -0.018, procH);

    // Ocean depth & turquoise continental shelf
    vec3 deepSea = vec3(0.010, 0.042, 0.135);
    vec3 shelfSea = vec3(0.025, 0.21, 0.30);
    float shelf = smoothstep(-0.095, -0.004, procH);
    vec3 seaCol = mix(deepSea, shelfSea, shelf);

    // Land biomes by latitude, moisture, and elevation
    float moist = fbm(pRot * 4.5 + vec3(5.2, -1.9, 3.1), 3);
    float aridity = gauss(absLat, 0.42, 0.26) * smoothstep(0.62, 0.26, moist);
    vec3 forest = mix(vec3(0.045, 0.14, 0.048), vec3(0.095, 0.18, 0.062), moist);
    vec3 desert = mix(vec3(0.42, 0.31, 0.18), vec3(0.56, 0.42, 0.25), moist);
    vec3 rock   = vec3(0.24, 0.22, 0.19);
    vec3 landCol = mix(forest, desert, aridity * 0.85);
    float mount = smoothstep(0.11, 0.24, procH);
    landCol = mix(landCol, rock, mount * 0.85);
    float peaks = smoothstep(0.19, 0.27, procH);
    landCol = mix(landCol, vec3(0.76, 0.80, 0.84), peaks * 0.85);

    // Polar ice caps
    float iceEdge = 1.22 + (moist - 0.5) * 0.16;
    float polarIce = smoothstep(iceEdge - 0.07, iceEdge + 0.08, absLat);
    dayCol = mix(seaCol, landCol, 1.0 - oceanMask);
    dayCol = mix(dayCol, vec3(0.76, 0.83, 0.89), polarIce);
    oceanMask *= (1.0 - polarIce);
  }

  // Cloud shadow offset on the surface below for crisp floating cloud depth
  vec3 sunTilt = normalize(invEarthTilt * sunDir);
  vec3 sunTang = sunTilt - nTilt * dot(sunTilt, nTilt);
  float stLen = length(sunTang);
  vec3 pShadow = normalize(nTilt + (sunTang / max(stLen, 1e-4)) * min(stLen, 1.0) * 0.036);
  float cShadow = sampleCloudDensity(pShadow, cloudSpin, bodyDiamPx);
  float cHere = sampleCloudDensity(nTilt, cloudSpin, bodyDiamPx);

  float nl = dot(nWorld, sunDir);
  float diff = max(nl, 0.0);
  // Subtle warm orange-gold terminator scatter
  float termBand = gauss(nl, 0.03, 0.15);
  vec3 sunTint = mix(vec3(1.12, 1.06, 0.98), vec3(1.30, 0.62, 0.28), termBand * 0.55);
  float cloudTrans = 1.0 - 0.58 * cShadow;

  vec3 col = dayCol * sunTint * diff * cloudTrans;
  // Soft twilight ambient blue fill so night oceans retain gentle spherical form
  col += dayCol * vec3(0.014, 0.022, 0.042);

  // Ocean specular glint (Blinn-Phong + Schlick Fresnel, occluded by clouds)
  if (oceanMask > 0.01 && diff > 0.0) {
    vec3 hVec = normalize(sunDir + viewDir);
    float ndh = max(dot(nWorld, hVec), 0.0);
    float ndv = max(dot(nWorld, viewDir), 0.01);
    float fBase = 1.0 - ndv;
    float fBase2 = fBase * fBase;
    float fres = 0.04 + 0.96 * fBase2 * fBase2;
    float specTight = (ndh > 0.0 ? pow(ndh, 90.0) : 0.0) * 1.35 + (ndh > 0.0 ? pow(ndh, 22.0) : 0.0) * 0.16;
    col += sunTint * specTight * (0.28 + 0.72 * fres) * oceanMask * diff * (1.0 - 0.85 * cHere);
  }

  // Night-side city lights revealed smoothly across the terminator
  float nightMask = smoothstep(0.14, -0.22, nl);
  if (nightMask > 0.005) {
    vec3 cityCol = vec3(0.0);
    if (uHasEarthNightTex > 0.5) {
      float u = lonRot / TWO_PI + 0.5;
      float v = 0.5 + lat / PI;
      vec3 nt = srgbToLinear(sampleEquirect(uEarthNightTex, u, v, bodyDiamPx));
      cityCol = nt * vec3(1.15, 0.92, 0.70) * 0.95;
    } else if (oceanMask < 0.45 && absLat < 1.08) {
      // Coastal & mid-latitude clustered amber filaments
      float coast = gauss(procH, 0.028, 0.045);
      float hubs = smoothstep(0.56, 0.80, fbm(pRot * 12.0 + vec3(2.3, 0.9, -4.1), 3));
      float spark = smoothstep(0.62, 0.86, vnoise(pRot * 52.0));
      float dens = (0.35 + 0.95 * coast) * hubs * spark * (1.0 - oceanMask);
      cityCol = vec3(1.08, 0.58, 0.21) * dens * 1.45;
    }
    col += cityCol * nightMask * (1.0 - 0.62 * cHere);
  }

  // Subtle pulsing polar aurora arcs on the dark polar caps
  float aurRing = gauss(absLat, 1.24, 0.075);
  if (aurRing > 0.02) {
    float aLon = lonBase * 3.5 + uTime * 0.24;
    float curtain = fbm(vec3(cos(aLon) * 2.2, sin(aLon) * 2.2, nTilt.y * 5.0 + uTime * 0.20), 3);
    float pulse = 0.58 + 0.42 * sin(uTime * 0.85 + aLon * 1.4);
    float aurDark = smoothstep(0.22, -0.26, nl);
    float aur = aurRing * smoothstep(0.44, 0.80, curtain) * pulse * aurDark;
    vec3 aurCol = mix(vec3(0.14, 0.92, 0.54), vec3(0.48, 0.28, 0.92), smoothstep(1.20, 1.34, absLat));
    col += aurCol * aur * 0.52;
  }

  return col;
}

// Procedural lunar crater field height (returns elevation perturbation across 2 scales)
float craterLayer(vec3 p, float scale) {
  vec3 sp = p * scale;
  vec3 cell = floor(sp);
  vec3 f = fract(sp);
  float h = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      for (int z = -1; z <= 1; z++) {
        vec3 off = vec3(float(x), float(y), float(z));
        vec3 id = cell + off;
        vec3 rnd = hash33(id);
        vec3 ctr = off + 0.18 + 0.64 * rnd;
        float d = length(f - ctr);
        float crR = 0.18 + 0.24 * rnd.x;
        float t = d / max(crR, 1e-4);
        if (t < 1.35 && rnd.y > 0.36) {
          float bowl = -0.35 * sq(1.0 - smoothstep(0.0, 0.88, t));
          float rim = 0.22 * gauss(t, 0.92, 0.18);
          h += (bowl + rim) * (0.4 + 0.6 * rnd.z);
        }
      }
    }
  }
  return h;
}

vec3 shadeMoon(
  vec3 nWorld,
  vec3 pWorld,
  vec3 mCenter,
  vec3 viewDir,
  vec3 sunDir,
  mat3 invMoonRot,
  float moonDiamPx
) {
  vec3 pLoc = normalize(invMoonRot * nWorld);
  vec3 albedo = vec3(0.42);
  vec3 nPert = nWorld;

  if (uHasMoonTex > 0.5) {
    float u = atan(pLoc.z, pLoc.x) / TWO_PI + 0.5;
    float v = 0.5 + asin(clamp(pLoc.y, -1.0, 1.0)) / PI;
    albedo = srgbToLinear(sampleEquirect(uMoonTex, u, v, moonDiamPx));
    // Subtle micro-relief bump from texture-free high-freq noise
    float e = 0.016;
    vec3 t1 = normalize(abs(nWorld.y) < 0.9 ? cross(nWorld, vec3(0.0, 1.0, 0.0)) : cross(nWorld, vec3(1.0, 0.0, 0.0)));
    vec3 t2 = cross(nWorld, t1);
    float c0 = fbm(pLoc * 14.0, 3);
    float dx = fbm(normalize(invMoonRot * normalize(nWorld + t1 * e)) * 14.0, 3) - c0;
    float dy = fbm(normalize(invMoonRot * normalize(nWorld + t2 * e)) * 14.0, 3) - c0;
    nPert = normalize(nWorld - (t1 * dx + t2 * dy) * 2.2);
  } else {
    // Procedural lunar maria (dark basaltic plains) + bright highlands + ejecta variations
    int oct = uQuality < 0.6 ? 3 : 5;
    float mariaNoise = fbm(pLoc * 2.3 + vec3(1.4, -0.8, 0.6), oct);
    float mariaMask = smoothstep(0.49, 0.37, mariaNoise);
    float micro = fbm(pLoc * 11.0 + vec3(-2.1, 3.3, 1.2), 3);
    albedo = mix(vec3(0.56, 0.55, 0.52), vec3(0.18, 0.18, 0.19), mariaMask * 0.85);
    albedo *= 0.84 + 0.32 * micro;

    // Multi-scale crater rim normal perturbation
    float eps = 0.022;
    vec3 t1 = normalize(abs(nWorld.y) < 0.9 ? cross(nWorld, vec3(0.0, 1.0, 0.0)) : cross(nWorld, vec3(1.0, 0.0, 0.0)));
    vec3 t2 = cross(nWorld, t1);
    vec3 p1 = normalize(invMoonRot * normalize(nWorld + t1 * eps));
    vec3 p2 = normalize(invMoonRot * normalize(nWorld + t2 * eps));

    float h0 = craterLayer(pLoc, 3.2) * 0.72 + (uQuality < 0.6 ? 0.0 : craterLayer(pLoc, 7.0) * 0.35);
    float h1 = craterLayer(p1,   3.2) * 0.72 + (uQuality < 0.6 ? 0.0 : craterLayer(p1,   7.0) * 0.35);
    float h2 = craterLayer(p2,   3.2) * 0.72 + (uQuality < 0.6 ? 0.0 : craterLayer(p2,   7.0) * 0.35);
    nPert = normalize(nWorld - (t1 * (h1 - h0) + t2 * (h2 - h0)) * 5.2);
    albedo *= clamp(1.0 + h0 * 0.25, 0.75, 1.22);
  }

  // Lommel-Seeliger-weighted regolith diffuse (authentically chalky up to terminator)
  float nl = dot(nPert, sunDir);
  float nv = max(dot(nPert, viewDir), 0.05);
  float diffRaw = max(nl, 0.0);
  float lommel = diffRaw / max(diffRaw + nv * 0.85, 0.12);
  float moonLit = mix(diffRaw, lommel * 1.15, 0.62);

  // Analytic Earth shadow cylinder eclipse test
  float dProj = dot(pWorld, sunDir);
  float eclipseSun = 1.0;
  vec3 bloodGlow = vec3(0.0);
  if (dProj < 0.0) {
    float perpSq = max(dot(pWorld, pWorld) - dProj * dProj, 0.0);
    float perp = sqrt(perpSq);
    float penumbra = smoothstep(0.88, 1.24, perp);
    float umbra = smoothstep(0.72, 1.02, perp);
    eclipseSun = 0.04 + 0.96 * mix(umbra * 0.25, 1.0, penumbra);
    // Faint coppery blood-moon atmospheric refraction inside Earth's umbra
    float inside = (1.0 - umbra) * smoothstep(1.36, 0.55, perp);
    bloodGlow = albedo * vec3(0.88, 0.22, 0.065) * inside * (0.28 + 0.72 * diffRaw) * 0.42;
  }

  vec3 col = albedo * vec3(1.12, 1.08, 1.02) * moonLit * eclipseSun + bloodGlow;

  // Cool-blue earthshine illuminating the Moon's dark hemisphere when facing lit Earth
  vec3 toEarth = normalize(-mCenter);
  float earthFace = max(dot(nWorld, toEarth), 0.0);
  float earthPhase = 0.5 + 0.5 * dot(normalize(mCenter), sunDir);
  float darkSide = smoothstep(0.28, -0.35, dot(nWorld, sunDir));
  col += albedo * vec3(0.18, 0.34, 0.62) * earthFace * (0.20 + 0.80 * earthPhase) * darkSide * 0.18;

  return col;
}

void renderEarthSystem(
  vec2 fragPx,
  vec2 res,
  float vmin,
  float pxVmin,
  bool isMobile,
  vec3 sunWorld,
  inout vec3 accRgb,
  inout float accA
) {
  vec2 anchorUV = isMobile
    ? vec2(0.86, 0.88) + vec2(0.003 * cos(uTime * 0.04), 0.002 * sin(uTime * 0.04))
    : vec2(0.115, 0.23) + vec2(0.008 * cos(uTime * 0.041 + 1.8), 0.005 * sin(uTime * 0.041 + 1.8));
  float earthR = isMobile ? 0.028 : 0.036;
  float moonR = 0.27;
  float orbitA = isMobile ? 2.15 : 2.38;

  vec2 pVmin = (fragPx - anchorUV * res) / vmin;
  float boundR = earthR * (orbitA + moonR + 0.25);
  if (dot(pVmin, pVmin) > boundR * boundR) return;

  vec2 pLocal = pVmin / earthR;
  float pxLocal = pxVmin / earthR;
  float earthDiamPx = 2.0 * earthR * vmin;
  float moonDiamPx = 2.0 * moonR * earthR * vmin;

  vec3 ro = vec3(pLocal, 12.0);
  vec3 rd = vec3(0.0, 0.0, -1.0);
  vec3 viewDir = vec3(0.0, 0.0, 1.0);

  // Earth orientation & calm spin
  mat3 invEarthTilt = rotX(-0.28) * rotZ(0.34);
  float earthSpin = 0.85 + uTime * 0.048;
  float cloudSpin = earthSpin + uTime * 0.014 + 0.65;

  // Tidally locked Moon on tilted Keplerian ellipse (period ~34s, passes through Earth's shadow!)
  float moonTheta = -0.35 + uTime * (TWO_PI / 34.0);
  mat3 orbitRot = rotZ(-0.419);
  vec3 mCenter = orbitRot * vec3(orbitA * cos(moonTheta), 0.20 * orbitA * sin(moonTheta), -orbitA * sin(moonTheta));
  mat3 invMoonRot = rotY(-moonTheta) * rotZ(0.419);

  // Ray-sphere tests for Earth body, Cloud shell (1.016), and Moon
  float earthCov = 0.0, tEarth = 1e9;
  vec3 earthN = vec3(0.0, 0.0, 1.0);
  hitSphereAA(ro, rd, vec3(0.0), 1.0, pxLocal, earthCov, tEarth, earthN);

  float cloudCov = 0.0, tCloud = 1e9;
  vec3 cloudN = vec3(0.0, 0.0, 1.0);
  hitSphereAA(ro, rd, vec3(0.0), 1.016, pxLocal, cloudCov, tCloud, cloudN);

  float moonCov = 0.0, tMoon = 1e9;
  vec3 moonN = vec3(0.0, 0.0, 1.0);
  hitSphereAA(ro, rd, mCenter, moonR, pxLocal, moonCov, tMoon, moonN);

  // Compose Earth + Cloud shell + Rayleigh atmosphere halo into earthRgb / earthA
  vec3 earthRgb = vec3(0.0);
  float earthA = 0.0;

  if (earthCov > 0.001) {
    vec3 surfCol = shadeEarthSurface(earthN, viewDir, sunWorld, invEarthTilt, earthSpin, cloudSpin, earthDiamPx);
    // On-disc Rayleigh blue rim + warm orange-gold terminator glow
    float nl = dot(earthN, sunWorld);
    float ndv = max(dot(earthN, viewDir), 0.0);
    float fres = pow(max(1.0 - ndv, 1e-5), 3.3);
    float termGlow = gauss(nl, 0.02, 0.19);
    float sunLimb = 0.12 + 0.88 * smoothstep(-0.34, 0.62, nl);
    vec3 atmoTint = mix(vec3(0.20, 0.54, 1.08), vec3(1.12, 0.56, 0.24), termGlow * 0.55);
    surfCol += atmoTint * fres * sunLimb * 0.78;
    overPremul(earthRgb, earthA, surfCol * earthCov, earthCov);
  }

  // Outer rotating cloud layer (r = 1.016) with gentle parallax & warm terminator scatter
  if (cloudCov > 0.001) {
    vec3 cTilt = normalize(invEarthTilt * cloudN);
    float dens = sampleCloudDensity(cTilt, cloudSpin, earthDiamPx);
    float cAlpha = dens * 0.86 * cloudCov;
    if (cAlpha > 0.002) {
      float nlC = dot(cloudN, sunWorld);
      float diffC = smoothstep(-0.08, 0.90, nlC);
      float termC = gauss(nlC, 0.02, 0.16);
      vec3 cTint = mix(vec3(1.05, 1.04, 1.02), vec3(1.18, 0.68, 0.36), termC * 0.52);
      vec3 cCol = cTint * (0.015 + 1.02 * diffC);
      // Slight Rayleigh blue tint on outer cloud limbs
      float cEdge = max(1.0 - max(dot(cloudN, viewDir), 0.0), 0.0);
      float cFres = cEdge * cEdge * cEdge;
      cCol += vec3(0.22, 0.52, 0.98) * cFres * (0.15 + 0.85 * diffC) * 0.34;
      // Composite cloud layer over Earth surface cleanly
      earthRgb = earthRgb * (1.0 - cAlpha) + cCol * cAlpha;
      earthA = earthA + cAlpha * (1.0 - earthA);
    }
  }

  // Outer atmospheric halo shell (r = 1.00 .. 1.14, softly glowing beyond the solid limb)
  float r2D = length(pLocal);
  if (r2D < 1.16) {
    float outDist = max(r2D - 1.0, 0.0);
    float halo = exp(-outDist * 26.0) * smoothstep(1.15, 1.0, r2D);
    vec2 limbDir = pLocal / max(r2D, 1e-5);
    float sunAlign = dot(limbDir, normalize(sunWorld.xy + vec2(1e-5)));
    float sunSide = 0.10 + 0.90 * smoothstep(-0.42, 0.68, sunAlign);
    float termHalo = gauss(sunAlign, -0.05, 0.35);
    vec3 haloTint = mix(vec3(0.22, 0.58, 1.15), vec3(1.05, 0.55, 0.24), termHalo * 0.32);
    // Low alpha outside limb so background stars softly peek through the upper exosphere
    float insideDisc = smoothstep(1.015, 0.99, r2D);
    float haloA = halo * sunSide * (1.0 - insideDisc) * 0.12;
    vec3 haloRgb = haloTint * halo * sunSide * 0.72 * (1.0 - insideDisc * 0.85);
    // Add thin outer glow behind solid Earth alpha (does not darken surface)
    float rem = max(1.0 - earthA, 0.0);
    earthRgb += rem * haloRgb;
    earthA += rem * haloA;
  }

  vec4 moonSample = vec4(0.0);
  if (moonCov > 0.001) {
    vec3 mWorld = ro + rd * tMoon;
    vec3 mCol = shadeMoon(moonN, mWorld, mCenter, viewDir, sunWorld, invMoonRot, moonDiamPx);
    moonSample = vec4(mCol * moonCov, moonCov);
  }

  // Strict ray depth sorting: Moon passes both behind and in front of Earth + atmosphere!
  vec3 sysRgb = vec3(0.0);
  float sysA = 0.0;
  float earthSortT = (earthCov > 0.001) ? tEarth : (r2D < 1.15 ? 12.0 : 1e9);
  if (tMoon < earthSortT) {
    if (moonSample.a > 0.001) overPremul(sysRgb, sysA, moonSample.rgb, moonSample.a);
    if (earthA > 0.001) overPremul(sysRgb, sysA, earthRgb, earthA);
  } else {
    if (earthA > 0.001) overPremul(sysRgb, sysA, earthRgb, earthA);
    if (moonSample.a > 0.001) overPremul(sysRgb, sysA, moonSample.rgb, moonSample.a);
  }

  overPremul(accRgb, accA, sysRgb, sysA);
}

// -----------------------------------------------------------------------------
// Main entry
// -----------------------------------------------------------------------------

void main() {
  if (uMode <= 0.005) discard;

  float modeFade = smoothstep(0.0, 1.0, uMode);
  vec2 res = max(uRes, vec2(1.0));
  vec2 uv = gl_FragCoord.xy / res;
  float vmin = min(res.x, res.y);
  float pxVmin = 1.0 / max(vmin, 1.0);
  bool isMobile = (res.x < 992.0 || res.y > res.x);

  // Guard against ever drawing over the black hole shadow disc
  float bhDist = length((uv - uHolePos) * (res / vmin));
  float bhShadowRad = uHoleScale * 0.5;
  float bhGuard = uHoleScale > 0.001 ? smoothstep(bhShadowRad * 1.05, bhShadowRad * 1.38, bhDist) : 1.0;
  if (bhGuard <= 0.001) discard;

  float sunLen = length(uSun);
  vec3 sunWorld = sunLen > 1e-4 ? (uSun / sunLen) : normalize(vec3(-0.72, 0.42, 0.55));

  vec3 accRgb = vec3(0.0);
  float accA = 0.0;

  renderGasGiant(gl_FragCoord.xy, res, vmin, pxVmin, isMobile, sunWorld, accRgb, accA);
  renderEarthSystem(gl_FragCoord.xy, res, vmin, pxVmin, isMobile, sunWorld, accRgb, accA);

  if (accA <= 0.0005 && dot(accRgb, accRgb) <= 1e-7) discard;

  float fade = modeFade * bhGuard;
  fragColor = vec4(max(accRgb, vec3(0.0)) * fade, clamp(accA, 0.0, 1.0) * fade);
}
`;
