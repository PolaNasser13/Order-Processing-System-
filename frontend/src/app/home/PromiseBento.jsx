import { useInView } from '../../shared/hooks/useInView'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Counter } from '../../shared/fx/Counter'
import { Reveal } from '../../shared/fx/Reveal'
import './PromiseBento.css'

export function PromiseBento() {
  const [viewRef, inView] = useInView()

  return (
    <section ref={viewRef} data-theme="night" className={`ink-bento ${inView ? '' : 'anim-paused'}`}>
      <div className="ink-bento__inner">
        <SectionHeading
          folio="03 / PRESSROOM GUARANTEES"
          title="Built Like an Archive"
          subtitle="Four mechanical promises running behind every checkout and publisher restock."
        />

        <div className="ink-bento__grid">
          <Reveal variant="rise" className="ink-tile ink-tile--wide ink-tile--cobalt brutal-frame">
            <div className="ink-tile__svg-wrap" aria-hidden="true">
              <svg viewBox="0 0 120 70" className="ink-tile__svg">
                <rect x="8" y="14" width="104" height="42" stroke="currentColor" strokeWidth="2.5" fill="none" />
                <g className="ink-tile__loupe">
                  <circle cx="42" cy="35" r="14" stroke="var(--acid-lime)" strokeWidth="3" fill="none" />
                  <line x1="52" y1="45" x2="64" y2="57" stroke="var(--acid-lime)" strokeWidth="3.5" />
                </g>
              </svg>
            </div>
            <div className="ink-tile__stat"><Counter to={12480} suffix="+" /></div>
            <h3>Fast Indexed Search</h3>
            <p>Instant lookups across ISBN, author, title, publisher, and all five academic shelves.</p>
          </Reveal>

          <Reveal variant="rise" delay={90} className="ink-tile ink-tile--lime brutal-frame">
            <div className="ink-tile__svg-wrap" aria-hidden="true">
              <svg viewBox="0 0 80 70" className="ink-tile__svg">
                <rect x="14" y="14" width="52" height="42" stroke="currentColor" strokeWidth="2.5" fill="none" />
                <path className="ink-tile__check" d="M26 36l9 9 19-20" stroke="currentColor" strokeWidth="3.5" fill="none" />
              </svg>
            </div>
            <div className="ink-tile__stat"><Counter to={100} suffix="%" /></div>
            <h3>Verified Checkout</h3>
            <p>Atomic database transactions verify stock and validate cards before sealing an order.</p>
          </Reveal>

          <Reveal variant="rise" delay={160} className="ink-tile ink-tile--vermilion brutal-frame">
            <div className="ink-tile__svg-wrap" aria-hidden="true">
              <svg viewBox="0 0 90 70" className="ink-tile__svg">
                <line x1="6" y1="54" x2="84" y2="54" stroke="currentColor" strokeWidth="2.5" strokeDasharray="8 6" className="ink-tile__track" />
                <g className="ink-tile__wheel">
                  <rect x="22" y="18" width="38" height="28" stroke="currentColor" strokeWidth="2.5" fill="none" />
                  <circle cx="30" cy="50" r="6" fill="currentColor" />
                  <circle cx="52" cy="50" r="6" fill="currentColor" />
                </g>
              </svg>
            </div>
            <div className="ink-tile__stat"><Counter to={24} suffix="H" /></div>
            <h3>Ships Fast</h3>
            <p>Same-night press packing and direct shipping address tracking on every order.</p>
          </Reveal>

          <Reveal variant="rise" delay={240} className="ink-tile ink-tile--wide ink-tile--dark brutal-frame">
            <div className="ink-tile__svg-wrap" aria-hidden="true">
              <svg viewBox="0 0 120 70" className="ink-tile__svg">
                <path d="M20 56 A 40 40 0 0 1 100 56" stroke="currentColor" strokeWidth="3" fill="none" />
                <line x1="60" y1="56" x2="60" y2="24" stroke="var(--vermilion)" strokeWidth="3.5" className="ink-tile__needle" />
                <circle cx="60" cy="56" r="5" fill="var(--acid-lime)" />
              </svg>
            </div>
            <div className="ink-tile__stat"><Counter to={5} suffix=" THRESHOLD" /></div>
            <h3>Stock Always Monitored</h3>
            <p>Database triggers automatically raise publisher replenishment orders whenever inventory dips.</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
