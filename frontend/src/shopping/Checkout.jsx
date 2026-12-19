import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProfile } from '../auth/api'
import { BookCover } from '../shared/BookCover'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { formatPrice } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { checkoutOrder, viewCart } from './api'
import './Checkout.css'

export function Checkout() {
  const navigate = useNavigate()
  const [cart, setCart] = useState({ items: [], totalAmount: 0 })
  const [address, setAddress] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([viewCart(), getProfile('Client').catch(() => null)])
      .then(([cartData, profile]) => {
        if (!active) return
        setCart(cartData)
        setAddress(profile?.shippingAddress || '')
      })
      .catch((err) => { if (active) setLoadError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSubmitting(true)
    const num = cardNumber
    const exp = expiry
    try {
      const order = await checkoutOrder({ cardNumber: num, expiry: exp })
      setCardNumber('')
      setExpiry('')
      navigate(`/order-confirmation/${order.orderId}`, { state: { order }, replace: true })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Checkout" subtitle="Verify summary and provide payment card details" />
      <DataState
        loading={loading}
        error={loadError}
        empty={cart.items.length === 0}
        emptyTitle="Your cart is empty."
        emptyAction={<Button variant="primary" onClick={() => navigate('/books')}>Browse books</Button>}
      >
        <div className="obs-checkout-grid">
          <div className="obs-panel d-flex flex-column gap-3">
            <h2 className="font-display" style={{ fontSize: '1.25rem' }}>Order summary</h2>
            <ul className="obs-checkout-items">
              {cart.items.map((item) => (
                <li key={item.isbn} className="obs-checkout-item">
                  <div className="obs-checkout-item__left">
                    <div className="obs-checkout-item__cover">
                      <BookCover title={item.title} category={item.category || 'Science'} coverUrl={item.coverUrl || null} compact />
                    </div>
                    <span className="obs-checkout-item__title">{item.title} × {item.quantity}</span>
                  </div>
                  <span className="font-mono-data">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            {address && (
              <div className="obs-checkout-addr">
                Shipping to: <span style={{ color: 'var(--text-1)' }}>{address}</span>
              </div>
            )}
            <div className="obs-checkout-total">
              <span>Total</span>
              <span className="font-mono-data">{formatPrice(cart.totalAmount)}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="obs-panel d-flex flex-column gap-3" noValidate>
            <h2 className="font-display" style={{ fontSize: '1.25rem' }}>Payment</h2>
            <Field
              label="Card number"
              className="obs-card-input"
              inputMode="numeric"
              autoComplete="cc-number"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4532015112830366"
            />
            <Field
              label="Expiry (MM/YY)"
              className="obs-card-input"
              autoComplete="cc-exp"
              required
              maxLength={5}
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="12/28"
            />
            {submitError && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{submitError}</div>}
            <Button type="submit" variant="primary" loading={submitting} className="mt-1">
              Place order
            </Button>
          </form>
        </div>
      </DataState>
    </div>
  )
}
