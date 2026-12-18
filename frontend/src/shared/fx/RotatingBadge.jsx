import { useId } from 'react'
import { useInView } from '../hooks/useInView'
import './RotatingBadge.css'

export function RotatingBadge({
  text = 'INKWELL PRESS • OPEN ALL NIGHT • ',
  size = 116,
  tone = 'lime',
  className = '',
}) {
  const id = useId().replace(/:/g, '')
  const [ref, inView] = useInView()

  return (
    <div
      ref={ref}
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`ink-seal ink-seal--${tone} ${inView ? '' : 'anim-paused'} ${className}`.trim()}
      aria-label={text}
    >
      <svg viewBox="0 0 120 120" className="ink-seal__ring anim-spin-slow">
        <defs>
          <path id={`seal-${id}`} d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
        </defs>
        <text className="ink-seal__text font-mono-meta">
          <textPath href={`#seal-${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="ink-seal__core" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
          <path d="M4 5h7v14H4zM13 5h7v14h-7z" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </span>
    </div>
  )
}
