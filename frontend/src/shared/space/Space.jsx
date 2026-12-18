import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getMotion } from '../motion'
import { Equations } from './Equations.jsx'
import { BLACKHOLE_FRAG } from './gl/blackhole.glsl.js'
import {
  createFBO, createFallbackTexture, createGLContext, createProgram, disposeResources, loadTexture,
} from './gl/context.js'
import { PARTICLE_FRAG, PARTICLE_VERT } from './gl/particles.glsl.js'
import { PLANETS_FRAG } from './gl/planets.glsl.js'
import { BLOOM_DOWN_FRAG, BLOOM_UP_FRAG, COMPOSITE_FRAG, FULLSCREEN_VERT } from './gl/post.glsl.js'
import {
  DISK_ROLL, HERO_CAM_AZ, HERO_CAM_INC, SUN_DIR,
  buildSkyRotationMatrix, computeCameraBasis, getLayoutForViewport,
} from './sim/constants.js'
import { buildParticleInstances, createEventScheduler, maxInstances, updateEvents } from './sim/events.js'
import { computeObjectTelemetry, computeSgrAStats } from './sim/telemetry.js'
import './Space.css'

const PLANET_TEX = [
  ['jupiter', '/space/jupiter.webp', 'uJupiterTex', 'uHasJupiterTex'],
  ['saturnRing', '/space/saturn-ring.webp', 'uSaturnRingTex', 'uHasSaturnRingTex'],
  ['earthDay', '/space/earth-day.webp', 'uEarthDayTex', 'uHasEarthDayTex'],
  ['earthNight', '/space/earth-night.webp', 'uEarthNightTex', 'uHasEarthNightTex'],
  ['earthClouds', '/space/earth-clouds.webp', 'uEarthCloudsTex', 'uHasEarthCloudsTex'],
  ['earthSpec', '/space/earth-spec.webp', 'uEarthSpecTex', 'uHasEarthSpecTex'],
  ['moon', '/space/moon.webp', 'uMoonTex', 'uHasMoonTex'],
]
const BH_U = ['uTime', 'uMode', 'uHolePos', 'uHoleScale', 'uHoleIntensity', 'uCamera', 'uSkyRot', 'uRes', 'uQuality', 'uWarp', 'uFlare', 'uHotSpot', 'uDiskRoll', 'uSkyTex', 'uSkyLowTex', 'uSkyBlend', 'uHasSkyTex']
const PL_U = ['uTime', 'uMode', 'uRes', 'uSun', 'uHolePos', 'uHoleScale', 'uQuality', ...PLANET_TEX.flatMap((t) => [t[2], t[3]])]
const PT_U = ['uRes', 'uHolePos', 'uHoleScale', 'uMode', 'uTime']
const CP_U = ['uSceneTex', 'uBloomTex', 'uBloomStrength', 'uTime', 'uRes', 'uHolePos', 'uHoleScale', 'uHoleIntensity', 'uRipple', 'uWarp', 'uScrim', 'uMode']
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const mix = (a, b, t) => a + (b - a) * t
const cloneL = (l) => ({ holePos: [...l.holePos], holeScale: l.holeScale, holeIntensity: l.holeIntensity, mode: l.mode, scrim: l.scrim })

