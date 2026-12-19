import { BookCover } from '../shared/BookCover'
import { CategoryChip } from '../shared/Chip'
import { formatPrice } from '../shared/format'
import './BookCard.css'

export function BookCard({ book, onSelect }) {
  const out = book.stockQuantity <= 0
  const authorLine = book.authors.join(', ')

  return (
    <button type="button" className="obs-book-card" onClick={() => onSelect(book)}>
      <div className="obs-book-card__cover-lift">
        <BookCover title={book.title} author={authorLine} category={book.category} />
      </div>
      <div className="obs-book-card__body">
        <div className="obs-book-card__title font-display">{book.title}</div>
        <div className="obs-book-card__authors">{authorLine}</div>
        <div className="obs-book-card__chip">
          <CategoryChip category={book.category} />
        </div>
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
