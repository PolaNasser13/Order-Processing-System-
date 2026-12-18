import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookCover } from '../shared/BookCover'
import { Button } from '../shared/Button'
import { CategoryChip } from '../shared/Chip'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { formatPrice } from '../shared/format'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useSession } from '../shared/Session'
import { BookDrawer } from './BookDrawer'
import { searchBooks } from './api'
import { CATEGORIES } from './mocks'
import './BookSearch.css'

const EMPTY_FILTERS = { isbn: '', title: '', author: '', publisher: '', category: '' }

export function BookSearch() {
  const { user } = useSession()
  const navigate = useNavigate()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [submitted, setSubmitted] = useState(EMPTY_FILTERS)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    searchBooks(submitted)
      .then((list) => { if (active) { setBooks(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [submitted, reloadTick])

  const setField = (k) => (e) => setFilters((prev) => ({ ...prev, [k]: e.target.value }))

  const handleSearch = (e) => {
    e.preventDefault()
    setLoading(true)
    setSubmitted({ ...filters })
  }

  const handleReset = () => {
    setFilters(EMPTY_FILTERS)
    setLoading(true)
    setSubmitted(EMPTY_FILTERS)
  }

  const addItemPlaceholder = async (book, qty) => {
    const key = 'alexandria_mock_cart'
    const current = JSON.parse(window.sessionStorage.getItem(key) || '[]')
    const found = current.find((item) => item.isbn === book.isbn)
    const nextQty = (found ? found.quantity : 0) + qty
    if (nextQty > book.stockQuantity) throw new Error('Requested quantity exceeds available stock.')
    if (found) {
      found.quantity = nextQty
      found.lineTotal = nextQty * book.price
    } else {
      current.push({ isbn: book.isbn, title: book.title, category: book.category, unitPrice: book.price, quantity: qty, stockQuantity: book.stockQuantity, lineTotal: qty * book.price })
    }
    window.sessionStorage.setItem(key, JSON.stringify(current))
    window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count: current.length } }))
  }

  return (
    <div>
      <PageHeader
        title="Books"
        subtitle="Search catalog by ISBN, title, author, publisher, or category"
        motif="orbit"
        action={user?.role === 'Admin' && (
          <Button variant="primary" onClick={() => navigate('/admin/books/new')}>
            <Icon name="plus" size={16} /> Add book
          </Button>
        )}
      />

      <form onSubmit={handleSearch} className="obs-panel mb-4">
        <div className="row g-3">
          <div className="col-md-4 col-lg-2"><Field label="ISBN" value={filters.isbn} onChange={setField('isbn')} placeholder="978..." /></div>
          <div className="col-md-4 col-lg-3"><Field label="Title" value={filters.title} onChange={setField('title')} placeholder="Book title" /></div>
          <div className="col-md-4 col-lg-2"><Field label="Author" value={filters.author} onChange={setField('author')} placeholder="Author name" /></div>
          <div className="col-md-6 col-lg-3"><Field label="Publisher" value={filters.publisher} onChange={setField('publisher')} placeholder="Publisher" /></div>
          <div className="col-md-6 col-lg-2">
            <Field as="select" label="Category" value={filters.category} onChange={setField('category')}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Field>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 mt-3">
          <Button type="submit" variant="primary"><Icon name="search" size={16} /> Search</Button>
          <Button variant="quiet" onClick={handleReset}>Clear</Button>
        </div>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={books.length === 0}
        emptyTitle="No books matched your search criteria."
        emptyAction={<Button variant="secondary" onClick={handleReset}>Show all books</Button>}
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-book-list stagger-rows">
          {books.map((book) => {
            const out = book.stockQuantity <= 0
            return (
              <button key={book.isbn} type="button" className="obs-book-row" onClick={() => setSelected(book)}>
                <BookCover title={book.title} category={book.category} size="sm" />
                <div className="obs-book-row__main">
                  <div className="obs-book-row__title font-display">{book.title}</div>
                  <div className="obs-book-row__meta">
                    {book.authors.join(', ')} · {book.publisherName} · {book.publicationYear || '—'}
                  </div>
                </div>
                <CategoryChip category={book.category} />
                <span className="obs-book-row__stock" style={{ color: out ? 'var(--danger)' : 'var(--success)' }}>
                  {out ? 'Out of stock' : `In stock (${book.stockQuantity})`}
                </span>
                <span className="obs-book-row__price font-mono-data">{formatPrice(book.price)}</span>
              </button>
            )
          })}
        </div>
      </DataState>

      <BookDrawer key={selected?.isbn || 'none'} book={selected} onClose={() => setSelected(null)} onAddItem={addItemPlaceholder} />
    </div>
  )
}
