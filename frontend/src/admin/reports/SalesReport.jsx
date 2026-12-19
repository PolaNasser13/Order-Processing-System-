import { useEffect, useRef, useState } from 'react'
import { Button } from '../../shared/Button'
import { CountUp } from '../../shared/CountUp'
import { DataState } from '../../shared/DataState'
import { Field } from '../../shared/Field'
import { focusFirstInvalid, validateDateRange } from '../../shared/validation'
import { getSalesReport } from '../api'

export function SalesReport() {
  const formRef = useRef(null)
  const [startDate, setStartDate] = useState('2026-12-01')
  const [endDate, setEndDate] = useState('2026-12-31')
  const [errors, setErrors] = useState({ startDate: '', endDate: '' })
  const [touched, setTouched] = useState(false)
  const [range, setRange] = useState({ startDate: '2026-12-01', endDate: '2026-12-31' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getSalesReport(range)
      .then((res) => { if (active) { setResult(res); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [range])

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = validateDateRange(startDate, endDate)
    setTouched(true)
    setErrors(nextErrors)
    if (nextErrors.startDate || nextErrors.endDate) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setLoading(true)
    setRange({ startDate, endDate })
  }

  return (
    <div className="d-flex flex-column gap-4">
      <form ref={formRef} onSubmit={handleSubmit} className="obs-panel d-flex flex-wrap gap-3 align-items-start" noValidate>
        <Field
          label="Start date"
          type="date"
          required
          value={startDate}
          onChange={(e) => {
            const v = e.target.value
            setStartDate(v)
            if (touched) setErrors(validateDateRange(v, endDate))
          }}
          onBlur={() => { setTouched(true); setErrors(validateDateRange(startDate, endDate)) }}
          error={errors.startDate}
        />
        <Field
          label="End date"
          type="date"
          required
          value={endDate}
          onChange={(e) => {
            const v = e.target.value
            setEndDate(v)
            if (touched) setErrors(validateDateRange(startDate, v))
          }}
          onBlur={() => { setTouched(true); setErrors(validateDateRange(startDate, endDate)) }}
          error={errors.endDate}
        />
        <div className="pt-4"><Button type="submit" variant="primary">Generate</Button></div>
      </form>

      <DataState loading={loading} error={error} empty={!result || result.totalCopies === 0} emptyTitle="No sales recorded during this date range.">
        {result && (
          <div className="row g-3 obs-report-fade">
            <div className="col-md-6">
              <div className="obs-panel">
                <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Total copies sold</div>
                <div className="font-mono-data mt-2" style={{ fontSize: '2rem', fontWeight: 600 }}><CountUp value={result.totalCopies} /></div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="obs-panel">
                <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Total sales price</div>
                <div className="font-mono-data mt-2" style={{ fontSize: '2rem', fontWeight: 600 }}><CountUp value={result.totalPrice} decimals={2} /></div>
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  )
}
