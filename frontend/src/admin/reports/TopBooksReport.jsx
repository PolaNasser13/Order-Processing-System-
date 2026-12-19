import { useEffect, useState } from 'react'
import { CATEGORIES } from '../../shared/categories'
import { DataState } from '../../shared/DataState'
import { Field } from '../../shared/Field'
import { getTopBooksReport } from '../api'

export function TopBooksReport() {
  const [category, setCategory] = useState('Science')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getTopBooksReport(category)
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [category, reloadTick])

  const changeCategory = (e) => {
    const next = e.target.value
    if (!CATEGORIES.includes(next)) return
    setLoading(true)
    setCategory(next)
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="obs-panel" style={{ maxWidth: '320px' }}>
        <Field as="select" label="Category" value={category} onChange={changeCategory} options={CATEGORIES} />
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={rows.length === 0}
        emptyTitle={`No sales recorded in ${category}.`}
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap obs-report-fade">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">ISBN</th>
                <th scope="col">Title</th>
                <th scope="col" className="num">Copies sold</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.isbn}>
                  <td className="font-mono-data">#{idx + 1}</td>
                  <td className="font-mono-data">{r.isbn}</td>
                  <td>{r.title}</td>
                  <td className="num">{r.copiesSold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </div>
  )
}
