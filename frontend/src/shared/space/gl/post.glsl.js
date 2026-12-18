// Fullscreen bloom (CoD: Advanced Warfare 13-tap downsample + 9-tap tent upsample)
// and final filmic composite pass (WebGL2 GLSL ES 3.00).

export const FULLSCREEN_VERT = /* glsl */ `#version 300 es
precision highp float;
out vec2 vUv;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const BLOOM_DOWN_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uThreshold;
uniform float uIsFirstPass;

float bd_luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float bd_karisWeight(vec3 c) {
  return 1.0 / (1.0 + bd_luma(c));
}

vec3 bd_sample(vec2 uv) {
  vec3 c = max(texture(uTex, clamp(uv, vec2(0.0), vec2(1.0))).rgb, vec3(0.0));
  return min(c, vec3(48.0));
}

vec3 bd_softThreshold(vec3 c, float threshold) {
  float br = max(c.r, max(c.g, c.b));
  float knee = max(threshold * 0.5, 1e-4);
  float soft = clamp(br - threshold + knee, 0.0, 2.0 * knee);
  soft = (soft * soft) / (4.0 * knee);
  float contrib = max(soft, br - threshold) / max(br, 1e-4);
  return c * max(contrib, 0.0);
}

void main() {
  vec2 t = uTexelSize;

  // Call of Duty: Advanced Warfare 13-tap downsample kernel
  vec3 a = bd_sample(vUv + vec2(-2.0,  2.0) * t);
  vec3 b = bd_sample(vUv + vec2( 0.0,  2.0) * t);
  vec3 c = bd_sample(vUv + vec2( 2.0,  2.0) * t);

  vec3 d = bd_sample(vUv + vec2(-2.0,  0.0) * t);
  vec3 e = bd_sample(vUv);
  vec3 f = bd_sample(vUv + vec2( 2.0,  0.0) * t);

  vec3 g = bd_sample(vUv + vec2(-2.0, -2.0) * t);
  vec3 h = bd_sample(vUv + vec2( 0.0, -2.0) * t);
  vec3 i = bd_sample(vUv + vec2( 2.0, -2.0) * t);

  vec3 j = bd_sample(vUv + vec2(-1.0,  1.0) * t);
  vec3 k = bd_sample(vUv + vec2( 1.0,  1.0) * t);
  vec3 l = bd_sample(vUv + vec2(-1.0, -1.0) * t);
  vec3 m = bd_sample(vUv + vec2( 1.0, -1.0) * t);

  vec3 result;
  if (uIsFirstPass > 0.5) {
    // 5 overlapping 2x2 groups with Karis luma weighting to suppress fireflies
    vec3 g0 = (a + b + d + e) * 0.25;
    vec3 g1 = (b + c + e + f) * 0.25;
    vec3 g2 = (d + e + g + h) * 0.25;
    vec3 g3 = (e + f + h + i) * 0.25;
    vec3 g4 = (j + k + l + m) * 0.25;

    float w0 = 0.125 * bd_karisWeight(g0);
    float w1 = 0.125 * bd_karisWeight(g1);
    float w2 = 0.125 * bd_karisWeight(g2);
    float w3 = 0.125 * bd_karisWeight(g3);
    float w4 = 0.500 * bd_karisWeight(g4);

    float wSum = max(w0 + w1 + w2 + w3 + w4, 1e-5);
    result = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / wSum;
    result = bd_softThreshold(result, uThreshold);
  } else {
    result = e * 0.125;
    result += (a + c + g + i) * 0.03125;
    result += (b + d + f + h) * 0.0625;
    result += (j + k + l + m) * 0.125;
  }

  fragColor = vec4(max(result, vec3(0.0)), 1.0);
}
`;

export const BLOOM_UP_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uRadius;