export function Space() {
  const { pathname } = useLocation()
  const mode = pathname.startsWith('/auth') ? 'hero' : 'ambient'
  const [fallback, setFallback] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const wrapRef = useRef(null), canvasRef = useRef(null), modeRef = useRef(mode)
  const telemetryRef = useRef(null), routeRef = useRef(null)

  useEffect(() => { modeRef.current = mode; routeRef.current?.() }, [mode])

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = createGLContext(canvas, () => setFallback(true), () => { setFallback(false); setEpoch((e) => e + 1) })
    if (!ctx) { setFallback(true); return }
    const { gl } = ctx
    const bhP = createProgram(gl, FULLSCREEN_VERT, BLACKHOLE_FRAG, BH_U, 'bh')
    const plP = createProgram(gl, FULLSCREEN_VERT, PLANETS_FRAG, PL_U, 'planets')
    const ptP = createProgram(gl, PARTICLE_VERT, PARTICLE_FRAG, PT_U, 'particles')
    const dnP = createProgram(gl, FULLSCREEN_VERT, BLOOM_DOWN_FRAG, ['uTex', 'uTexelSize', 'uThreshold', 'uIsFirstPass'], 'down')
    const upP = createProgram(gl, FULLSCREEN_VERT, BLOOM_UP_FRAG, ['uTex', 'uTexelSize', 'uRadius'], 'up')
    const cpP = createProgram(gl, FULLSCREEN_VERT, COMPOSITE_FRAG, CP_U, 'comp')
    if (!bhP || !dnP || !upP || !cpP) {
      disposeResources(gl, { programs: [bhP, plP, ptP, dnP, upP, cpP] }); ctx.detachListeners(); setFallback(true); return
    }
    setFallback(false)

    const fbTex = createFallbackTexture(gl), fsVao = gl.createVertexArray(), ptVao = gl.createVertexArray(), ptBuf = gl.createBuffer()
    gl.bindVertexArray(ptVao); gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf)
    gl.bufferData(gl.ARRAY_BUFFER, maxInstances * 48, gl.DYNAMIC_DRAW)
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1) }
    gl.bindVertexArray(null)

    const tex = { skyLow: null, skyHigh: null }, stats = computeSgrAStats(), sched = createEventScheduler()
    let dead = false, motionOn = getMotion() === 'on', rafId = 0, lastNow = performance.now(), simT = 0, warpEnd = 0
    let skyBlend = 0, skyFadeT = 0, frames = 0, avgMs = 14, mobile = wrap.clientWidth < 992
    let bhScale = mobile ? 0.5 : 0.75, quality = mobile ? 0.65 : 0.9, cssW = 1, cssH = 1, cw = 1, ch = 1
    let bhT = null, scT = null, mips = [], gliding = false, glideT = 0
    let cur = cloneL(getLayoutForViewport(modeRef.current === 'hero', wrap.clientWidth || 1280, wrap.clientHeight || 720))
    let fromL = cloneL(cur), toL = cloneL(cur)

    const dropFBOs = () => { disposeResources(gl, { fbos: [bhT, scT, ...mips] }); bhT = null; scT = null; mips = [] }
    const buildTargets = (all) => {
      if (all) {
        dropFBOs(); scT = createFBO(gl, cw, ch, true)
        for (let i = 0, bw = Math.max(1, cw >> 1), bh = Math.max(1, ch >> 1); i < 4; i++, bw = Math.max(1, bw >> 1), bh = Math.max(1, bh >> 1)) mips.push(createFBO(gl, bw, bh, true))
      } else if (bhT) disposeResources(gl, { fbos: [bhT] })
      bhT = createFBO(gl, Math.max(1, Math.round(cw * bhScale)), Math.max(1, Math.round(ch * bhScale)), true)
    }
    const resize = () => {
      cssW = Math.max(1, wrap.clientWidth); cssH = Math.max(1, wrap.clientHeight); mobile = cssW < 992
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5)
      cw = Math.max(1, Math.round(cssW * dpr)); ch = Math.max(1, Math.round(cssH * dpr))
      canvas.width = cw; canvas.height = ch; buildTargets(true)
      cur = cloneL(getLayoutForViewport(modeRef.current === 'hero', cssW, cssH)); toL = cloneL(cur); gliding = false
    }
    const bindT = (u, t, loc) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t ? t.tex : fbTex); if (loc) gl.uniform1i(loc, u) }

    const drawFrame = (dt, now) => {
      if (dead || gl.isContextLost() || !bhT || !scT || mips.length < 4) return
      if (gliding) {
        const p = Math.min(1, (now - glideT) / 1400), e = ease(p)
        cur = { holePos: [mix(fromL.holePos[0], toL.holePos[0], e), mix(fromL.holePos[1], toL.holePos[1], e)], holeScale: mix(fromL.holeScale, toL.holeScale, e), holeIntensity: mix(fromL.holeIntensity, toL.holeIntensity, e), mode: mix(fromL.mode, toL.mode, e), scrim: mix(fromL.scrim, toL.scrim, e) }
        if (p >= 1) gliding = false
      }
      if (tex.skyHigh && skyFadeT > 0 && skyBlend < 1) skyBlend = Math.min(1, (now - skyFadeT) / 1000)
      const warp = now < warpEnd && motionOn ? Math.max(0, (warpEnd - now) / 900) : 0
      simT += dt
      const inc = HERO_CAM_INC + Math.sin(simT * 0.08) * 0.035, az = HERO_CAM_AZ + simT * 0.025
      const basis = computeCameraBasis(inc, az, DISK_ROLL), skyRot = buildSkyRotationMatrix(simT)
      const ev = updateEvents(sched, dt, simT, cur.holePos, basis)
      const pts = buildParticleInstances(sched, basis, cur.holePos, cur.holeScale, cw, ch, warp)
      const obj = computeObjectTelemetry(ev.tracked, basis.camPos)
      telemetryRef.current = { stats, live: obj ? { ...obj, visible: Boolean(pts.trackedScreen?.visible), u: pts.trackedScreen?.u ?? 0, v: pts.trackedScreen?.v ?? 0 } : null }

      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, bhT.fbo); gl.viewport(0, 0, bhT.width, bhT.height)
      gl.useProgram(bhP.program); gl.bindVertexArray(fsVao); const bu = bhP.uniforms
      gl.uniform1f(bu.uTime, simT); gl.uniform1f(bu.uMode, cur.mode); gl.uniform2f(bu.uHolePos, cur.holePos[0], cur.holePos[1])
      gl.uniform1f(bu.uHoleScale, cur.holeScale); gl.uniform1f(bu.uHoleIntensity, cur.holeIntensity); gl.uniform2f(bu.uCamera, inc, az)
      gl.uniformMatrix3fv(bu.uSkyRot, false, skyRot); gl.uniform2f(bu.uRes, bhT.width, bhT.height); gl.uniform1f(bu.uQuality, quality)
      gl.uniform1f(bu.uWarp, warp); gl.uniform1f(bu.uFlare, ev.flare); gl.uniform4fv(bu.uHotSpot, ev.hotSpot); gl.uniform1f(bu.uDiskRoll, DISK_ROLL)
      gl.uniform1f(bu.uHasSkyTex, tex.skyLow || tex.skyHigh ? 1 : 0); gl.uniform1f(bu.uSkyBlend, tex.skyHigh ? (tex.skyLow ? skyBlend : 1) : 0)
      bindT(0, tex.skyLow || tex.skyHigh, bu.uSkyLowTex); bindT(1, tex.skyHigh || tex.skyLow, bu.uSkyTex); gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bhT.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scT.fbo)
      gl.blitFramebuffer(0, 0, bhT.width, bhT.height, 0, 0, scT.width, scT.height, gl.COLOR_BUFFER_BIT, gl.LINEAR)
      gl.bindFramebuffer(gl.FRAMEBUFFER, scT.fbo); gl.viewport(0, 0, cw, ch)

      if (plP) {
        // Keep bhTarget shadowMask in scT.a untouched while compositing premultiplied planets into RGB.
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE)
        gl.useProgram(plP.program); const pu = plP.uniforms
        gl.uniform1f(pu.uTime, simT); gl.uniform1f(pu.uMode, cur.mode); gl.uniform2f(pu.uRes, cw, ch); gl.uniform3fv(pu.uSun, SUN_DIR)
        gl.uniform2f(pu.uHolePos, cur.holePos[0], cur.holePos[1]); gl.uniform1f(pu.uHoleScale, cur.holeScale); gl.uniform1f(pu.uQuality, quality)
        PLANET_TEX.forEach(([k, , s, f], i) => { bindT(i, tex[k], pu[s]); gl.uniform1f(pu[f], tex[k] ? 1 : 0) })
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      if (ptP && pts.count > 0) {
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); gl.useProgram(ptP.program); gl.bindVertexArray(ptVao); const tu = ptP.uniforms
        gl.uniform2f(tu.uRes, cw, ch); gl.uniform2f(tu.uHolePos, cur.holePos[0], cur.holePos[1]); gl.uniform1f(tu.uHoleScale, cur.holeScale)
        gl.uniform1f(tu.uMode, cur.mode); gl.uniform1f(tu.uTime, simT); gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pts.data); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pts.count)
      }
      gl.disable(gl.BLEND); gl.useProgram(dnP.program); gl.bindVertexArray(fsVao)
      for (let i = 0, src = scT; i < 4; src = mips[i++]) {
        const dst = mips[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo); gl.viewport(0, 0, dst.width, dst.height)
        bindT(0, src, dnP.uniforms.uTex); gl.uniform2f(dnP.uniforms.uTexelSize, 1 / src.width, 1 / src.height)
        gl.uniform1f(dnP.uniforms.uThreshold, 0.85); gl.uniform1f(dnP.uniforms.uIsFirstPass, i === 0 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(upP.program)
      for (let i = 3; i > 0; i--) {
        const s = mips[i], dst = mips[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo); gl.viewport(0, 0, dst.width, dst.height)
        bindT(0, s, upP.uniforms.uTex); gl.uniform2f(upP.uniforms.uTexelSize, 1 / s.width, 1 / s.height); gl.uniform1f(upP.uniforms.uRadius, 1.2)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.useProgram(cpP.program); const cu = cpP.uniforms
      bindT(0, scT, cu.uSceneTex); bindT(1, mips[0], cu.uBloomTex); gl.uniform1f(cu.uBloomStrength, 0.42); gl.uniform1f(cu.uTime, simT)
      gl.uniform2f(cu.uRes, cw, ch); gl.uniform2f(cu.uHolePos, cur.holePos[0], cur.holePos[1]); gl.uniform1f(cu.uHoleScale, cur.holeScale)
      gl.uniform1f(cu.uHoleIntensity, cur.holeIntensity); gl.uniform4fv(cu.uRipple, ev.ripple); gl.uniform1f(cu.uWarp, warp)
      gl.uniform1f(cu.uScrim, cur.scrim); gl.uniform1f(cu.uMode, cur.mode); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null)
    }

    const tick = (now) => {
      if (dead || !motionOn) return
      const raw = Math.max(0, now - lastNow); lastNow = now
      if (!document.hidden) {
        drawFrame(Math.min(50, raw) / 1000, now); avgMs = avgMs * 0.9 + Math.min(raw, 60) * 0.1
        if (++frames % 45 === 0) {
          const cap = mobile ? 0.6 : 0.75
          if (avgMs > 18 && (bhScale > 0.5 || quality > 0.5)) { bhScale = Math.max(0.5, bhScale - 0.125); quality = Math.max(0.5, quality - 0.15); buildTargets(false) }
          else if (avgMs < 12 && (bhScale < cap || quality < 1)) { bhScale = Math.min(cap, bhScale + 0.0625); quality = Math.min(1, quality + 0.1); buildTargets(false) }
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    const redrawStatic = () => { if (!motionOn && !dead) drawFrame(0, performance.now()) }
    routeRef.current = () => {
      const target = getLayoutForViewport(modeRef.current === 'hero', cssW, cssH)
      if (motionOn) { fromL = cloneL(cur); toL = cloneL(target); glideT = performance.now(); gliding = true }
      else { cur = cloneL(target); toL = cloneL(target); gliding = false; redrawStatic() }
    }
    const onWarp = () => { if (motionOn) warpEnd = performance.now() + 900 }
    const onMotion = (e) => { motionOn = (e.detail?.motion || getMotion()) === 'on'; cancelAnimationFrame(rafId); if (motionOn) { lastNow = performance.now(); rafId = requestAnimationFrame(tick) } else redrawStatic() }
    const onVis = () => { document.documentElement.classList.toggle('is-tab-hidden', document.hidden); if (!document.hidden) lastNow = performance.now() }
    const ro = new ResizeObserver(() => { resize(); redrawStatic() })
    ro.observe(wrap); resize(); drawFrame(0, lastNow); if (motionOn) rafId = requestAnimationFrame(tick)

    const takeTex = (k, r) => {
      if (dead || !r) { if (r) disposeResources(gl, { textures: [r] }); return }
      tex[k] = r; if (k === 'skyHigh') { if (tex.skyLow && motionOn) skyFadeT = performance.now(); else skyBlend = 1 }; redrawStatic()
    }
    loadTexture(gl, '/space/sky-1k.webp').then((r) => { takeTex('skyLow', r); return loadTexture(gl, '/space/sky-4k.webp') }).then((r) => takeTex('skyHigh', r))
    PLANET_TEX.forEach(([k, u]) => loadTexture(gl, u).then((r) => takeTex(k, r)))
    window.addEventListener('sky-warp', onWarp); window.addEventListener('motion-change', onMotion); document.addEventListener('visibilitychange', onVis)
    return () => {
      dead = true; routeRef.current = null; cancelAnimationFrame(rafId); ro.disconnect()
      window.removeEventListener('sky-warp', onWarp); window.removeEventListener('motion-change', onMotion)
      document.removeEventListener('visibilitychange', onVis); document.documentElement.classList.remove('is-tab-hidden')
      dropFBOs(); disposeResources(gl, { programs: [bhP, plP, ptP, dnP, upP, cpP], textures: [...Object.values(tex), fbTex], vaos: [fsVao, ptVao], buffers: [ptBuf] }); ctx.detachListeners()
    }
  }, [epoch])

  return (
    <div ref={wrapRef} className={`space space--${mode}`} aria-hidden="true">
      <canvas ref={canvasRef} className="space__canvas" style={fallback ? { visibility: 'hidden' } : undefined} />
      {fallback && <div className="space__fallback"><img src="/space/sky-fallback.jpg" alt="" className="space__fallback-img" onError={(e) => { e.currentTarget.style.display = 'none' }} /></div>}
      <Equations mode={mode} telemetryRef={telemetryRef} />
    </div>
  )
}
