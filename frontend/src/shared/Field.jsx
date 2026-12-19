import { useId } from 'react'
import { Icon } from './Icon'
import './Field.css'

export function Field({
  label,
  as = 'input',
  options = [],
  error = '',
  hint = '',
  icon = '',
  endAction = null,
  className = '',
  id,
  children,
  ...props
}) {
  const autoId = useId()
  const fieldId = id || autoId
  const msgId = `${fieldId}-msg`
  const invalid = Boolean(error)
  const message = error || hint
  const describedBy = message ? msgId : undefined

  const control = as === 'select' ? (
    <select id={fieldId} aria-invalid={invalid ? 'true' : 'false'} aria-describedby={describedBy} className="obs-field__control" {...props}>
      {children || options.map((opt) => (
        <option key={opt.value ?? opt} value={opt.value ?? opt}>{opt.label ?? opt}</option>
      ))}
    </select>
  ) : as === 'textarea' ? (
    <textarea id={fieldId} aria-invalid={invalid ? 'true' : 'false'} aria-describedby={describedBy} className="obs-field__control obs-field__textarea" {...props} />
  ) : (
    <input
      id={fieldId}
      aria-invalid={invalid ? 'true' : 'false'}
      aria-describedby={describedBy}
      className={`obs-field__control ${icon ? 'has-icon' : ''} ${endAction ? 'has-end' : ''}`.trim()}
      {...props}
    />
  )

  return (
    <div className={`obs-field ${invalid ? 'is-invalid' : ''} ${className}`.trim()}>
      {label && <label htmlFor={fieldId} className="obs-field__label">{label}</label>}
      {as === 'input' && (icon || endAction) ? (
        <div className="obs-field__wrap">
          {icon && <span className="obs-field__icon" aria-hidden="true"><Icon name={icon} size={18} /></span>}
          {control}
          {endAction && <span className="obs-field__end">{endAction}</span>}
        </div>
      ) : control}
      <div id={msgId} className={error ? 'obs-field__error' : 'obs-field__hint'} aria-live="polite">
        {message}
      </div>
    </div>
  )
}
