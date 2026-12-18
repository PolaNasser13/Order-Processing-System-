// Instanced HDR particle shader (debris/TDE, shooting stars, supernova spikes,
// soft glow halos) with an analytic black-hole shadow mask.

export const PARTICLE_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aPosSize;
layout(location = 1) in vec4 aDirAlpha;
layout(location = 2) in vec4 aColorTemp;

uniform vec2 uRes;
uniform vec2 uHolePos;
uniform float uHoleScale;
uniform float uMode;
uniform float uTime;

out vec2 vLocal;
out vec2 vFragUv;
out vec4 vAlphaKind;
out vec4 vColorTemp;

void main() {
  vec2 corner = vec2(
    (gl_VertexID & 1) == 0 ? -1.0 : 1.0,
    (gl_VertexID & 2) == 0 ? -1.0 : 1.0
  );
  vec2 rawDir = aDirAlpha.xy;
  float dirLen = length(rawDir);
  vec2 dir = dirLen > 1e-4 ? rawDir / dirLen : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  vec2 safeRes = max(uRes, vec2(1.0));
  vec2 centerPx = aPosSize.xy * safeRes;
  vec2 offsetPx = dir * (corner.x * aPosSize.z * 0.5) + perp * (corner.y * aPosSize.w * 0.5);
  vec2 fragUv = (centerPx + offsetPx) / safeRes;

  vLocal = corner;
  vFragUv = fragUv;
  vAlphaKind = aDirAlpha;
  vColorTemp = aColorTemp;
  gl_Position = vec4(fragUv * 2.0 - 1.0, 0.0, 1.0);
}
`

export const PARTICLE_FRAG = `#version 300 es
precision highp float;

in vec2 vLocal;
in vec2 vFragUv;
in vec4 vAlphaKind;
in vec4 vColorTemp;

uniform vec2 uRes;
uniform vec2 uHolePos;
uniform float uHoleScale;
uniform float uMode;
uniform float uTime;

out vec4 fragColor;

void main() {
  float alpha = vAlphaKind.z;
  float kind = vAlphaKind.w;
  if (alpha <= 0.002) discard;

  vec2 safeRes = max(uRes, vec2(1.0));
  float vmin = max(min(safeRes.x, safeRes.y), 1.0);
  float rP = length((vFragUv - uHolePos) * (safeRes / vmin) * 2.0);
  float shadowMask = smoothstep(uHoleScale * 0.96, uHoleScale * 1.05, rP);
  float modeGain = mix(0.35, 1.0, clamp(uMode, 0.0, 1.0));

  float intensity = 0.0;
  vec3 tint = vColorTemp.rgb;

  if (kind < 0.5) {
    // Stretched spaghettified incandescent core + soft trailing halo
    vec2 q = vLocal;
    float headT = clamp((q.x + 1.0) * 0.5, 0.0, 1.0);
    float widthScale = mix(0.38, 1.0, headT);
    float coreDist2 = q.x * q.x * 2.6 + (q.y * q.y) / max(widthScale * widthScale, 0.08) * 7.2;
    float core = exp(-coreDist2 * 1.65);
    float tail = exp(-(q.x - 0.12) * (q.x - 0.12) * 1.7 - q.y * q.y * 3.8) * 0.45;
    intensity = core + tail;
    tint = mix(tint, vec3(1.12, 1.06, 0.96), clamp(core * 0.6, 0.0, 0.72));
  } else if (kind < 1.5) {
    // Tapered shooting-star / comet dust streak with crisp bright head
    float x = vLocal.x;
    float y = vLocal.y;
    float trail = smoothstep(-1.0, 0.72, x) * smoothstep(1.0, 0.62, x);
    float sigmaY = mix(0.16, 0.42, trail);
    float beam = exp(-(y * y) / max(sigmaY * sigmaY, 0.02)) * trail;
    float head = exp(-((x - 0.66) * (x - 0.66) * 28.0 + y * y * 22.0));
    intensity = beam * 0.75 + head * 1.45;
    tint = mix(tint, vec3(1.18, 1.22, 1.32), clamp(head, 0.0, 0.8));
  } else if (kind < 2.5) {
    // Distant supernova core + delicate 4-point diffraction spikes
    vec2 q = vLocal;
    float r2 = dot(q, q);
    float pulse = 0.94 + 0.06 * sin(uTime * 7.5);
    float core = exp(-r2 * 42.0) * 1.85;
    float innerHalo = exp(-r2 * 8.5) * 0.45;
    float sx = exp(-abs(q.y) * 28.0) * exp(-abs(q.x) * 2.4);
    float sy = exp(-abs(q.x) * 28.0) * exp(-abs(q.y) * 2.4);
    float edgeFade = smoothstep(1.0, 0.65, sqrt(r2));
    intensity = (core + innerHalo + (sx + sy) * 0.85) * edgeFade * pulse;
    tint = mix(tint, vec3(1.4, 1.38, 1.32), clamp(core * 0.55, 0.0, 0.85));
  } else {
    // Wide soft additive glow halo
    float r2 = dot(vLocal, vLocal);
    float edgeFade = smoothstep(1.0, 0.48, sqrt(r2));
    intensity = exp(-r2 * 4.8) * edgeFade;
  }

  float energy = intensity * alpha * max(vColorTemp.w, 0.0) * shadowMask * modeGain;
  if (energy <= 0.001) discard;
  fragColor = vec4(tint * energy, 0.0);
}
`
