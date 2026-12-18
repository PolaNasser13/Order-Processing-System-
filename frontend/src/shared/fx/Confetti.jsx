import { useReducedMotion } from '../hooks/useReducedMotion'
import './Confetti.css'

const SCRAPS = [
  { x: '-78px', r: '-210deg', c: 'var(--acid-lime)', d: '0ms' },
  { x: '-52px', r: '190deg', c: 'var(--vermilion)', d: '30ms' },
  { x: '-28px', r: '-140deg', c: 'var(--gold)', d: '60ms' },
  { x: '-8px', r: '260deg', c: 'var(--rose)', d: '20ms' },
  { x: '16px', r: '-240deg', c: 'var(--paper-bone)', d: '50ms' },
  { x: '36px', r: '175deg', c: 'var(--acid-lime)', d: '10ms' },
  { x: '58px', r: '-190deg', c: 'var(--vermilion)', d: '40ms' },
  { x: '84px', r: '290deg', c: 'var(--gold)', d: '70ms' },
  { x: '-64px', r: '150deg', c: 'var(--rose)', d: '90ms' },
  { x: '24px', r: '-160deg', c: 'var(--cobalt)', d: '80ms' },
  { x: '-40px', r: '220deg', c: 'var(--paper-bone)', d: '110ms' },
  { x: '70px', r: '-270deg', c: 'var(--acid-lime)', d: '100ms' },
]

export function Confetti({ active = false, className = '' }) {
  const reduced = useReducedMotion()
  if (!active || reduced) return null

  return (
    <div className={`ink-confetti ${className}`.trim()} aria-hidden="true">
      {SCRAPS.map((s, idx) => (
        <span
          key={idx}
          className="ink-confetti__scrap"
          style={{
            '--cx': s.x,
            '--cr': s.r,
            backgroundColor: s.c,
            animationDelay: s.d,
          }}
        />
      ))}
    </div>
  )
}
