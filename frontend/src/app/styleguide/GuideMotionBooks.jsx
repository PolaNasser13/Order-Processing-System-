import { useState } from 'react'
import { triggerFlyToCart } from '../../shared/motion'
import { Button } from '../../shared/ui/Button'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Marquee } from '../../shared/fx/Marquee'
import { Reveal } from '../../shared/fx/Reveal'
import { SplitText } from '../../shared/fx/SplitText'
import { Magnetic } from '../../shared/fx/Magnetic'
import { Tilt } from '../../shared/fx/Tilt'
import { Counter } from '../../shared/fx/Counter'
import { Parallax } from '../../shared/fx/Parallax'
import { Spotlight } from '../../shared/fx/Spotlight'
import { RotatingBadge } from '../../shared/fx/RotatingBadge'
import { Confetti } from '../../shared/fx/Confetti'
import { BookCover } from '../../shared/book/BookCover'
import { Book3D } from '../../shared/book/Book3D'
import { BookSpine } from '../../shared/book/BookSpine'
import { SAMPLE_BOOKS } from '../sampleBooks'

export function GuideMotionBooks({ onAddToCart }) {
  const [burst, setBurst] = useState(false)

  const triggerBurst = () => {
    setBurst(false)
    setTimeout(() => setBurst(true), 20)
  }

  return (
    <section className="sg-band" data-theme="day">
      <SectionHeading folio="SPECIMEN 04 / FX & BOOKS" title="Motion & Procedural Covers" />

      <Marquee items={['SplitText', 'Spotlight', 'FlyToCart', 'Confetti', 'Book3D', 'BookSpine']} />

      <div className="sg-grid-3">
        <div className="sg-box brutal-frame">
          <SplitText as="h3" interactive>Variable Split Headline</SplitText>
          <p><Counter to={984} suffix=" VOLS" /></p>
        </div>

        <Tilt className="sg-box brutal-frame">
          <h4>3D Tilt + Magnetic</h4>
          <Magnetic>
            <Button
              variant="primary"
              cursorLabel="Add"
              onClick={(e) => {
                triggerFlyToCart(e.currentTarget, 'var(--acid-lime)')
                onAddToCart?.(1)
              }}
            >
              Fly to Cart
            </Button>
          </Magnetic>
        </Tilt>

        <div className="sg-box brutal-frame sg-confetti-box">
          <h4>Paper Confetti & Seal</h4>
          <Confetti active={burst} />
          <div className="sg-row">
            <Button variant="ink" onClick={triggerBurst}>Pop Confetti</Button>
            <RotatingBadge size={82} tone="vermilion" />
          </div>
        </div>
      </div>

      <Spotlight
        className="sg-lamp brutal-frame"
        revealLayer={<div className="sg-lamp__bg riso-dots">READING LAMP REVEAL</div>}
      >
        <div className="sg-lamp__fg">
          <Reveal variant="wipe"><h4>Spotlight & Parallax</h4></Reveal>
          <Parallax speed={0.8}>
            <p><Reveal highlightWords>Move pointer across this dark plate to illuminate the hidden risograph dot layer.</Reveal></p>
          </Parallax>
        </div>
      </Spotlight>

      <div className="sg-books">
        <Book3D {...SAMPLE_BOOKS[0]} size="sm" />
        <Book3D {...SAMPLE_BOOKS[4]} size="md" />
        {SAMPLE_BOOKS.slice(6, 11).map((b) => (
          <BookCover key={b.isbn} title={b.title} author={b.author} category={b.category} isbn={b.isbn} size="sm" />
        ))}
        <div className="sg-spines">
          {SAMPLE_BOOKS.slice(11, 15).map((b) => (
            <BookSpine key={b.isbn} title={b.title} author={b.author} category={b.category} price={b.price} callNumber={b.callNumber} />
          ))}
        </div>
      </div>
    </section>
  )
}
