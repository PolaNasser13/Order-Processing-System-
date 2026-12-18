import { SectionHeading } from '../../shared/ui/SectionHeading'
import { Badge } from '../../shared/ui/Badge'
import { Reveal } from '../../shared/fx/Reveal'
import './HowItWorks.css'

const STEPS = [
  {
    code: '01',
    stamp: 'CATALOG',
    title: 'Browse Live Editions',
    copy: 'Filter by ISBN, title, author, publisher, or one of the five category color worlds.',
  },
  {
    code: '02',
    stamp: 'CART',
    title: 'Stack Your Bag',
    copy: 'Adjust rolling quantities on the desk and see live stock counts before checkout.',
  },
  {
    code: '03',
    stamp: 'PAID',
    title: 'Verify & Stamp Paid',
    copy: 'Card checks, stock deduction, and customer order logging run atomically in MySQL.',
  },
  {
    code: '04',
    stamp: 'PRESS',
    title: 'Replenish Automatically',
    copy: 'When stock falls past threshold, triggers issue publisher restock orders without delay.',
  },
]

export function HowItWorks() {
  return (
    <section className="ink-how" data-theme="day">
      <div className="ink-how__inner">
        <SectionHeading
          folio="04 / PRESS TO DOORSTEP"
          title="How It Works"
          subtitle="Follow the inked press thread from first search to final stamped receipt."
        />

        <div className="ink-how__stage">
          <svg className="ink-how__thread" viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="scroll-draw"
              d="M 10 60 C 160 10, 260 110, 440 60 C 610 10, 720 110, 890 60"
              fill="none"
              stroke="var(--vermilion)"
              strokeWidth="4"
              strokeDasharray="1100"
            />
          </svg>

          <div className="ink-how__steps">
            {STEPS.map((step, idx) => (
              <Reveal key={step.code} variant="stamp" delay={idx * 80} className="ink-step brutal-frame">
                <div className="ink-step__head">
                  <span className="ink-step__num font-mono-meta">{step.code}</span>
                  <Badge tone="paid">{step.stamp}</Badge>
                </div>
                <h3 className="ink-step__title">{step.title}</h3>
                <p className="ink-step__copy">
                  <Reveal highlightWords>{step.copy}</Reveal>
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
