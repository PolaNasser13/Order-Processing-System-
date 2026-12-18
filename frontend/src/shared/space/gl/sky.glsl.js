// Procedural Milky Way + HDR equirectangular sky sampler (WebGL2 GLSL ES 3.00).
// Concatenated into BLACKHOLE_FRAG — no #version directive.
// All internal constants and helpers are prefixed with sb_ / SB_.

export const SKY_GLSL = /* glsl */ `
uniform sampler2D uSkyTex;
uniform sampler2D uSkyLowTex;
uniform float uSkyBlend;
uniform float uHasSkyTex;
uniform mat3 uSkyRot;
uniform float uTime;
uniform float uWarp;

const float SB_PI = 3.14159265359;
const float SB_TAU = 6.28318530718;

float sb_hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

vec3 sb_hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float sb_noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = sb_hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = sb_hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = sb_hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = sb_hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = sb_hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = sb_hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = sb_hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = sb_hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);

  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);

  return mix(nxy0, nxy1, f.z);
}

float sb_fbm3(vec3 p) {
  float sum = 0.0;
  float amp = 0.52;
  mat3 rot = mat3(
     0.80,  0.60,  0.00,
    -0.60,  0.80,  0.00,
     0.00,  0.00,  1.00
  );
  for (int i = 0; i < 5; i++) {
    sum += amp * sb_noise3(p);
    p = rot * p * 2.07 + vec3(13.7, 7.3, 19.1);
    amp *= 0.5;
  }
  return sum;
}

float sb_ridgedFbm3(vec3 p) {
  float sum = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(sb_noise3(p) * 2.0 - 1.0);
    sum += amp * n * n;
    p = p * 2.13 + vec3(5.2, 11.4, 3.7);
    amp *= 0.48;
  }
  return sum;
}

// B-V style blackbody star tint: O/B blue-white -> A/F white -> G/K warm -> M amber
vec3 sb_starColor(float t) {
  vec3 ob = vec3(0.58, 0.76, 1.00);
  vec3 af = vec3(0.95, 0.97, 1.00);
  vec3 gk = vec3(1.00, 0.87, 0.68);
  vec3 m  = vec3(1.00, 0.60, 0.36);
  if (t < 0.35) {
    return mix(ob, af, t / 0.35);
  }
  if (t < 0.72) {
    return mix(af, gk, (t - 0.35) / 0.37);
  }
  return mix(gk, m, (t - 0.72) / 0.28);
}

// Seam-free, pinch-free cube-projected star cell coordinates.
vec3 sb_cubeCoords(vec3 d) {
  vec3 ad = abs(d);
  if (ad.x >= ad.y && ad.x >= ad.z) {
    return vec3(d.x > 0.0 ? 0.0 : 1.0, d.y / ad.x, d.z / ad.x);
  }
  if (ad.y >= ad.x && ad.y >= ad.z) {
    return vec3(d.y > 0.0 ? 2.0 : 3.0, d.x / ad.y, d.z / ad.y);
  }
  return vec3(d.z > 0.0 ? 4.0 : 5.0, d.x / ad.z, d.y / ad.z);
}

// Single hashed star layer on cube projection with power-law magnitudes,
// scintillation, and optional 4-point diffraction spikes on hero stars.
vec3 sb_starLayer(
  vec3 d,
  float scale,
  float density,
  float brightness,
  float spikeAmount,
  float footPrint,
  float layerSeed,
  float galMask
) {
  vec3 cc = sb_cubeCoords(d);
  float face = cc.x;
  vec2 g = cc.yz * scale;
  vec2 cell = floor(g);
  vec2 local = fract(g);

  vec3 rnd = sb_hash33(vec3(cell, face * 17.3 + layerSeed));
  vec3 rnd2 = sb_hash33(vec3(cell + 41.7, face * 29.1 + layerSeed * 1.7));

  float localDensity = clamp(density * (0.45 + 1.15 * galMask), 0.0, 0.96);
  if (rnd.z > localDensity) {
    return vec3(0.0);
  }

  vec2 center = 0.16 + 0.68 * rnd.xy;
  vec2 delta = local - center;
  float dist = length(delta);

  // Power-law luminosity distribution: many faint stars, rare bright gems
  float mag = pow(rnd2.x, 4.6);
  float sizeBase = mix(0.030, 0.115, mag);
  float aaSize = max(sizeBase, footPrint * scale * 0.65);

  float core = exp(-dot(delta, delta) / max(aaSize * aaSize * 0.34, 1e-6));
  float halo = exp(-dist / max(aaSize * 1.85, 1e-5)) * 0.28 * mag;

  float spikes = 0.0;
  if (spikeAmount > 0.001 && mag > 0.26) {
    float sx = exp(-abs(delta.x) * 42.0) * exp(-abs(delta.y) * 5.2);
    float sy = exp(-abs(delta.y) * 42.0) * exp(-abs(delta.x) * 5.2);
    spikes = (sx + sy) * spikeAmount * smoothstep(0.26, 0.92, mag);
  }

  // Gentle scintillation, intensified slightly during sign-in warp
  float twinkleRate = 1.1 + 3.2 * rnd2.z;
  float twinklePhase = rnd2.y * SB_TAU * 3.0;
  float twinkleAmp = mix(0.06, 0.22, smoothstep(0.15, 0.85, mag)) + 0.18 * uWarp;
  float twinkle = 1.0 + twinkleAmp * sin(uTime * twinkleRate + twinklePhase);

  // Energy-conserving attenuation when angular footprint softens subpixel stars
  float energyKeep = clamp(sizeBase / max(aaSize, 1e-5), 0.35, 1.0);
  float intensity = (core * (0.28 + 3.6 * mag) + halo * 1.8 + spikes * 1.35)
    * brightness * twinkle * mix(1.0, energyKeep, 0.55);

  return sb_starColor(rnd2.z) * intensity;
}

vec3 sb_proceduralMilkyWay(vec3 d, float footPrint) {
  // Subtle organic warp of the galactic plane
  float planeWarp = (sb_fbm3(d * 2.4 + vec3(1.7, 0.3, -2.1)) - 0.5) * 0.16;
  float lat = d.y + planeWarp;
  float absLat = abs(lat);

  // Galactic center direction near (1, 0, 0)
  float centerAlign = max(d.x, 0.0);
  float bulgeShape = pow(centerAlign, 3.2) * exp(-lat * lat * 15.0);
  float broadBulge = pow(centerAlign, 1.6) * exp(-lat * lat * 6.5);

  // Galactic plane band masks
  float narrowBand = exp(-absLat * 9.5);
  float wideBand = exp(-absLat * 3.8);

  // Multi-octave cloud structures and spiral arms
  vec3 cloudP = vec3(d.x * 2.6, d.y * 5.8, d.z * 2.6);
  float nMacro = sb_fbm3(cloudP + vec3(4.2, -1.3, 2.7));
  float nDetail = sb_fbm3(cloudP * 2.7 + vec3(-3.1, 2.4, 5.9));
  float armWave = 0.5 + 0.5 * sin(atan(d.z, d.x) * 2.0 + d.y * 5.0 + nMacro * 3.4);

  // Dark dust rifts / Great Rift lanes carving high contrast through the band
  float riftNoise = sb_ridgedFbm3(vec3(d.x * 3.4, (d.y + 0.03) * 9.0, d.z * 3.4) + vec3(2.1, 0.0, -4.4));
  float riftBand = exp(-pow((lat + (nMacro - 0.5) * 0.08) * 18.0, 2.0));
  float riftMask = smoothstep(0.32, 0.78, riftNoise) * riftBand;
  float dustExtinction = mix(1.0, 0.14, riftMask * (0.45 + 0.55 * smoothstep(-0.3, 0.8, d.x)));

  // Deep observatory-grade background space
  vec3 col = vec3(0.0018, 0.0028, 0.0064);

  // Cool blue-white spiral arms and outer Milky Way glow
  vec3 coolArmCol = vec3(0.055, 0.086, 0.165);
  vec3 paleCloudCol = vec3(0.145, 0.185, 0.285);
  float armDensity = wideBand * (0.35 + 0.65 * armWave) * (0.45 + 0.9 * nMacro);
  float fineCloud = narrowBand * smoothstep(0.28, 0.88, nDetail);
  col += coolArmCol * armDensity * 0.85;
  col += paleCloudCol * fineCloud * 0.58;

  // Golden-warm galactic core bulge
  vec3 coreWarm = vec3(0.62, 0.42, 0.24);
  vec3 coreHot = vec3(0.95, 0.78, 0.52);
  col += coreWarm * broadBulge * (0.42 + 0.58 * nMacro) * 0.68;
  col += coreHot * bulgeShape * (0.55 + 0.45 * nDetail) * 0.52;

  // Apply dramatic dark dust lanes across the luminous band
  col *= mix(1.0, dustExtinction, clamp(narrowBand * 1.15, 0.0, 1.0));

  // Subtle emission and reflection nebulae tucked sparingly along the band
  float nebMask = narrowBand * smoothstep(0.58, 0.92, sb_fbm3(d * 5.2 + vec3(-7.4, 3.1, 1.9)));
  float nebType = sb_noise3(d * 3.8 + vec3(9.1, -4.2, 6.3));
  vec3 nebCol = mix(vec3(0.20, 0.08, 0.14), vec3(0.06, 0.16, 0.24), nebType);
  col += nebCol * nebMask * (0.35 + 0.65 * dustExtinction) * 0.65;

  // Faint Magellanic-like satellite smudge off the galactic plane
  float lmcDist = length(d - normalize(vec3(-0.36, -0.58, 0.73)));
  float lmc = exp(-lmcDist * lmcDist * 38.0) * (0.45 + 0.55 * nDetail);
  col += vec3(0.09, 0.11, 0.18) * lmc * 0.55;

  // Multi-layer hashed stars (concentrated softly toward the Milky Way band)
  float galMask = clamp(wideBand * 0.95 + broadBulge * 0.85, 0.0, 1.0);
  col += sb_starLayer(d, 96.0, 0.42, 0.28, 0.0,  footPrint, 1.3, galMask);
  col += sb_starLayer(d, 48.0, 0.34, 0.58, 0.0,  footPrint, 7.9, galMask);
  col += sb_starLayer(d, 22.0, 0.24, 1.15, 0.35, footPrint, 19.4, galMask * 0.8);
  col += sb_starLayer(d,  9.5, 0.18, 1.85, 0.85, footPrint, 37.1, galMask * 0.5);

  return max(col, 0.0);
}

vec3 sb_sparkleLayer(vec3 d, float footPrint, float galMask) {
  vec3 sp = vec3(0.0);
  sp += sb_starLayer(d, 38.0, 0.14, 0.26, 0.0,  footPrint, 53.7, galMask * 0.6);
  sp += sb_starLayer(d, 13.0, 0.11, 0.55, 0.48, footPrint, 71.2, galMask * 0.4);
  return sp;
}

vec3 sb_sampleSky(vec3 dirWorld, vec3 dxWorld, vec3 dyWorld) {
  float invLen = inversesqrt(max(dot(dirWorld, dirWorld), 1e-12));
  vec3 d = normalize(uSkyRot * (dirWorld * invLen));

  // Rotate tangent screen differentials into galactic coordinates
  vec3 rx = (uSkyRot * dxWorld) * invLen;
  vec3 ry = (uSkyRot * dyWorld) * invLen;
  rx -= d * dot(d, rx);
  ry -= d * dot(d, ry);
  float footPrint = max(length(rx), length(ry));

  float galBand = exp(-abs(d.y) * 4.5);

  vec3 col;
  if (uHasSkyTex < 0.5) {
    col = sb_proceduralMilkyWay(d, footPrint);
  } else {
    float u = atan(d.z, d.x) / SB_TAU + 0.5;
    float v = asin(clamp(d.y, -1.0, 1.0)) / SB_PI + 0.5;

    // Continuous analytical derivatives of atan(z, x) and asin(y)
    // Avoids the -PI/+PI discontinuity seam and delivers true lensing stretch LOD.
    float xz2 = max(d.x * d.x + d.z * d.z, 1e-4);
    float cosLat = sqrt(max(1.0 - d.y * d.y, 1e-4));
    vec2 dUdx = vec2(
      (d.x * rx.z - d.z * rx.x) / (xz2 * SB_TAU),
      rx.y / (SB_PI * cosLat)
    );
    vec2 dUdy = vec2(
      (d.x * ry.z - d.z * ry.x) / (xz2 * SB_TAU),
      ry.y / (SB_PI * cosLat)
    );
    dUdx = clamp(dUdx, vec2(-0.25), vec2(0.25));
    dUdy = clamp(dUdy, vec2(-0.25), vec2(0.25));

    vec2 uv = vec2(u, v);
    vec3 lowTex = textureGrad(uSkyLowTex, uv, dUdx, dUdy).rgb;
    vec3 highTex = textureGrad(uSkyTex, uv, dUdx, dUdy).rgb;
    vec3 tex = mix(lowTex, highTex, clamp(uSkyBlend, 0.0, 1.0));

    // Convert sRGB texture into linear space and synthesize HDR star bloom
    col = pow(max(tex, 0.0), vec3(2.2));
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col *= 1.0 + 6.0 * smoothstep(0.65, 1.0, luma);

    // Subtle procedural sparkle layer for depth, scintillation, and bright star twinkle
    col += sb_sparkleLayer(d, footPrint, galBand) * (0.45 + 0.35 * uWarp);

    // Deepen blacks slightly so the observatory scene stays rich and high-contrast
    col = max(col * 0.90, vec3(0.0010, 0.0016, 0.0038));
  }

  // Slight star-field boost during sign-in warp
  col *= 1.0 + 0.25 * uWarp;
  return col;
}
`;
