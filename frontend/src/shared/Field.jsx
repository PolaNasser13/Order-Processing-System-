import { useId } from 'react'
import './Field.css'

export function Field({
  label,
  as = 'input',
  options = [],
  error = '',
  hint = '',
  className = '',
  id,
  children,
  ...props
}) {
  const autoId = useId()
  const fieldId = id || autoId
  const invalid = Boolean(error)

  return (
    <div className={`obs-field ${invalid ? 'is-invalid' : ''} ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId} className="obs-field__label">
          {label}
        </label>
      )}
      {as === 'select' ? (
        <select
          id={fieldId}
          aria-invalid={invalid ? 'true' : 'false'}
          className="obs-field__control"
          {...props}
        >
          {children || options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea
          id={fieldId}
          aria-invalid={invalid ? 'true' : 'false'}
          className="obs-field__control obs-field__textarea"
          {...props}
        />
      ) : (
        <input
          id={fieldId}
          aria-invalid={invalid ? 'true' : 'false'}
          className="obs-field__control"
          {...props}
        />
      )}
      {error && (
        <div className="obs-field__error" aria-live="polite">
          {error}
        </div>
      )}
      {!error && hint && <div className="obs-field__hint">{hint}</div>}
    </div>
  )
}