void main() {
  vec2 d = uTexelSize * max(uRadius, 0.5);

  // 9-tap tent filter (weights 1,2,1 / 2,4,2 / 1,2,1 normalized by 16)
  vec3 c = texture(uTex, vUv + vec2(-d.x,  d.y)).rgb * 1.0;
  c +=     texture(uTex, vUv + vec2( 0.0,  d.y)).rgb * 2.0;
  c +=     texture(uTex, vUv + vec2( d.x,  d.y)).rgb * 1.0;

  c +=     texture(uTex, vUv + vec2(-d.x,  0.0)).rgb * 2.0;
  c +=     texture(uTex, vUv).rgb * 4.0;
  c +=     texture(uTex, vUv + vec2( d.x,  0.0)).rgb * 2.0;

  c +=     texture(uTex, vUv + vec2(-d.x, -d.y)).rgb * 1.0;
  c +=     texture(uTex, vUv + vec2( 0.0, -d.y)).rgb * 2.0;
  c +=     texture(uTex, vUv + vec2( d.x, -d.y)).rgb * 1.0;

  fragColor = vec4(max(c * (1.0 / 16.0), vec3(0.0)), 1.0);
}
`;

export const COMPOSITE_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSceneTex;
uniform sampler2D uBloomTex;
uniform float uBloomStrength;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uHolePos;
uniform float uHoleScale;
uniform float uHoleIntensity;
uniform vec4 uRipple; // xy: center UV, z: progress 0..1, w: strength
uniform float uWarp;  // 0..1 sign-in warp streak
uniform float uScrim; // 0..1 dark readability scrim
uniform float uMode;  // 0..1 scene mode blend

float cp_hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 cp_aces(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 cp_linearToSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Subtle gravitational-wave ripple ring warp
  if (uRipple.w > 0.001) {
    vec2 diffR = uv - uRipple.xy;
    diffR.x *= aspect;
    float dR = length(diffR);
    float ringR = uRipple.z * 1.15;
    float band = (dR - ringR) / 0.065;
    float env = exp(-band * band) * (1.0 - clamp(uRipple.z, 0.0, 1.0));
    float wave = sin((dR - ringR) * 58.0) * env * uRipple.w * 0.012;
    vec2 dirR = diffR / max(dR, 1e-4);
    dirR.x /= aspect;
    uv += dirR * wave;
  }

  vec2 safeUv = clamp(uv, vec2(0.0), vec2(1.0));

  // Distance from black hole in aspect-corrected screen space
  vec2 toHole = safeUv - uHolePos;
  vec2 toHoleAsp = vec2(toHole.x * aspect, toHole.y);
  float distHole = length(toHoleAsp);
  float shadowR = max(0.058 * max(uHoleScale, 0.01), 0.002);

  // Radial chromatic aberration restricted to 1.0x..3.5x shadow radius
  float caBand = smoothstep(0.95 * shadowR, 1.35 * shadowR, distHole)
    * (1.0 - smoothstep(2.45 * shadowR, 3.5 * shadowR, distHole))
    * clamp(uHoleIntensity, 0.0, 1.5);
  vec2 caDir = toHoleAsp / max(distHole, 1e-4);
  caDir.x /= aspect;
  vec2 caOff = caDir * caBand * 0.0026;

  vec4 sceneSample = texture(uSceneTex, safeUv);
  float shadowMask = clamp(sceneSample.a, 0.0, 1.0);
  vec3 sceneCol = sceneSample.rgb;

  if (caBand > 0.001) {
    float r = texture(uSceneTex, clamp(safeUv + caOff, vec2(0.0), vec2(1.0))).r;
    float b = texture(uSceneTex, clamp(safeUv - caOff, vec2(0.0), vec2(1.0))).b;
    sceneCol.r = r;
    sceneCol.b = b;
  }

  vec3 bloomCol = max(texture(uBloomTex, safeUv).rgb, vec3(0.0));

  // Cheap 6-tap radial zoom streak toward screen center during sign-in warp
  if (uWarp > 0.001) {
    vec2 center = vec2(0.5);
    vec2 ray = safeUv - center;
    vec3 streak = vec3(0.0);
    float wSum = 0.0;
    for (int i = 1; i <= 6; i++) {
      float f = float(i) / 6.0;
      float w = 1.0 - f * 0.65;
      vec2 suv = clamp(safeUv - ray * (f * uWarp * 0.14), vec2(0.0), vec2(1.0));
      streak += texture(uSceneTex, suv).rgb * w;
      wSum += w;
    }
    streak /= max(wSum, 1e-4);
    sceneCol = mix(sceneCol, streak, clamp(uWarp * 0.62, 0.0, 0.72));
    bloomCol *= 1.0 + 0.45 * uWarp;
  }

  vec3 col = max(sceneCol, vec3(0.0)) + bloomCol * max(uBloomStrength, 0.0);

  // Pure black always wins inside the black hole shadow mask
  col *= 1.0 - shadowMask;

  // ACES Narkowicz filmic tonemapping
  float modeExposure = mix(1.0, 0.94, clamp(uMode, 0.0, 1.0));
  col = cp_aces(col * modeExposure);

  // Mild vignette that preserves the bright hero center
  vec2 vigUv = (vUv - 0.5) * vec2(aspect * 0.78, 1.0);
  float vig = 1.0 - smoothstep(0.45, 1.18, length(vigUv)) * 0.34;
  col *= vig;

  // Linear to sRGB conversion
  vec3 srgb = cp_linearToSrgb(col);

  // Dark readability scrim (#080C18) for crisp UI text contrast
  const vec3 scrimCol = vec3(0.031, 0.047, 0.094);
  float scrimAmt = clamp(uScrim * 0.85, 0.0, 0.90);
  srgb = mix(srgb, scrimCol, scrimAmt);

  // Very subtle animated film grain (keeps shadow strictly abyssal black)
  float grainSeed = cp_hash12(gl_FragCoord.xy + fract(uTime * 17.31) * 512.0);
  float grain = (grainSeed - 0.5) * (1.0 / 255.0) * 2.2;
  srgb += grain * (1.0 - shadowMask);

  // Final shadow guard when scrim is zero
  srgb *= 1.0 - shadowMask * (1.0 - scrimAmt);

  fragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;
