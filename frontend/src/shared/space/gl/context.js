// Minimal WebGL2 context, program, FBO, texture, and disposal helpers.

const getAniso = (gl) =>
  gl.getExtension('EXT_texture_filter_anisotropic') ||
  gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
  gl.getExtension('MOZ_EXT_texture_filter_anisotropic')

export function createGLContext(canvas, onLost, onRestored) {
  const gl = canvas.getContext('webgl2', {
    powerPreference: 'high-performance', antialias: false, alpha: false,
    depth: false, stencil: false, preserveDrawingBuffer: false,
  })
  if (!gl) return null
  const colorBufferFloat = gl.getExtension('EXT_color_buffer_float')
  const floatLinear = gl.getExtension('OES_texture_float_linear')
  const aniso = getAniso(gl)
  const ext = {
    colorBufferFloat, floatLinear,
    canFloatFBO: Boolean(colorBufferFloat && floatLinear),
    aniso, maxAniso: aniso ? gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1,
  }
  const handleLost = (e) => { e.preventDefault(); onLost?.(e) }
  const handleRestored = (e) => { onRestored?.(e) }
  canvas.addEventListener('webglcontextlost', handleLost, false)
  canvas.addEventListener('webglcontextrestored', handleRestored, false)
  return {
    gl, ext, canFloatFBO: ext.canFloatFBO,
    detachListeners() {
      canvas.removeEventListener('webglcontextlost', handleLost, false)
      canvas.removeEventListener('webglcontextrestored', handleRestored, false)
    },
  }
}

function compileShader(gl, type, source, label) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn(`[Space] ${label} shader compile failed:\n${gl.getShaderInfoLog(shader) || 'Unknown error'}`)
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function createProgram(gl, vertSrc, fragSrc, uniformNames = [], label = 'program') {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc, `${label}:vert`)
  if (!vs) return null
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc, `${label}:frag`)
  if (!fs) { gl.deleteShader(vs); return null }
  const program = gl.createProgram()
  if (!program) { gl.deleteShader(vs); gl.deleteShader(fs); return null }
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(`[Space] ${label} link failed:\n${gl.getProgramInfoLog(program) || 'Unknown error'}`)
    gl.deleteProgram(program)
    return null
  }
  const uniforms = {}
  for (const name of uniformNames) uniforms[name] = gl.getUniformLocation(program, name)
  return { program, uniforms }
}

function allocateFBO(gl, width, height, asFloat) {
  const tex = gl.createTexture(), fbo = gl.createFramebuffer()
  if (!tex || !fbo) { if (tex) gl.deleteTexture(tex); if (fbo) gl.deleteFramebuffer(fbo); return null }
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, asFloat ? gl.RGBA16F : gl.RGBA8, width, height, 0, gl.RGBA, asFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.bindTexture(gl.TEXTURE_2D, null)
  if (!complete) { gl.deleteFramebuffer(fbo); gl.deleteTexture(tex); return null }
  return { fbo, tex, width, height, isFloat: asFloat }
}

export function createFBO(gl, width, height, useFloat = true) {
  const w = Math.max(1, Math.floor(width)), h = Math.max(1, Math.floor(height))
  const canFloat = Boolean(useFloat) && Boolean(gl.getExtension('EXT_color_buffer_float')) && Boolean(gl.getExtension('OES_texture_float_linear'))
  return (canFloat && allocateFBO(gl, w, h, true)) || allocateFBO(gl, w, h, false)
}

export function resizeFBO(gl, target, width, height, useFloat = true) {
  const w = Math.max(1, Math.floor(width)), h = Math.max(1, Math.floor(height))
  if (target && target.width === w && target.height === h) return target
  if (target) { if (target.fbo) gl.deleteFramebuffer(target.fbo); if (target.tex) gl.deleteTexture(target.tex) }
  return createFBO(gl, w, h, useFloat)
}

export function loadTexture(gl, url, opts = {}) {
  const { wrapS = gl.REPEAT, wrapT = gl.CLAMP_TO_EDGE, mipmap = true, aniso = true, flipY = true } = opts
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => {
      if (gl.isContextLost() || !img.naturalWidth || !img.naturalHeight) return resolve(null)
      const tex = gl.createTexture()
      if (!tex) return resolve(null)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY ? 1 : 0)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      if (mipmap) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      if (aniso) {
        const ext = getAniso(gl)
        if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      }
      gl.bindTexture(gl.TEXTURE_2D, null)
      resolve({ tex, width: img.naturalWidth, height: img.naturalHeight })
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}

export function createFallbackTexture(gl) {
  const tex = gl.createTexture()
  if (!tex) return null
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 6, 12, 255]))
  gl.bindTexture(gl.TEXTURE_2D, null)
  return tex
}

const vals = (g) => (!g ? [] : Array.isArray(g) ? g : Object.values(g))

export function disposeResources(gl, bag) {
  if (!gl || !bag || gl.isContextLost()) return
  for (const p of vals(bag.programs)) if (p?.program || p) gl.deleteProgram(p?.program || p)
  for (const t of vals(bag.fbos)) { if (t?.fbo) gl.deleteFramebuffer(t.fbo); if (t?.tex) gl.deleteTexture(t.tex) }
  for (const t of vals(bag.textures)) if (t?.tex || t) gl.deleteTexture(t?.tex || t)
  for (const v of vals(bag.vaos)) if (v) gl.deleteVertexArray(v)
  for (const b of vals(bag.buffers)) if (b) gl.deleteBuffer(b)
}
