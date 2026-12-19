import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatDate, formatPrice } from '../shared/format'
import { getMyOrder } from './api'
import './OrderConfirmation.css'

export function OrderConfirmation() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getMyOrder(orderId)
      .then((found) => {
        if (!active) return
        if (!found) throw new Error('Order not found.')
        setOrder(found)
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  return (
    <div className="obs-confirm">
      <DataState loading={loading} error={error}>
        {order && (
          <div className="obs-panel obs-confirm__card">
            <div className="obs-confirm__emblem">
              <svg viewBox="0 0 88 88" className="obs-confirm__svg" aria-hidden="true">
                <defs>
                  <linearGradient id="obsConfirmGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--cyan)" />
                    <stop offset="35%" stopColor="var(--blue)" />
                    <stop offset="70%" stopColor="var(--violet)" />
                    <stop offset="100%" stopColor="var(--magenta)" />
                  </linearGradient>
                </defs>
                <circle cx="44" cy="44" r="36" fill="none" stroke="var(--line)" strokeWidth="2" />
                <circle cx="44" cy="44" r="36" fill="none" stroke="url(#obsConfirmGrad)" strokeWidth="2.5" className="obs-confirm__ring" />
                <path d="M29 45l10 10 20-21" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="obs-confirm__check" />
              </svg>
            </div>

            <h1 className="font-display" style={{ fontSize: '2rem' }}>Order placed</h1>
            <dl className="row g-2 mb-0 w-100 obs-confirm__meta">
              <dt className="col-5">Order number</dt>
              <dd className="col-7 font-mono-data">#{order.orderId}</dd>
              <dt className="col-5">Order date</dt>
              <dd className="col-7">{formatDate(order.orderDate)}</dd>
              <dt className="col-5">Total amount</dt>
              <dd className="col-7 font-mono-data">{formatPrice(order.totalAmount)}</dd>
            </dl>

            <div className="d-flex flex-wrap gap-2 justify-content-center">
              <Button variant="primary" onClick={() => navigate(`/orders/${order.orderId}`)}>View order details</Button>
              <Button variant="secondary" onClick={() => navigate('/books')}>Browse books</Button>
            </div>
          </div>
        )}
      </DataState>
    </div>
  )
}
