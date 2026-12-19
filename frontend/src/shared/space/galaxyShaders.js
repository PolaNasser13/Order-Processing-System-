export const PLANE_VERT = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const PLANE_FRAG = `
uniform sampler2D uMap;
uniform float uGain;
uniform float uTime;
varying vec2 vUv;

void main() {
  vec2 d = vUv - 0.5;
  float r = length(d) * 2.0;
  float ang = 0.028 * sin(uTime * mix(0.32, 0.12, clamp(r, 0.0, 1.0)));
  float c = cos(ang);
  float s = sin(ang);
  // Inverse-rotate UVs so texture rotates +ang to stay locked with the stars
  vec2 rotUv = vec2(d.x * c + d.y * s, -d.x * s + d.y * c) + 0.5;

  vec3 col = texture2D(uMap, rotUv).rgb * uGain;
  float edge = smoothstep(0.98, 0.82, r);
  gl_FragColor = vec4(col * edge, 1.0);
}
`

export const STAR_VERT = `
attribute float aSize;
attribute float aAlpha;
attribute float aPhase;
attribute float aTwinkle;
attribute float aRadius;

uniform float uTime;
uniform float uPixelRatio;
uniform float uBrightness;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vColor = color;

  float rNorm = clamp(aRadius, 0.0, 1.0);
  // Bounded oscillation matching the plane shader (arms never wind up)
  float wobble = 0.028 * sin(uTime * mix(0.32, 0.12, rNorm));
  float c = cos(wobble);
  float s = sin(wobble);
  vec3 pos = vec3(
    position.x * c - position.y * s,
    position.x * s + position.y * c,
    position.z
  );

  float tw = 1.0;
  if (aTwinkle > 0.0) {
    tw = 0.52 + 0.48 * sin(uTime * aTwinkle + aPhase);
  }
  float edge = smoothstep(0.98, 0.82, rNorm);
  vAlpha = aAlpha * tw * edge * uBrightness;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = aSize * uPixelRatio;
  gl_Position = projectionMatrix * mv;
}
`

export const STAR_FRAG = `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d2 = dot(p, p);
  if (d2 > 0.25) discard;
  float core = exp(-d2 * 18.0);
  float halo = exp(-d2 * 6.5) * 0.35;
  float mask = (core + halo) * smoothstep(0.25, 0.12, d2);
  gl_FragColor = vec4(vColor * mask * vAlpha, 1.0);
}
`
