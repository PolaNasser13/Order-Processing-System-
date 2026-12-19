import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Book3D } from '../shared/Book3D'
import { Button } from '../shared/Button'
import { CategoryChip } from '../shared/Chip'
import { Drawer } from '../shared/Drawer'
import { launchFlyToCart } from '../shared/FlyToCart'
import { formatPrice } from '../shared/format'
import { Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { useToast } from '../shared/Toast'
import { validateCartQuantity } from '../shared/validation'

export function BookDrawer({ book, onClose, onAddItem }) {
  const { user } = useSession()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [cachedBook, setCachedBook] = useState(book)
  const [prevBook, setPrevBook] = useState(book)
  const [qty, setQty] = useState(1)
  const [qtyError, setQtyError] = useState('')
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const coverWrapRef = useRef(null)
  const addedTimerRef = useRef(0)

  if (book !== prevBook) {
    setPrevBook(book)
    if (book) {
      setCachedBook(book)
      setQty(1)
      setQtyError('')
      setAdded(false)
    }
  }

  useEffect(() => () => window.clearTimeout(addedTimerRef.current), [])

  const shown = book || cachedBook
  const out = !shown || shown.stockQuantity <= 0

  const handleAdd = async () => {
    if (!shown) return
    const msg = validateCartQuantity(qty, shown.stockQuantity)
    if (msg) { setQtyError(msg); return }
    setQtyError('')
    setAdding(true)
    try {
      await onAddItem(shown, qty)
      launchFlyToCart(coverWrapRef.current?.firstElementChild)
      setAdded(true)
      showToast(`Added ${qty} x ${shown.title} to cart.`)
      window.clearTimeout(addedTimerRef.current)
      addedTimerRef.current = window.setTimeout(() => setAdded(false), 1200)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setAdding(false)
    }
  }

  return (
    <Drawer open={Boolean(book)} onClose={onClose} title="Book details">
      {shown && (
        <div className="d-flex flex-column gap-4">
          <div ref={coverWrapRef} className="d-flex justify-content-center">
            <div style={{ width: '180px' }}>
              <Book3D
                isbn={shown.isbn}
                title={shown.title}
                author={shown.authors.join(', ')}
                category={shown.category}
                coverUrl={shown.coverUrl || null}
                outOfStock={out}
              />
            </div>
          </div>

          <div>
            <CategoryChip category={shown.category} />
            <h3 className="font-display mt-2 mb-0" style={{ fontSize: '1.5rem' }}>{shown.title}</h3>
            <p style={{ color: 'var(--text-2)', margin: '4px 0 0' }}>{shown.authors.join(', ')}</p>
          </div>

          <dl className="row g-2 mb-0" style={{ fontSize: '15px' }}>
            <dt className="col-5" style={{ color: 'var(--text-2)' }}>ISBN</dt>
            <dd className="col-7 font-mono-data mb-1">{shown.isbn}</dd>
            <dt className="col-5" style={{ color: 'var(--text-2)' }}>Publisher</dt>
            <dd className="col-7 mb-1">{shown.publisherName}</dd>
            <dt className="col-5" style={{ color: 'var(--text-2)' }}>Year</dt>
            <dd className="col-7 mb-1 tabular">{shown.publicationYear || '—'}</dd>
            <dt className="col-5" style={{ color: 'var(--text-2)' }}>Price</dt>
            <dd className="col-7 font-mono-data mb-1">{formatPrice(shown.price)}</dd>
            <dt className="col-5" style={{ color: 'var(--text-2)' }}>Availability</dt>
            <dd className="col-7 mb-0" style={{ color: out ? 'var(--danger)' : 'var(--success)' }}>
              {out ? 'Out of stock' : `In stock (${shown.stockQuantity})`}
            </dd>
          </dl>

          {user?.role === 'Client' && (
            <div className="d-flex flex-column gap-3 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
              <div className="d-flex align-items-center justify-content-between">
                <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>Quantity</span>
                <div className="d-inline-flex align-items-center gap-2">
                  <Button size="sm" variant="secondary" aria-label="Decrease quantity" disabled={out || qty <= 1} onClick={() => setQty((q) => q - 1)}>
                    -
                  </Button>
                  <span className="tabular px-2" style={{ minWidth: '32px', textAlign: 'center' }}>{qty}</span>
                  <Button size="sm" variant="secondary" aria-label="Increase quantity" disabled={out || qty >= shown.stockQuantity} onClick={() => { setQtyError(''); setQty((q) => q + 1) }}>
                    +
                  </Button>
                </div>
              </div>
              {qtyError && <div className="obs-field__error" aria-live="polite">{qtyError}</div>}
              <Button variant="primary" className="w-100" disabled={out} loading={adding} onClick={handleAdd}>
                {added ? <><Icon name="check" size={16} /> Added</> : 'Add to cart'}
              </Button>
            </div>
          )}

          {user?.role === 'Admin' && (
            <div className="pt-3" style={{ borderTop: '1px solid var(--line)' }}>
              <Button
                variant="secondary"
                className="w-100"
                onClick={() => {
                  onClose()
                  navigate(`/admin/books/${encodeURIComponent(shown.isbn)}/edit`)
                }}
              >
                <Icon name="edit" size={16} /> Edit book
              </Button>
            </div>
          )}
        </div>
      )}
    </Drawer>
  )
}
