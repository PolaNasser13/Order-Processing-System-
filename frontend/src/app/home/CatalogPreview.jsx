import { useState } from 'react'
import { triggerFlyToCart } from '../../shared/motion'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Tabs } from '../../shared/ui/Tabs'
import { Input } from '../../shared/ui/Input'
import { Button } from '../../shared/ui/Button'
import { Badge } from '../../shared/ui/Badge'
import { PriceTag } from '../../shared/ui/PriceTag'
import { EmptyState } from '../../shared/ui/EmptyState'
import { Toast } from '../../shared/ui/Toast'
import { BookCover } from '../../shared/book/BookCover'
import { Reveal } from '../../shared/fx/Reveal'
import { SAMPLE_BOOKS } from '../sampleBooks'
import './CatalogPreview.css'

const CATEGORIES = ['All', 'Science', 'Art', 'Religion', 'History', 'Geography']

export function CatalogPreview({ onAddToCart }) {
  const [activeTab, setActiveTab] = useState('All')
  const [query, setQuery] = useState('')
  const [toastMsg, setToastMsg] = useState('')

  const filtered = SAMPLE_BOOKS.filter((book) => {
    const matchCat = activeTab === 'All' || book.category === activeTab
    const q = query.trim().toLowerCase()
    const matchQ = !q || book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q) || book.isbn.includes(q)
    return matchCat && matchQ
  })

  const tabItems = CATEGORIES.map((cat) => ({
    id: cat,
    label: cat,
    count: cat === 'All' ? SAMPLE_BOOKS.length : SAMPLE_BOOKS.filter((b) => b.category === cat).length,
  }))

  return (
    <section className="ink-catalog" data-theme="day">
      <div className="ink-catalog__inner">
        <div className="ink-catalog__top">
          <SectionHeading
            folio="05 / SAMPLE ARCHIVE INDEX"
            title="Open Stacks"
            subtitle="Stand-in sample catalog before the live database endpoints mount. Filter by shelf or search by ISBN."
          />
          <div className="ink-catalog__search">
            <Input
              label="Filter Titles / Author / ISBN"
              placeholder="Search Optics, Risograph, 978-..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs items={tabItems} activeId={activeTab} onChange={setActiveTab} />

        {toastMsg && (
          <div className="ink-catalog__toast">
            <Toast message={toastMsg} tone="success" onClose={() => setToastMsg('')} />
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching volumes"
            description="Reset your filter or search another discipline."
            action={<Button onClick={() => { setActiveTab('All'); setQuery('') }}>Reset Filter</Button>}
          />
        ) : (
          <div className="ink-catalog__grid">
            {filtered.map((book, idx) => (
              <Reveal key={book.isbn} variant="rise" delay={(idx % 4) * 50} className="ink-plate">
                <BookCover
                  title={book.title}
                  author={book.author}
                  category={book.category}
                  isbn={book.isbn}
                />
                <div className="ink-plate__body">
                  <div className="ink-plate__tags">
                    <Badge tone={book.stockQuantity <= book.threshold ? 'vermilion' : 'lime'}>
                      {book.stockQuantity <= book.threshold ? `LOW STOCK (${book.stockQuantity})` : `IN STOCK (${book.stockQuantity})`}
                    </Badge>
                  </div>
                  <div className="ink-plate__foot">
                    <PriceTag amount={book.price} size="md" animate={false} />
                    <Button
                      size="sm"
                      variant="primary"
                      cursorLabel="Add"
                      onClick={(e) => {
                        triggerFlyToCart(e.currentTarget, 'var(--vermilion)')
                        onAddToCart?.(1)
                        setToastMsg(`Added "${book.title}"`)
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
