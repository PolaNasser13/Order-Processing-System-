import { useId } from 'react'
import './Checkbox.css'

export function Checkbox({
  label,
  checked = false,
  onChange,
  disabled = false,
  className = '',
  id,
  ...props
}) {
  const autoId = useId()
  const boxId = id || autoId

  return (
    <label className={`ink-check ${disabled ? 'ink-check--disabled' : ''} ${className}`.trim()} htmlFor={boxId}>
      <input
        id={boxId}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="ink-check__input"
        {...props}
      />
      <span className="ink-check__box" aria-hidden="true">
        <svg viewBox="0 0 18 18" className="ink-check__tick">
          <path d="M3 9.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
        </svg>
      </span>
      {label && <span className="ink-check__label">{label}</span>}
    </label>
  )
}
