import { useState } from 'react'
import './QuantityStepper.css'

export function QuantityStepper({
  value = 1,
  min = 1,
  max = 99,
  onChange,
  label = 'Quantity',
}) {
  const [dir, setDir] = useState('up')

  const update = (next) => {
    const clamped = Math.max(min, Math.min(max, next))
    if (clamped !== value) {
      setDir(clamped >= value ? 'up' : 'down')
      onChange?.(clamped)
    }
  }

  return (
    <div className="ink-stepper brutal-frame" role="group" aria-label={label}>
      <button
        type="button"
        className="ink-stepper__btn"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => update(value - 1)}
      >
        -
      </button>
      <span className="ink-stepper__window font-mono-meta" aria-live="polite">
        <span key={value} className={`ink-stepper__digit ink-stepper__digit--${dir}`}>
          {String(value).padStart(2, '0')}
        </span>
      </span>
      <button
        type="button"
        className="ink-stepper__btn"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => update(value + 1)}
      >
        +
      </button>
    </div>
  )
}
