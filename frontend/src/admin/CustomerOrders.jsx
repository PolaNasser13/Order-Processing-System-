import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatDate, formatPrice } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { getCustomerOrders } from './api'

export function CustomerOrders() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState({ customer: null, orders: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    getCustomerOrders(userId)
      .then((res) => { if (active) { setData(res); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [userId, reloadTick])

  const customerName = data.customer ? `${data.customer.firstName} ${data.customer.lastName}` : `Customer #${userId}`

  return (
    <div>
      <PageHeader
        title={customerName}
        subtitle={data.customer ? `${data.customer.email} · ${data.customer.phone}` : ''}
        motif="galileo"
        action={<Button variant="quiet" onClick={() => navigate('/admin/customers')}>Back to customers</Button>}
      />

      <DataState
        loading={loading}
        error={error}
        empty={data.orders.length === 0}
        emptyTitle="This customer has no past orders."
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
              {data.orders.map((o) => (
                <tr key={o.orderId}>
                  <td className="font-mono-data">#{o.orderId}</td>
                  <td>{formatDate(o.orderDate)}</td>
                  <td>{o.shippingAddress}</td>
                  <td className="num font-mono-data">{formatPrice(o.totalAmount)}</td>
                  <td className="num">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/admin/orders/${o.orderId}`)}>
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
