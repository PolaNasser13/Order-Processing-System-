import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProfile } from '../auth/api'
import { BookCover } from '../shared/BookCover'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { formatPrice } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useHintFlash } from '../shared/useHintFlash'
import {
  LIMITS,
  focusFirstInvalid,
  formatCardDisplay,
  formatExpiryDisplay,
  sanitizeDigits,
  validateCardNumber,
  validateExpiry,
} from '../shared/validation'
import { checkoutOrder, viewCart } from './api'
import './Checkout.css'

const sanitizeCard = (raw) => sanitizeDigits(String(raw ?? '').replace(/ /g, ''), LIMITS.cardDigits)
const sanitizeExpiry = (raw) => sanitizeDigits(String(raw ?? '').replace(/\//g, ''), LIMITS.expiryDigits)

export function Checkout() {
  const navigate = useNavigate()
  const formRef = useRef(null)
  const { hints, sanitizeEvent } = useHintFlash()
  const [cart, setCart] = useState({ items: [], totalAmount: 0 })
  const [address, setAddress] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => () => {
    setCardNumber('')
    setExpiry('')
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([viewCart(), getProfile().catch(() => null)])
      .then(([cartData, profile]) => {
        if (!active) return
        setCart(cartData)
        setAddress(profile?.shippingAddress || '')
      })
      .catch((err) => { if (active) setLoadError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const onCardChange = (e) => {
    const next = sanitizeEvent('cardNumber', e, sanitizeCard, formatCardDisplay)
    setCardNumber(next)
    if (touched.cardNumber) setErrors((p) => ({ ...p, cardNumber: validateCardNumber(next) }))
  }

  const onExpiryChange = (e) => {
    const next = sanitizeEvent('expiry', e, sanitizeExpiry, formatExpiryDisplay)
    setExpiry(next)
    if (touched.expiry) setErrors((p) => ({ ...p, expiry: validateExpiry(next) }))
  }

  const onBlur = (k) => () => {
    setTouched((p) => ({ ...p, [k]: true }))
    setErrors((p) => ({
      ...p,
      [k]: k === 'cardNumber' ? validateCardNumber(cardNumber) : validateExpiry(expiry),
    }))
  }

  const missingAddress = !address.trim()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (missingAddress) {
      setSubmitError('Please add a shipping address to your profile first.')
      return
    }
    const nextErrors = {
      cardNumber: validateCardNumber(cardNumber),
      expiry: validateExpiry(expiry),
    }
    setTouched({ cardNumber: true, expiry: true })
    setErrors(nextErrors)
    if (nextErrors.cardNumber || nextErrors.expiry) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setSubmitting(true)
    const num = cardNumber.replace(/ /g, '')
    const exp = expiry.trim()
    try {
      const order = await checkoutOrder({ cardNumber: num, expiry: exp })
      navigate(`/order-confirmation/${order.orderId}`, { state: { order }, replace: true })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setCardNumber('')
      setExpiry('')
      setTouched({})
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
            {missingAddress ? (
              <div className="obs-alert obs-alert--error" role="alert">
                No shipping address on file. <Link to="/profile">Add one in your profile</Link> before placing your order.
              </div>
            ) : (
              <div className="obs-checkout-addr">
                Shipping to: <span style={{ color: 'var(--text-1)' }}>{address}</span>
              </div>
            )}
            <div className="obs-checkout-total">
              <span>Total</span>
              <span className="font-mono-data">{formatPrice(cart.totalAmount)}</span>
            </div>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="obs-panel d-flex flex-column gap-2" noValidate>
            <h2 className="font-display mb-2" style={{ fontSize: '1.25rem' }}>Payment</h2>
            <Field
              label="Card number"
              name="cardNumber"
              className="obs-card-input"
              inputMode="numeric"
              autoComplete="cc-number"
              spellCheck={false}
              maxLength={23}
              required
              value={cardNumber}
              onChange={onCardChange}
              onBlur={onBlur('cardNumber')}
              error={errors.cardNumber}
              hint={hints.cardNumber}
              placeholder="4532 0151 1283 0366"
            />
            <Field
              label="Expiry (MM/YY)"
              name="expiry"
              className="obs-card-input"
              inputMode="numeric"
              autoComplete="cc-exp"
              spellCheck={false}
              maxLength={5}
              required
              value={expiry}
              onChange={onExpiryChange}
              onBlur={onBlur('expiry')}
              error={errors.expiry}
              hint={hints.expiry}
              placeholder="12/28"
            />
            {submitError && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{submitError}</div>}
            <Button type="submit" variant="primary" loading={submitting} disabled={missingAddress} className="mt-2">
              Place order
            </Button>
          </form>
        </div>
      </DataState>
    </div>
  )
}
