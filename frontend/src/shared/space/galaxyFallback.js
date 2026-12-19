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

export function createFallbackGalaxy(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  let assets = null

  const ensureAssets = (mobile) => {
    if (assets && assets.mobile === mobile) return assets
    const model = createGalaxyModel(mobile)
    assets = {
      mobile,
      model,
      sprites: buildStarSprites(),
      disk: buildDiskLayer(model, mobile ? 384 : 512),
      bulge: buildBulgeLayer(224),
      halo: buildHaloLayer(224),
      nearDust: buildNearDustLayer(260, 48),
    }
    return assets
  }

  const draw = (elapsed, size) => {
    const { w, h, mobile } = size
    const cur = ensureAssets(mobile)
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
    const cx = w * 0.5
    const cy = h * 0.5
    const drawR = w * 0.46
    const diskSpan = drawR / 0.43

    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(GALAXY_CFG.posAngle)
    ctx.scale(1, PROJ.cosI)
    const haloSpan = drawR * 2.4
    ctx.drawImage(cur.halo, -haloSpan * 0.5, -haloSpan * 0.5, haloSpan, haloSpan)
    ctx.rotate(PROJ.patternOmega * elapsed)
    ctx.drawImage(cur.disk, -diskSpan * 0.5, -diskSpan * 0.5, diskSpan, diskSpan)
    ctx.restore()

    ctx.globalCompositeOperation = 'screen'
    drawStarSet(ctx, cur.model.diskStars, cur.sprites, cx, cy, drawR, PROJ.cosI, elapsed, 0.94)
    ctx.globalCompositeOperation = 'source-over'

    const breathe = 0.96 + 0.04 * Math.sin(0.8 * elapsed)
    const bulgeSpan = drawR * 0.6
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(GALAXY_CFG.posAngle)
    ctx.scale(1, PROJ.bulgeScaleY)
    ctx.globalAlpha = breathe
    ctx.drawImage(cur.bulge, -bulgeSpan * 0.5, -bulgeSpan * 0.5, bulgeSpan, bulgeSpan)
    ctx.restore()

    ctx.globalCompositeOperation = 'screen'
    drawStarSet(ctx, cur.model.bulgeStars, cur.sprites, cx, cy, drawR, PROJ.bulgeScaleY, elapsed, breathe)
    ctx.globalCompositeOperation = 'source-over'

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(GALAXY_CFG.posAngle)
    const ndW = drawR * 0.72
    const ndH = drawR * 0.14
    ctx.drawImage(cur.nearDust, -ndW * 0.5, drawR * 0.056 - ndH * 0.5, ndW, ndH)
    ctx.restore()

    drawFlares(ctx, cur.model.flares, cur.sprites, cx, cy, w, elapsed)
  }

  return { draw, dispose: () => { assets = null } }
}
