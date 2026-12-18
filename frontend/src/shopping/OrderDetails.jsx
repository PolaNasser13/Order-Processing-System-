import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatDate } from '../shared/format'
import { OrderLines } from '../shared/OrderLines'
import { PageHeader } from '../shared/PageHeader'
import { getMyOrders } from './api'

export function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getMyOrders()
      .then((list) => {
        if (!active) return
        const found = list.find((o) => String(o.orderId) === String(orderId))
        if (!found) throw new Error('Order not found.')
        setOrder(found)
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  return (
    <div>
      <PageHeader
        title={`Order #${orderId}`}
        subtitle={order ? `${formatDate(order.orderDate)} · ${order.shippingAddress}` : ''}
        motif="scroll"
        action={<Button variant="quiet" onClick={() => navigate('/orders')}>Back to orders</Button>}
      />
      <DataState loading={loading} error={error}>
        {order && <OrderLines items={order.items} totalAmount={order.totalAmount} />}
      </DataState>
    </div>
  )
}
