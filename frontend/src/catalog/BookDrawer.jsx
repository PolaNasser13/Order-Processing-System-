import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookCover } from '../shared/BookCover'
import { Button } from '../shared/Button'
import { CategoryChip } from '../shared/Chip'
import { Drawer } from '../shared/Drawer'
import { launchFlyToCart } from '../shared/FlyToCart'
import { formatPrice } from '../shared/format'
import { Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { useToast } from '../shared/Toast'

export function BookDrawer({ book, onClose, onAddItem }) {
  const { user } = useSession()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const coverWrapRef = useRef(null)

  if (!book) return null
  const out = book.stockQuantity <= 0

  const handleAdd = async () => {
    setAdding(true)
    try {
      await onAddItem(book, qty)
      launchFlyToCart(coverWrapRef.current?.firstElementChild)
      setAdded(true)
      showToast(`Added ${qty} x ${book.title} to cart.`)
      setTimeout(() => setAdded(false), 1200)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setAdding(false)
    }
  }

  return (
    <Drawer open={Boolean(book)} onClose={onClose} title="Book details">
      <div className="d-flex flex-column gap-4">
        <div ref={coverWrapRef} className="d-flex justify-content-center">
          <BookCover title={book.title} author={book.authors.join(', ')} category={book.category} size="lg" />
        </div>

        <div>
          <CategoryChip category={book.category} />
          <h3 className="font-display mt-2" style={{ fontSize: '1.5rem' }}>{book.title}</h3>
          <p style={{ color: 'var(--text-2)', margin: '4px 0 0' }}>{book.authors.join(', ')}</p>
        </div>

        <dl className="row g-2 mb-0" style={{ fontSize: '15px' }}>
          <dt className="col-5" style={{ color: 'var(--text-2)' }}>ISBN</dt>
          <dd className="col-7 font-mono-data mb-1">{book.isbn}</dd>
          <dt className="col-5" style={{ color: 'var(--text-2)' }}>Publisher</dt>
          <dd className="col-7 mb-1">{book.publisherName}</dd>
          <dt className="col-5" style={{ color: 'var(--text-2)' }}>Year</dt>
          <dd className="col-7 mb-1 tabular">{book.publicationYear || '—'}</dd>
          <dt className="col-5" style={{ color: 'var(--text-2)' }}>Price</dt>
          <dd className="col-7 font-mono-data mb-1">{formatPrice(book.price)}</dd>
          <dt className="col-5" style={{ color: 'var(--text-2)' }}>Availability</dt>
          <dd className="col-7 mb-0" style={{ color: out ? 'var(--danger)' : 'var(--success)' }}>
            {out ? 'Out of stock' : `In stock (${book.stockQuantity})`}
          </dd>
        </dl>

        {user?.role === 'Client' && (
          <div className="d-flex flex-column gap-3 pt-2" style={{ borderTop: '1px solid var(--line)' }}>
            <div className="d-flex align-items-center justify-content-between">
              <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>Quantity</span>
              <div className="d-inline-flex align-items-center gap-2">
                <Button size="sm" variant="secondary" disabled={out || qty <= 1} onClick={() => setQty((q) => q - 1)}>
                  -
                </Button>
                <span className="tabular px-2" style={{ minWidth: '32px', textAlign: 'center' }}>{qty}</span>
                <Button size="sm" variant="secondary" disabled={out || qty >= book.stockQuantity} onClick={() => setQty((q) => q + 1)}>
                  +
                </Button>
              </div>
            </div>
            <Button variant="primary" disabled={out} loading={adding} onClick={handleAdd}>
              {added ? <><Icon name="check" size={16} /> Added</> : 'Add to cart'}
            </Button>
          </div>
        )}

        {user?.role === 'Admin' && (
          <div className="pt-2" style={{ borderTop: '1px solid var(--line)' }}>
            <Button
              variant="secondary"
              className="w-100"
              onClick={() => {
                onClose()
                navigate(`/admin/books/${encodeURIComponent(book.isbn)}/edit`)
              }}
            >
              <Icon name="edit" size={16} /> Edit book
            </Button>
          </div>
        )}
      </div>
    </Drawer>
  )
}
