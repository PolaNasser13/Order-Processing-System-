import { useEffect, useLayoutEffect, useRef } from 'react'
import { buildBulgeLayer, buildDiskLayer, buildHaloLayer, buildNearDustLayer, buildStarSprites } from './galaxyLayers'
import { GALAXY_CFG, PROJ, createGalaxyModel } from './galaxyModel'

function drawStarSet(ctx, stars, sprites, cx, cy, drawR, scaleY, elapsed, baseAlpha = 1) {
  const { count, r, theta0, omega, size, alpha, twPhase, twSpeed, tint } = stars
  const { cosPA, sinPA } = PROJ
  for (let i = 0; i < count; i += 1) {
    const ang = theta0[i] + omega[i] * elapsed
    const dx = Math.cos(ang) * r[i]
    const dy = Math.sin(ang) * r[i] * scaleY
    const sx = cx + (dx * cosPA - dy * sinPA) * drawR
    const sy = cy + (dx * sinPA + dy * cosPA) * drawR
    let a = alpha[i] * baseAlpha
    if (twSpeed[i] > 0) a *= 0.7 + 0.3 * Math.sin(twSpeed[i] * elapsed + twPhase[i])
    const sz = size[i]
    const tier = sz < 0.65 ? 0 : (sz < 1.15 ? 1 : 2)
    const sprite = sprites[tint[i]][tier]
    const drawSz = tier === 0 ? 2.4 + sz * 1.1 : (tier === 1 ? 3.8 + sz * 1.6 : 5.8 + sz * 2.2)
    ctx.globalAlpha = a
    ctx.drawImage(sprite, sx - drawSz * 0.5, sy - drawSz * 0.5, drawSz, drawSz)
  }
}

function drawFlares(ctx, flares, sprites, cx, cy, baseW, elapsed) {
  ctx.globalCompositeOperation = 'screen'
  ctx.strokeStyle = 'rgba(220, 236, 255, 0.75)'
  ctx.lineWidth = 0.85
  for (let i = 0; i < flares.length; i += 1) {
    const f = flares[i]
    const pulse = 0.5 + 0.5 * Math.sin((elapsed * Math.PI * 2) / f.period + f.phase)
    const glow = pulse * pulse * pulse
    if (glow < 0.05) continue
    const x = cx + f.x * baseW * 0.5
    const y = cy + f.y * baseW * 0.36
    const core = 9 * f.size
    const arm = (8 + 14 * glow) * f.size
    ctx.globalAlpha = 0.68 * glow
    ctx.drawImage(sprites[2][2], x - core * 0.5, y - core * 0.5, core, core)
    ctx.globalAlpha = 0.42 * glow
    ctx.beginPath()
    ctx.moveTo(x - arm, y)
    ctx.lineTo(x + arm, y)
    ctx.moveTo(x, y - arm * 0.82)
    ctx.lineTo(x, y + arm * 0.82)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

export function Galaxy({ layout, drawRef }) {
  const canvasRef = useRef(null)
  const sizeRef = useRef({ w: layout.baseW, h: layout.baseH, mobile: layout.mobile })
  const assetsRef = useRef(null)

  useLayoutEffect(() => {
    sizeRef.current = { w: layout.baseW, h: layout.baseH, mobile: layout.mobile }
  }, [layout.baseW, layout.baseH, layout.mobile])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const ensureAssets = (mobile) => {
      if (assetsRef.current && assetsRef.current.mobile === mobile) return assetsRef.current
      const diskRes = mobile ? 384 : 512
      const model = createGalaxyModel(mobile)
      assetsRef.current = {
        mobile,
        diskRes,
        model,
        sprites: buildStarSprites(),
        disk: buildDiskLayer(model, diskRes),
        bulge: buildBulgeLayer(224),
        halo: buildHaloLayer(224),
        nearDust: buildNearDustLayer(260, 48),
      }
      return assetsRef.current
    }

    const syncCanvasSize = () => {
      const { w, h } = sizeRef.current
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const pw = Math.round(w * dpr)
      const ph = Math.round(h * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
        canvas.style.width = `${w}px`
        canvas.style.height = `${h}px`
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (elapsed) => {
      const { w, h, mobile } = sizeRef.current
      const assets = ensureAssets(mobile)
      syncCanvasSize()
      const cx = w * 0.5
      const cy = h * 0.5
      const drawR = w * 0.46
      const diskSpan = drawR / 0.43
      const patternAngle = PROJ.patternOmega * elapsed

      ctx.clearRect(0, 0, w, h)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(GALAXY_CFG.posAngle)
      ctx.scale(1, PROJ.cosI)
      const haloSpan = drawR * 2.4
      ctx.drawImage(assets.halo, -haloSpan * 0.5, -haloSpan * 0.5, haloSpan, haloSpan)
      ctx.rotate(patternAngle)
      ctx.drawImage(assets.disk, -diskSpan * 0.5, -diskSpan * 0.5, diskSpan, diskSpan)
      ctx.restore()

      ctx.globalCompositeOperation = 'screen'
      drawStarSet(ctx, assets.model.diskStars, assets.sprites, cx, cy, drawR, PROJ.cosI, elapsed, 0.94)
      ctx.globalCompositeOperation = 'source-over'

      const breathe = 0.96 + 0.04 * Math.sin(0.8 * elapsed)
      const bulgeSpan = drawR * 0.6
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(GALAXY_CFG.posAngle)
      ctx.scale(1, PROJ.bulgeScaleY)
      ctx.globalAlpha = breathe
      ctx.drawImage(assets.bulge, -bulgeSpan * 0.5, -bulgeSpan * 0.5, bulgeSpan, bulgeSpan)
      ctx.restore()

      ctx.globalCompositeOperation = 'screen'
      drawStarSet(ctx, assets.model.bulgeStars, assets.sprites, cx, cy, drawR, PROJ.bulgeScaleY, elapsed, breathe)
      ctx.globalCompositeOperation = 'source-over'

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(GALAXY_CFG.posAngle)
      const ndW = drawR * 0.72
      const ndH = drawR * 0.14
      ctx.drawImage(assets.nearDust, -ndW * 0.5, drawR * 0.056 - ndH * 0.5, ndW, ndH)
      ctx.restore()

      drawFlares(ctx, assets.model.flares, assets.sprites, cx, cy, w, elapsed)
    }

    drawRef.current = draw
    draw(0)
    return () => { drawRef.current = null }
  }, [drawRef])

  return (
    <div
      className="space-galaxy"
      style={{
        width: `${layout.baseW}px`,
        height: `${layout.baseH}px`,
        opacity: layout.opacity,
        transform: `translate3d(${layout.tx}px, ${layout.ty}px, 0) scale(${layout.scale})`,
      }}
    >
      <canvas ref={canvasRef} className="space-galaxy__canvas" />
    </div>
  )
}
