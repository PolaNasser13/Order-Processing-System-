import { useEffect, useState } from 'react'
import { DataState } from '../../shared/DataState'
import { formatDate } from '../../shared/format'
import { getPendingOrdersReport } from '../api'

export function PendingOrdersReport() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getPendingOrdersReport()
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
      emptyTitle="No pending publisher orders."
      onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
    >
      <div className="obs-table-wrap obs-report-fade">
        <table className="obs-table">
          <thead>
            <tr>
              <th scope="col">Order ID</th>
              <th scope="col">ISBN</th>
              <th scope="col" className="num">Quantity</th>
              <th scope="col">Order date</th>
            </tr>
          </thead>
          <tbody className="stagger-rows">
            {rows.map((o) => (
              <tr key={o.publisherOrderId}>
                <td className="font-mono-data">#{o.publisherOrderId}</td>
                <td className="font-mono-data">{o.isbn}</td>
                <td className="num">{o.quantity}</td>
                <td>{formatDate(o.orderDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DataState>
  )
}
