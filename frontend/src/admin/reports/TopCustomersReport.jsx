import { useEffect, useState } from 'react'
import { DataState } from '../../shared/DataState'
import { formatPrice } from '../../shared/format'
import { getTopCustomersReport } from '../api'

export function TopCustomersReport() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getTopCustomersReport()
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadTick])

  return (
    <DataState
      loading={loading}
      error={error}
      empty={rows.length === 0}
      emptyTitle="No customer purchases in the last 3 months."
      onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
    >
      <div className="obs-table-wrap obs-report-fade">
        <table className="obs-table">
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Customer</th>
              <th scope="col" className="num">Total amount</th>
            </tr>
          </thead>
          <tbody className="stagger-rows">
            {rows.map((r, idx) => (
              <tr key={r.customerId}>
                <td className="font-mono-data">#{idx + 1}</td>
                <td>{r.customerName}</td>
                <td className="num font-mono-data">{formatPrice(r.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DataState>
  )
}
