import { useEffect, useState } from 'react'
import { Button } from '../../shared/Button'
import { DataState } from '../../shared/DataState'
import { Field } from '../../shared/Field'
import { getBookOrdersReport } from '../api'

export function BookOrdersReport() {
  const [isbnInput, setIsbnInput] = useState('9780345539434')
  const [submitted, setSubmitted] = useState('9780345539434')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getBookOrdersReport(submitted)
      .then((res) => { if (active) { setResult(res); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [submitted])

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setSubmitted(isbnInput)
  }

  return (
    <div className="d-flex flex-column gap-4">
      <form onSubmit={handleSubmit} className="obs-panel d-flex flex-wrap gap-3 align-items-end">
        <div style={{ flex: '1 1 240px', maxWidth: '340px' }}>
          <Field label="ISBN" required value={isbnInput} onChange={(e) => setIsbnInput(e.target.value)} placeholder="Enter ISBN" />
        </div>
        <Button type="submit" variant="primary">Check orders</Button>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={!result}
        emptyTitle="No book matched that ISBN."
      >
        {result && (
          <div className="obs-panel obs-report-fade d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="font-mono-data" style={{ fontSize: '14px', color: 'var(--text-2)' }}>{result.isbn}</div>
              <div className="font-display" style={{ fontSize: '1.25rem' }}>{result.title}</div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Publisher orders placed</div>
              <div className="font-mono-data" style={{ fontSize: '1.8rem', fontWeight: 600, textAlign: 'right' }}>
                {result.orderCount}
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  )
}
