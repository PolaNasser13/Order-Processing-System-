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
      aria-label="Toggle background motion"
      aria-pressed={isOn}
      title={isOn ? 'Pause background motion' : 'Play background motion'}
      onClick={toggle}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {isOn ? (
          <g fill="currentColor">
            <rect x="7" y="5" width="3.5" height="14" rx="1" />
            <rect x="13.5" y="5" width="3.5" height="14" rx="1" />
          </g>
        ) : (
          <path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor" />
        )}
      </svg>
    </button>
  )
}
