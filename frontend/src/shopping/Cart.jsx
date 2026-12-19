import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookCover } from '../shared/BookCover'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { formatPrice } from '../shared/format'
import { Icon } from '../shared/Icon'
import { prefersReducedMotion } from '../shared/motion'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { validateCartQuantity } from '../shared/validation'
import { removeCartItem, updateCartItem, viewCart } from './api'
import './Cart.css'

export function Cart() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [cart, setCart] = useState({ items: [], totalAmount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingIsbn, setRemovingIsbn] = useState('')
  const [qtyErrors, setQtyErrors] = useState({})
  const [reloadTick, setReloadTick] = useState(0)
  const removeTimerRef = useRef(0)

  useEffect(() => () => window.clearTimeout(removeTimerRef.current), [])

  useEffect(() => {
    let active = true
    viewCart()
      .then((data) => { if (active) { setCart(data); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadTick])

  const changeQty = async (item, quantity) => {
    const msg = validateCartQuantity(quantity, item.stockQuantity)
    if (msg) {
      setQtyErrors((p) => ({ ...p, [item.isbn]: msg }))
      return
    }
    setQtyErrors((p) => ({ ...p, [item.isbn]: '' }))
    try {
      const next = await updateCartItem({ isbn: item.isbn, quantity })
      setCart(next)
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const removeItem = (isbn) => {
    setRemovingIsbn(isbn)
    const off = prefersReducedMotion()
    const run = async () => {
      try {
        const next = await removeCartItem({ isbn })
        setCart(next)
        showToast('Item removed from cart.')
      } catch (err) {
        showToast(err.message, 'error')
      } finally {
        setRemovingIsbn('')
      }
    }
    window.clearTimeout(removeTimerRef.current)
    if (off) {
      run()
      return
    }
    removeTimerRef.current = window.setTimeout(run, 200)
  }

  return (
    <div>
      <PageHeader title="Cart" subtitle="Review selected books before checkout" />
      <DataState
        loading={loading}
        error={error}
        empty={cart.items.length === 0}
        emptyTitle="Your cart is empty."
        emptyAction={<Button variant="primary" onClick={() => navigate('/books')}>Browse books</Button>}
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="d-flex flex-column gap-4">
          <div className="obs-cart-list">
            {cart.items.map((item) => (
              <div key={item.isbn} className={`obs-cart-item ${removingIsbn === item.isbn ? 'is-removing' : ''}`}>
                <div className="obs-cart-item__inner">
                  <div className="obs-cart-row">
                    <div className="obs-cart-row__cover">
                      <BookCover title={item.title} category={item.category || 'Science'} coverUrl={item.coverUrl || null} compact />
                    </div>
                    <div className="obs-cart-row__info">
                      <div className="obs-cart-row__title font-display">{item.title}</div>
                      <div className="obs-cart-row__unit font-mono-data">Unit: {formatPrice(item.unitPrice)}</div>
                    </div>
                    <div className="d-flex flex-column align-items-center">
                      <div className="d-inline-flex align-items-center gap-2">
                        <Button size="sm" variant="secondary" aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => changeQty(item, item.quantity - 1)}>-</Button>
                        <span className="tabular px-2" style={{ minWidth: '28px', textAlign: 'center' }}>{item.quantity}</span>
                        <Button size="sm" variant="secondary" aria-label="Increase quantity" disabled={item.quantity >= item.stockQuantity} onClick={() => changeQty(item, item.quantity + 1)}>+</Button>
                      </div>
                      {(qtyErrors[item.isbn] || item.quantity > item.stockQuantity) && (
                        <div className="obs-field__error mt-1" aria-live="polite">
                          {qtyErrors[item.isbn] || `Only ${item.stockQuantity} in stock`}
                        </div>
                      )}
                    </div>
                    <div className="obs-cart-row__total font-mono-data">{formatPrice(item.lineTotal)}</div>
                    <Button size="sm" variant="quiet" aria-label={`Remove ${item.title}`} onClick={() => removeItem(item.isbn)}>
                      <Icon name="trash" size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="obs-panel d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Grand total</div>
              <div className="font-mono-data" style={{ fontSize: '1.6rem', fontWeight: 600 }}>{formatPrice(cart.totalAmount)}</div>
            </div>
            <Button variant="primary" onClick={() => navigate('/checkout')}>Checkout</Button>
          </div>
        </div>
      </DataState>
    </div>
  )
}
