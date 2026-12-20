import { useEffect, useRef, useState } from 'react'
import { Button } from '../../shared/Button'
import { DataState } from '../../shared/DataState'
import { Field } from '../../shared/Field'
import { useHintFlash } from '../../shared/useHintFlash'
import { LIMITS, focusFirstInvalid, sanitizeDigits, validateIsbn } from '../../shared/validation'
import { getBookOrdersReport } from '../api'

export function BookOrdersReport() {
  const formRef = useRef(null)
  const { hints, sanitizeEvent } = useHintFlash()
  const [isbnInput, setIsbnInput] = useState('')
  const [isbnError, setIsbnError] = useState('')
  const [isbnTouched, setIsbnTouched] = useState(false)
  const [submitted, setSubmitted] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!submitted) return
    let active = true
    getBookOrdersReport(submitted)
      .then((res) => { if (active) { setResult(res); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [submitted])

  const handleSubmit = (e) => {
    e.preventDefault()
    const clean = isbnInput.trim()
    setIsbnInput(clean)
    const err = validateIsbn(clean, { required: true, exact: true })
    setIsbnTouched(true)
    setIsbnError(err)
    if (err) { queueMicrotask(() => focusFirstInvalid(formRef.current)); return }
    setLoading(true)
    setSubmitted(clean)
  }

  return (
    <div className="d-flex flex-column gap-4">
      <form ref={formRef} onSubmit={handleSubmit} className="obs-panel d-flex flex-wrap gap-3 align-items-start" noValidate>
        <div style={{ flex: '1 1 240px', maxWidth: '340px' }}>
          <Field
            label="ISBN"
            inputMode="numeric"
            maxLength={LIMITS.isbnDigits}
            required
            value={isbnInput}
            onChange={(e) => {
              const next = sanitizeEvent('isbn', e, (v) => sanitizeDigits(v, LIMITS.isbnDigits))
              setIsbnInput(next)
              if (isbnTouched) setIsbnError(validateIsbn(next, { required: true, exact: true }))
            }}
            onBlur={() => {
              const clean = isbnInput.trim()
              setIsbnInput(clean)
              setIsbnTouched(true)
              setIsbnError(validateIsbn(clean, { required: true, exact: true }))
            }}
            error={isbnError}
            hint={hints.isbn}
            placeholder="13-digit ISBN"
          />
        </div>
        <div className="pt-4"><Button type="submit" variant="primary">Check orders</Button></div>
      </form>

      <DataState loading={loading} error={error} empty={!result || !result.isbn} emptyTitle="No book matched that ISBN.">
        {result && (
          <div className="obs-panel obs-report-fade d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="font-mono-data" style={{ fontSize: '14px', color: 'var(--text-2)' }}>{result.isbn}</div>
              <div className="font-display" style={{ fontSize: '1.25rem' }}>{result.title}</div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Publisher orders placed</div>
              <div className="font-mono-data" style={{ fontSize: '1.8rem', fontWeight: 600, textAlign: 'right' }}>{result.orderCount}</div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  )
}