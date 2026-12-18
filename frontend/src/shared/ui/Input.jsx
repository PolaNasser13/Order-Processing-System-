import { useId } from 'react'
import './Input.css'

export function Input({
  label,
  error = '',
  hint = '',
  className = '',
  id,
  ...props
}) {
  const autoId = useId()
  const fieldId = id || autoId

  return (
    <div className={`ink-field ${error ? 'ink-field--error anim-shake' : ''} ${className}`.trim()}>
      {label && (
        <label className="ink-field__label font-mono-meta" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div className="ink-field__wrap">
        <input
          id={fieldId}
          aria-invalid={error ? 'true' : 'false'}
          className="ink-field__control"
          {...props}
        />
        <span className="ink-field__line" aria-hidden="true" />
      </div>
      {error && <p className="ink-field__error font-mono-meta">{error}</p>}
      {!error && hint && <p className="ink-field__hint">{hint}</p>}
    </div>
  )
}
