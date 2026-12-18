import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatDate, formatPrice } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { getMyOrders } from './api'

export function MyOrders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getMyOrders()
      .then((list) => { if (active) { setOrders(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadTick])

  return (
    <div>
      <PageHeader title="My orders" subtitle="Past purchases placed with your account" motif="galileo" />
      <DataState
        loading={loading}
        error={error}
        empty={orders.length === 0}
        emptyTitle="You have not placed any orders yet."
        emptyAction={<Button variant="primary" onClick={() => navigate('/books')}>Browse books</Button>}
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Order no</th>
                <th scope="col">Date</th>
                <th scope="col">Shipping address</th>
                <th scope="col" className="num">Total</th>
                <th scope="col" className="num">Details</th>
              </tr>
            </thead>
            <tbody className="stagger-rows">
              {orders.map((o) => (
                <tr key={o.orderId}>
                  <td className="font-mono-data">#{o.orderId}</td>
                  <td>{formatDate(o.orderDate)}</td>
                  <td>{o.shippingAddress}</td>
                  <td className="num font-mono-data">{formatPrice(o.totalAmount)}</td>
                  <td className="num">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/orders/${o.orderId}`)}>
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </div>
  )
}
