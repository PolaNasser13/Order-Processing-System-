import { useEffect, useState } from 'react'
import { getMotion, setMotion } from './motion'
import './MotionToggle.css'

export function MotionToggle() {
  const [motion, setLocalMotion] = useState(getMotion)

  useEffect(() => {
    const sync = (e) => setLocalMotion(e.detail?.motion || getMotion())
    window.addEventListener('motion-change', sync)
    return () => window.removeEventListener('motion-change', sync)
  }, [])

  const isOn = motion === 'on'

  const toggle = () => {
    const next = setMotion(isOn ? 'off' : 'on')
    setLocalMotion(next)
  }

  return (
    <button
      type="button"
      className={`obs-motion-toggle ${isOn ? 'is-on' : 'is-off'}`}
      aria-label="Toggle space motion"
      aria-pressed={isOn}
      title={isOn ? 'Pause space motion' : 'Play space motion'}
      onClick={toggle}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <g className={isOn ? 'obs-motion-toggle__orbit' : ''}>
          <circle cx="12" cy="5" r="2.2" fill="currentColor" />
        </g>
        {isOn ? (
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        ) : (
          <g fill="currentColor">
            <rect x="9.5" y="9" width="1.8" height="6" rx="0.6" />
            <rect x="12.7" y="9" width="1.8" height="6" rx="0.6" />
          </g>
        )}
      </svg>
    </button>
  )
}
