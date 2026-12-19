import { Book3D } from '../shared/Book3D'
import { getCategoryMeta } from '../shared/categories'
import { formatPrice } from '../shared/format'
import './BookCard.css'

export function BookCard({ book, onSelect, hasDivider = false, isFirstInRow = false, isLastInRow = false }) {
  const out = book.stockQuantity <= 0
  const authorLine = book.authors.join(', ')
  const meta = getCategoryMeta(book.category)
  const cls = [
    'obs-book-card',
    hasDivider ? 'has-divider' : '',
    isFirstInRow ? 'is-first' : '',
    isLastInRow ? 'is-last' : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      type="button"
      className={cls}
      onClick={() => onSelect(book)}
    >
      <div className="obs-book-card__stage">
        <Book3D
          isbn={book.isbn}
          title={book.title}
          author={authorLine}
          category={book.category}
          coverUrl={book.coverUrl || null}
          outOfStock={out}
        />
        <span className="obs-book-card__rail" aria-hidden="true" />
      </div>
      <div className="obs-book-card__labels">
        <span className="obs-book-card__eyebrow" style={{ color: meta.color }}>
          {book.category}
        </span>
        <div className="obs-book-card__title font-display">{book.title}</div>
        <div className="obs-book-card__authors">{authorLine}</div>
        <div className="obs-book-card__foot">
          <span className="obs-book-card__price font-mono-data">{formatPrice(book.price)}</span>
          <span className={`obs-book-card__stock ${out ? 'is-out' : 'is-in'}`}>
            <span className="obs-book-card__dot" aria-hidden="true" />
            {out ? 'Out of stock' : `In stock (${book.stockQuantity})`}
          </span>
        </div>
      </div>
    </button>
  )
}
