import { useEffect, useMemo, useRef, useState } from 'react'
import { STATIC_LAWS, computeSgrAStats } from './sim/telemetry.js'

const LAW_VISIBLE_COUNT = 3
const LAW_CYCLE_MS = 11000
const LAW_FADE_MS = 600
const TELEMETRY_INTERVAL_MS = 220

function isMotionOff(el) {
  if (typeof window === 'undefined') return false
  const local = el?.closest?.('[data-motion]')?.getAttribute('data-motion')
  if (local === 'off') return true
  if (document.documentElement?.dataset?.motion === 'off') return true
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
}

function fmtNum(val, digits = 2) {
  return Number.isFinite(val) ? val.toFixed(digits) : '—'
}

export function Equations({ telemetryRef, mode = 'hero' }) {
  const rootRef = useRef(null)
  const liveBoxRef = useRef(null)
  const labelRef = useRef(null)
  const rRef = useRef(null)
  const betaRef = useRef(null)
  const gRef = useRef(null)
  const dilRef = useRef(null)
  const etaRef = useRef(null)
  const reticleRef = useRef(null)
  const reticleTagRef = useRef(null)

  const [lawOffset, setLawOffset] = useState(0)
  const [fading, setFading] = useState(false)

  const stats = useMemo(() => computeSgrAStats(), [])

  const visibleLaws = useMemo(() => {
    const list = []
    for (let i = 0; i < LAW_VISIBLE_COUNT; i++) {
      list.push(STATIC_LAWS[(lawOffset + i) % STATIC_LAWS.length])
    }
    return list
  }, [lawOffset])

  useEffect(() => {
    if (mode !== 'hero') return undefined
    const reduced = isMotionOff(rootRef.current)
    let fadeTimer = null
    let cycleTimer = null
    if (!reduced) {
      cycleTimer = window.setInterval(() => {
        setFading(true)
        fadeTimer = window.setTimeout(() => {
          setLawOffset((prev) => (prev + LAW_VISIBLE_COUNT) % STATIC_LAWS.length)
          setFading(false)
        }, LAW_FADE_MS)
      }, LAW_CYCLE_MS)
    }

    const syncLive = () => {
      const live = telemetryRef?.current?.live || null
      const box = liveBoxRef.current
      const ret = reticleRef.current
      if (!box || !ret) return
      if (!live) {
        box.classList.add('space-eq__live--idle')
        box.classList.remove('space-eq__live--capturing')
        ret.classList.remove('space-reticle--visible', 'space-reticle--capturing')
        return
      }
      box.classList.remove('space-eq__live--idle')
      box.classList.toggle('space-eq__live--capturing', Boolean(live.capturing))
      if (labelRef.current) labelRef.current.textContent = live.label || 'TEST BODY'
      if (rRef.current) rRef.current.textContent = `${fmtNum(live.rRs, 2)} rs`
      if (betaRef.current) betaRef.current.textContent = `${fmtNum(live.betaC, 3)} c`
      if (gRef.current) gRef.current.textContent = fmtNum(live.gFactor, 2)
      if (dilRef.current) dilRef.current.textContent = `${fmtNum(live.timeDilation, 2)}×`
      if (etaRef.current) {
        etaRef.current.textContent = live.timeToHorizonSec != null ? `${fmtNum(live.timeToHorizonSec, 1)} s` : 'FLYBY'
      }

      if (live.visible) {
        // WebGL UV has bottom-left origin; CSS fixed viewport has top-left origin.
        const x = Math.round(live.u * window.innerWidth)
        const y = Math.round((1 - live.v) * window.innerHeight)
        ret.style.transform = `translate3d(${x}px, ${y}px, 0)`
        ret.classList.add('space-reticle--visible')
        ret.classList.toggle('space-reticle--capturing', Boolean(live.capturing))
        if (reticleTagRef.current) reticleTagRef.current.textContent = `${fmtNum(live.rRs, 1)} rs`
      } else {
        ret.classList.remove('space-reticle--visible', 'space-reticle--capturing')
      }
    }

    syncLive()
    let pollTimer = null
    let initialShot = null
    if (reduced) {
      initialShot = window.setTimeout(syncLive, 260)
    } else {
      pollTimer = window.setInterval(syncLive, TELEMETRY_INTERVAL_MS)
    }

    return () => {
      if (cycleTimer) window.clearInterval(cycleTimer)
      if (fadeTimer) window.clearTimeout(fadeTimer)
      if (pollTimer) window.clearInterval(pollTimer)
      if (initialShot) window.clearTimeout(initialShot)
    }
  }, [mode, telemetryRef])

  if (mode !== 'hero') return null

  const f = stats.formatted
  return (
    <div ref={rootRef} className="space__layer space__layer--eqs space-eq" aria-hidden="true">
      <div className="space-eq__stats">
        <div className="space-eq__stats-title font-mono-data">Sgr A* · {f.massLabel}</div>
        <div className="space-eq__stats-grid">
          <div className="space-eq__stat">
            <span className="space-eq__stat-k font-display">r<sub>s</sub></span>
            <span className="space-eq__stat-v font-mono-data">{f.rsKm}</span>
          </div>
          <div className="space-eq__stat">
            <span className="space-eq__stat-k font-display">r<sub>s</sub> (AU)</span>
            <span className="space-eq__stat-v font-mono-data">{f.rsAu}</span>
          </div>
          <div className="space-eq__stat">
            <span className="space-eq__stat-k font-display">T<sub>ISCO</sub></span>
            <span className="space-eq__stat-v font-mono-data">{f.iscoPeriodMin}</span>
          </div>
          <div className="space-eq__stat">
            <span className="space-eq__stat-k font-display">T<sub>H</sub></span>
            <span className="space-eq__stat-v font-mono-data">{f.hawkingTempK}</span>
          </div>
        </div>
      </div>

      <div className="space-eq__laws">
        {visibleLaws.map((law) => (
          <div
            key={law.id}
            className={`space-eq__law${fading ? ' space-eq__law--fading' : ''}`}
          >
            <div className="space-eq__law-formula font-display">{law.formula}</div>
            <div className="space-eq__law-label font-mono-data">{law.label}</div>
          </div>
        ))}
      </div>

      <div ref={liveBoxRef} className="space-eq__live space-eq__live--idle">
        <div className="space-eq__live-head">
          <span className="space-eq__live-dot" />
          <span ref={labelRef} className="space-eq__live-label font-mono-data">TRACKING</span>
        </div>
        <div className="space-eq__live-grid">
          <div className="space-eq__metric">
            <span className="space-eq__metric-k font-display">r</span>
            <span ref={rRef} className="space-eq__metric-v font-mono-data">—</span>
          </div>
          <div className="space-eq__metric">
            <span className="space-eq__metric-k font-display">β = v/c</span>
            <span ref={betaRef} className="space-eq__metric-v font-mono-data">—</span>
          </div>
          <div className="space-eq__metric">
            <span className="space-eq__metric-k font-display">g</span>
            <span ref={gRef} className="space-eq__metric-v font-mono-data">—</span>
          </div>
          <div className="space-eq__metric">
            <span className="space-eq__metric-k font-display">dt/dτ</span>
            <span ref={dilRef} className="space-eq__metric-v font-mono-data">—</span>
          </div>
          <div className="space-eq__metric">
            <span className="space-eq__metric-k font-display">τ<sub>H</sub></span>
            <span ref={etaRef} className="space-eq__metric-v font-mono-data">—</span>
          </div>
        </div>
      </div>

      <div ref={reticleRef} className="space-reticle">
        <span className="space-reticle__ring" />
        <span ref={reticleTagRef} className="space-reticle__tag font-mono-data" />
      </div>
    </div>
  )
}
