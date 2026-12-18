import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { SplitText } from '../../shared/fx/SplitText'
import { Spotlight } from '../../shared/fx/Spotlight'
import { RotatingBadge } from '../../shared/fx/RotatingBadge'
import { Magnetic } from '../../shared/fx/Magnetic'
import { Button } from '../../shared/ui/Button'
import { Badge } from '../../shared/ui/Badge'
import { Book3D } from '../../shared/book/Book3D'
import { useInView } from '../../shared/hooks/useInView'
import { useMediaFine } from '../../shared/hooks/useMediaFine'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { SAMPLE_BOOKS } from '../sampleBooks'
import './HeroSection.css'

const MOTES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 17 + 5) % 94}%`,
  top: `${(idx * 29 + 8) % 88}%`,
  delay: `${(idx % 6) * 450}ms`,
  size: `${3 + (idx % 4) * 2}px`,
}))

export function HeroSection() {
  const navigate = useNavigate()
  const [viewRef, inView] = useInView()
  const stackRef = useRef(null)
  const fine = useMediaFine()
  const reduced = useReducedMotion()
  const heroBooks = [SAMPLE_BOOKS[0], SAMPLE_BOOKS[3], SAMPLE_BOOKS[12]]

  const onPointerMove = (e) => {
    if (!fine || reduced || !stackRef.current) return
    const rect = stackRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    stackRef.current.style.setProperty('--hx', nx.toFixed(3))
    stackRef.current.style.setProperty('--hy', ny.toFixed(3))
  }

  const revealLayer = (
    <div className="ink-hero__hidden">
      <div className="ink-hero__sun riso-dots" />
      <div className="ink-hero__outline" aria-hidden="true">
        MIDNIGHT PRESS
      </div>
    </div>
  )

  return (
    <section
      ref={viewRef}
      data-theme="night"
      onPointerMove={onPointerMove}
      className={`ink-hero ${inView ? '' : 'anim-paused'}`}
    >
      <Spotlight revealLayer={revealLayer} className="ink-hero__lamp">
        <div className="ink-hero__motes" aria-hidden="true">
          {MOTES.map((m) => (
            <span
              key={m.id}
              className="ink-hero__mote anim-drift"
              style={{ left: m.left, top: m.top, width: m.size, height: m.size, animationDelay: m.delay }}
            />
          ))}
        </div>

        <div className="ink-hero__meta font-mono-meta">
          <Badge tone="lime">NOCTURNAL ARCHIVE</Badge>
          <span>FOLIO 01 / OPEN 24 HOURS</span>
          <span>5 DISCIPLINES • 15 FEATURED PLATES</span>
        </div>

        <div className="ink-hero__grid">
          <div className="ink-hero__copy">
            <SplitText as="h1" interactive className="ink-hero__title">
              THE LIBRARY THAT NEVER SLEEPS
            </SplitText>
            <p className="ink-hero__lead">
              Rare academic press runs, risograph editions, and tactile volumes across Science, Art,
              Religion, History, and Geography.
            </p>
            <div className="ink-hero__actions">
              <Magnetic>
                <Button variant="primary" size="lg" onClick={() => document.getElementById('shelves')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })}>
                  Explore Shelves
                </Button>
              </Magnetic>
              <Button variant="ink" size="lg" onClick={() => navigate('/design')}>
                Inspect /design
              </Button>
            </div>
          </div>

          <div ref={stackRef} className="ink-hero__stage">
            <div className="ink-hero__layer ink-hero__layer--badge">
              <RotatingBadge text="INKWELL PRESS • 24H EDITION • " tone="lime" />
            </div>
            <div className="ink-hero__layer ink-hero__layer--card brutal-frame">
              <span className="font-mono-meta">DUE DATE: NEVER</span>
              <strong>INDEX: SCI / ART / GEO</strong>
            </div>
            <div className="ink-hero__layer ink-hero__layer--b3 anim-float-alt">
              <Book3D {...heroBooks[2]} size="sm" />
            </div>
            <div className="ink-hero__layer ink-hero__layer--b2 anim-float">
              <Book3D {...heroBooks[1]} size="md" />
            </div>
            <div className="ink-hero__layer ink-hero__layer--b1">
              <Book3D {...heroBooks[0]} size="lg" />
            </div>
          </div>
        </div>
      </Spotlight>
    </section>
  )
}
