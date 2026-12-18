import { useEffect, useState } from 'react'
import { Button } from '../../shared/Button'
import { CountUp } from '../../shared/CountUp'
import { DataState } from '../../shared/DataState'
import { Field } from '../../shared/Field'
import { getSalesReport } from '../api'

export function SalesReport() {
  const [startDate, setStartDate] = useState('2026-12-01')
  const [endDate, setEndDate] = useState('2026-12-31')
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
    setLoading(true)
    setRange({ startDate, endDate })
  }

  return (
    <div className="d-flex flex-column gap-4">
      <form onSubmit={handleSubmit} className="obs-panel d-flex flex-wrap gap-3 align-items-end">
        <Field label="Start date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <Field label="End date" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <Button type="submit" variant="primary">Generate</Button>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={!result || result.totalCopies === 0}
        emptyTitle="No sales recorded during this date range."
      >
        {result && (
          <div className="row g-3 obs-report-fade">
            <div className="col-md-6">
              <div className="obs-panel">
                <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Total copies sold</div>
                <div className="font-mono-data mt-2" style={{ fontSize: '2rem', fontWeight: 600 }}>
                  <CountUp value={result.totalCopies} />
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="obs-panel">
                <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Total sales price</div>
                <div className="font-mono-data mt-2" style={{ fontSize: '2rem', fontWeight: 600 }}>
                  <CountUp value={result.totalPrice} decimals={2} />
                </div>
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  )
}
