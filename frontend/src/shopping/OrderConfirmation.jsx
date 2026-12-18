import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../shared/Button'
import { formatDate, formatPrice } from '../shared/format'
import './OrderConfirmation.css'

export function OrderConfirmation() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const order = state?.order

  if (!order) {
    return <Navigate to="/orders" replace />
  }

  return (
    <div className="obs-confirm">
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
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <span key={deg} className="obs-confirm__spark" style={{ '--spark-deg': `${deg}deg` }} aria-hidden="true" />
          ))}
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
    </div>
  )
}
