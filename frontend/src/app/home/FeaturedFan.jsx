import { useState } from 'react'
import { triggerFlyToCart } from '../../shared/motion'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Button } from '../../shared/ui/Button'
import { Badge } from '../../shared/ui/Badge'
import { PriceTag } from '../../shared/ui/PriceTag'
import { Reveal } from '../../shared/fx/Reveal'
import { Tilt } from '../../shared/fx/Tilt'
import { BookCover } from '../../shared/book/BookCover'
import { BookSpine } from '../../shared/book/BookSpine'
import { SAMPLE_BOOKS } from '../sampleBooks'
import './FeaturedFan.css'

export function FeaturedFan({ onAddToCart }) {
  const fanBooks = [SAMPLE_BOOKS[0], SAMPLE_BOOKS[3], SAMPLE_BOOKS[6], SAMPLE_BOOKS[9]]
  const shelfBooks = SAMPLE_BOOKS.slice(0, 8)
  const [selected, setSelected] = useState(shelfBooks[1])

  return (
    <section className="ink-fan" data-theme="day">
      <div className="ink-fan__inner">
        <SectionHeading
          folio="02 / FANNED EDITION & SPINE STACK"
          title="Pull From the Shelf"
          subtitle="Hover any card in the fanned hand or slide a spine forward to inspect its catalog entry."
          scribble
        />

        <div className="ink-fan__split">
          <Reveal variant="tilt" className="ink-fan__hand" aria-label="Fanned featured books">
            {fanBooks.map((book, idx) => (
              <div
                key={book.isbn}
                className="ink-fan__card"
                style={{ '--fan-deg': `${(idx - 1.5) * 7}deg`, '--fan-idx': idx }}
                onClick={() => setSelected(book)}
              >
                <Tilt maxDeg={8}>
                  <BookCover
                    title={book.title}
                    author={book.author}
                    category={book.category}
                    isbn={book.isbn}
                  />
                </Tilt>
              </div>
            ))}
          </Reveal>

          <div className="ink-fan__desk brutal-frame">
            <div className="ink-fan__desk-head font-mono-meta">
              <Badge tone="gold">{selected.callNumber}</Badge>
              <span>{selected.publisher} • {selected.publicationYear}</span>
            </div>
            <h3 className="ink-fan__desk-title">{selected.title}</h3>
            <p className="ink-fan__desk-author font-mono-meta">by {selected.author}</p>
            <p className="ink-fan__desk-blurb">{selected.blurb}</p>
            <div className="ink-fan__desk-foot">
              <PriceTag amount={selected.price} size="lg" />
              <Button
                variant="primary"
                cursorLabel="Add"
                onClick={(e) => {
                  triggerFlyToCart(e.currentTarget, 'var(--vermilion)')
                  onAddToCart?.(1)
                }}
              >
                Add to Cart
              </Button>
            </div>
          </div>
        </div>

        <div className="ink-fan__shelf-wrap">
          <div className="ink-fan__shelf" role="list" aria-label="Library spines">
            {shelfBooks.map((book) => (
              <BookSpine
                key={book.isbn}
                title={book.title}
                author={book.author}
                category={book.category}
                price={book.price}
                callNumber={book.callNumber}
                onClick={() => setSelected(book)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
