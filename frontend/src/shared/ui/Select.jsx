import { useId } from 'react'
import './Select.css'

export function Select({
  label,
  options = [],
  error = '',
  className = '',
  id,
  children,
  ...props
}) {
  const autoId = useId()
  const fieldId = id || autoId

  return (
    <div className={`ink-select ${error ? 'ink-select--error anim-shake' : ''} ${className}`.trim()}>
      {label && (
        <label className="ink-select__label font-mono-meta" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div className="ink-select__wrap">
        <select
          id={fieldId}
          aria-invalid={error ? 'true' : 'false'}
          className="ink-select__control"
          {...props}
        >
          {children || options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
        <svg className="ink-select__chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </div>
      {error && <p className="ink-select__error font-mono-meta">{error}</p>}
    </div>
  )
}
