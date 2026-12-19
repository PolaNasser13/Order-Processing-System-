import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useSession } from '../shared/Session'
import { addToCart } from '../shopping/api'
import { BookCard } from './BookCard'
import { BookDrawer } from './BookDrawer'
import { CategoryTabs } from './CategoryTabs'
import { searchBooks } from './api'
import './BookSearch.css'
import './CatalogShelf.css'

const EMPTY_FILTERS = { isbn: '', title: '', author: '', publisher: '', category: '' }

function SkeletonGrid() {
  return (
    <div className="obs-book-grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="obs-book-skel">
          <div className="obs-book-skel__cover" />
          <div className="obs-book-skel__line" />
          <div className="obs-book-skel__line is-short" />
        </div>
      ))}
    </div>
  )
}

export function BookSearch() {
  const { user } = useSession()
  const navigate = useNavigate()
  const gridRef = useRef(null)
  const [colCount, setColCount] = useState(5)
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

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return undefined
    const measure = () => {
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length
      if (cols > 0) setColCount(cols)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(grid)
    return () => ro.disconnect()
  }, [loading, books.length])

  const setField = (k) => (e) => setFilters((prev) => ({ ...prev, [k]: e.target.value }))

  const selectCategory = (category) => {
    const next = { ...filters, category }
    setFilters(next)
    setLoading(true)
    setSubmitted(next)
  }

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

  const handleAddItem = (book, qty) => addToCart({ isbn: book.isbn, quantity: qty })

  return (
    <div>
      <PageHeader
        title="Books"
        subtitle="Browse by category or search by ISBN, title, author, and publisher"
        action={user?.role === 'Admin' && (
          <Button variant="primary" onClick={() => navigate('/admin/books/new')}>
            <Icon name="plus" size={16} /> Add book
          </Button>
        )}
      />

      <div className="obs-catalog-filter">
        <CategoryTabs selected={submitted.category} onSelect={selectCategory} />
        <form onSubmit={handleSearch} className="obs-search-panel">
          <div className="row g-3">
            <div className="col-sm-6 col-md-3"><Field label="ISBN" value={filters.isbn} onChange={setField('isbn')} placeholder="978..." /></div>
            <div className="col-sm-6 col-md-3"><Field label="Title" value={filters.title} onChange={setField('title')} placeholder="Book title" /></div>
            <div className="col-sm-6 col-md-3"><Field label="Author" value={filters.author} onChange={setField('author')} placeholder="Author" /></div>
            <div className="col-sm-6 col-md-3"><Field label="Publisher" value={filters.publisher} onChange={setField('publisher')} placeholder="Publisher" /></div>
          </div>
          <div className="d-flex flex-wrap gap-2 mt-3">
            <Button type="submit" variant="primary"><Icon name="search" size={16} /> Search</Button>
            <Button variant="quiet" onClick={handleReset}>Clear</Button>
          </div>
        </form>
      </div>

      {loading ? (
        <SkeletonGrid />
      ) : (
        <DataState
          loading={false}
          error={error}
          empty={books.length === 0}
          emptyTitle="No books matched your search criteria."
          emptyAction={<Button variant="secondary" onClick={handleReset}>Show all books</Button>}
          onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
        >
          <div ref={gridRef} className="obs-book-grid">
            {books.map((book, idx) => {
              const isFirstInRow = idx % colCount === 0
              const isLastInRow = (idx % colCount === colCount - 1) || (idx === books.length - 1)
              return (
                <BookCard
                  key={book.isbn}
                  book={book}
                  onSelect={setSelected}
                  hasDivider={!isFirstInRow}
                  isFirstInRow={isFirstInRow}
                  isLastInRow={isLastInRow}
                />
              )
            })}
          </div>
        </DataState>
      )}

      <BookDrawer book={selected} onClose={() => setSelected(null)} onAddItem={handleAddItem} />
    </div>
  )
}
