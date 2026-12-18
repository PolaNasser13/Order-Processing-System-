import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, withMotionMedia } from '../../shared/motion'
import { triggerFlyToCart } from '../../shared/motion'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Button } from '../../shared/ui/Button'
import { Badge } from '../../shared/ui/Badge'
import { PriceTag } from '../../shared/ui/PriceTag'
import { BookCover } from '../../shared/book/BookCover'
import { CATEGORY_WORLDS, SAMPLE_BOOKS } from '../sampleBooks'
import './CategoryShelves.css'

export function CategoryShelves({ onAddToCart }) {
  const [activeSlug, setActiveSlug] = useState('science')
  const wrapRef = useRef(null)
  const trackRef = useRef(null)

  useGSAP(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return

    return withMotionMedia(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 992px)', () => {
        const scrollAmt = () => Math.max(0, track.scrollWidth - wrap.clientWidth)
        const tween = gsap.to(track, {
          x: () => -scrollAmt(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            pin: true,
            scrub: 0.7,
            end: () => `+=${scrollAmt()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                CATEGORY_WORLDS.length - 1,
                Math.floor(self.progress * CATEGORY_WORLDS.length)
              )
              setActiveSlug(CATEGORY_WORLDS[idx].slug)
            },
          },
        })
        return () => {
          tween.kill()
          ScrollTrigger.refresh()
        }
      })
      return () => mm.revert()
    })
  }, { scope: wrapRef })

  return (
    <section
      id="shelves"
      ref={wrapRef}
      data-category={activeSlug}
      className="ink-shelves"
    >
      <div className="ink-shelves__head">
        <SectionHeading
          folio="01 / CARD-CATALOG DRAWERS"
          title="Five Color Worlds"
          subtitle="Each shelf owns its ink palette. Scroll sideways through the drawers or jump straight to a discipline."
          scribble
        />
        <div className="ink-shelves__pills">
          {CATEGORY_WORLDS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setActiveSlug(w.slug)}
              className={`ink-shelves__pill font-mono-meta ${activeSlug === w.slug ? 'is-active' : ''}`}
            >
              {w.id}
            </button>
          ))}
        </div>
      </div>

      <div ref={trackRef} className="ink-shelves__track">
        {CATEGORY_WORLDS.map((world) => {
          const books = SAMPLE_BOOKS.filter((b) => b.category === world.id)
          return (
            <article key={world.id} data-category={world.slug} className="ink-drawer-card brutal-frame">
              <header className="ink-drawer-card__top">
                <span className="font-mono-meta">{world.drawer}</span>
                <Badge tone="paper">{books.length} VOLUMES</Badge>
              </header>
              <h3 className="ink-drawer-card__name">{world.id}</h3>
              <p className="ink-drawer-card__tag">{world.tagline}</p>
              <div className="ink-drawer-card__books">
                {books.map((book) => (
                  <div key={book.isbn} className="ink-drawer-book">
                    <BookCover
                      title={book.title}
                      author={book.author}
                      category={book.category}
                      isbn={book.isbn}
                      size="sm"
                    />
                    <div className="ink-drawer-book__foot">
                      <PriceTag amount={book.price} size="sm" animate={false} />
                      <Button
                        size="sm"
                        variant="paper"
                        cursorLabel="Add"
                        onClick={(e) => {
                          triggerFlyToCart(e.currentTarget, 'var(--cat-accent)')
                          onAddToCart?.(1)
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
