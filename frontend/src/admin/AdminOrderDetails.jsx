import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatDate } from '../shared/format'
import { OrderLines } from '../shared/OrderLines'
import { PageHeader } from '../shared/PageHeader'
import { getAdminOrderDetail } from './api'

export function AdminOrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminOrderDetail(orderId)
      .then((res) => { if (active) { setOrder(res); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  return (
    <div>
      <PageHeader
        title={`Order #${orderId}`}
        subtitle={order ? `${order.customerName} · ${formatDate(order.orderDate)} · ${order.shippingAddress}` : ''}
        motif="scroll"
        action={order && (
          <Button variant="quiet" onClick={() => navigate(`/admin/customers/${order.customerId}`)}>
            Customer orders
          </Button>
        )}
      />
      <DataState loading={loading} error={error}>
        {order && <OrderLines items={order.items} totalAmount={order.totalAmount} />}
      </DataState>
    </div>
  )
}
