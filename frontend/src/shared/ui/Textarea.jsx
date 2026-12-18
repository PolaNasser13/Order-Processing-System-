import { useId } from 'react'
import './Textarea.css'

export function Textarea({
  label,
  error = '',
  ruled = false,
  rows = 4,
  className = '',
  id,
  ...props
}) {
  const autoId = useId()
  const fieldId = id || autoId

  return (
    <div className={`ink-textarea ${error ? 'ink-textarea--error anim-shake' : ''} ${className}`.trim()}>
      {label && (
        <label className="ink-textarea__label font-mono-meta" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        className={`ink-textarea__control ${ruled ? 'ink-textarea__control--ruled' : ''}`.trim()}
        {...props}
      />
      {error && <p className="ink-textarea__error font-mono-meta">{error}</p>}
    </div>
  )
}
