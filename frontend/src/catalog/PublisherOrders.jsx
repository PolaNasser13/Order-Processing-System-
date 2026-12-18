import { useEffect, useState } from 'react'
import { Button } from '../shared/Button'
import { StatusChip } from '../shared/Chip'
import { DataState } from '../shared/DataState'
import { Dialog } from '../shared/Dialog'
import { formatDate } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { confirmPublisherOrder, listPublisherOrders } from './api'

export function PublisherOrders() {
  const { showToast } = useToast()
  const [tab, setTab] = useState('Pending')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    listPublisherOrders(tab === 'Pending' ? 'Pending' : '')
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [tab, reloadTick])

  const switchTab = (next) => {
    setLoading(true)
    setTab(next)
  }

  const handleConfirm = async () => {
    if (!confirming) return
    setSubmitting(true)
    try {
      const updated = await confirmPublisherOrder(confirming.publisherOrderId)
      setRows((prev) => (tab === 'Pending'
        ? prev.filter((o) => o.publisherOrderId !== updated.publisherOrderId)
        : prev.map((o) => (o.publisherOrderId === updated.publisherOrderId ? updated : o))))
      showToast(`Order #${updated.publisherOrderId} confirmed. Stock increased by ${updated.quantity}.`)
      setConfirming(null)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Publisher orders" subtitle="Replenishment orders triggered by stock thresholds" motif="galileo" />

      <div className="d-flex gap-2 mb-4" role="tablist" aria-label="Order filter">
        {['Pending', 'All'].map((item) => (
          <Button
            key={item}
            role="tab"
            aria-selected={tab === item}
            variant={tab === item ? 'primary' : 'secondary'}
            onClick={() => switchTab(item)}
          >
            {item}
          </Button>
        ))}
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={rows.length === 0}
        emptyTitle="No publisher orders in this view."
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Order ID</th>
                <th scope="col">ISBN</th>
                <th scope="col" className="num">Quantity</th>
                <th scope="col">Order date</th>
                <th scope="col">Status</th>
                <th scope="col">Confirmed at</th>
                <th scope="col" className="num">Action</th>
              </tr>
            </thead>
            <tbody className="stagger-rows">
              {rows.map((o) => (
                <tr key={o.publisherOrderId}>
                  <td className="font-mono-data">#{o.publisherOrderId}</td>
                  <td className="font-mono-data">{o.isbn}</td>
                  <td className="num">{o.quantity}</td>
                  <td>{formatDate(o.orderDate)}</td>
                  <td><StatusChip status={o.status} /></td>
                  <td>{formatDate(o.confirmedAt)}</td>
                  <td className="num">
                    {o.status === 'Pending' ? (
                      <Button size="sm" variant="primary" onClick={() => setConfirming(o)}>Confirm</Button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>

      <Dialog
        open={Boolean(confirming)}
        onClose={() => setConfirming(null)}
        title="Confirm publisher order"
        footer={(
          <>
            <Button variant="quiet" onClick={() => setConfirming(null)}>Cancel</Button>
            <Button variant="primary" loading={submitting} onClick={handleConfirm}>Confirm receipt</Button>
          </>
        )}
      >
        <p className="mb-0">
          Mark as received? Stock will increase by {confirming?.quantity}.
        </p>
      </Dialog>
    </div>
  )
}
