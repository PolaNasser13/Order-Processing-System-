import { useState } from 'react'
import './Card.css'

export function Card({
  children,
  variant = 'plate',
  category,
  flippable = false,
  backContent = null,
  crumpled = false,
  className = '',
}) {
  const [flipped, setFlipped] = useState(false)

  if (flippable) {
    return (
      <div
        className={`ink-card-flip ${flipped ? 'is-flipped' : ''} ${className}`.trim()}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setFlipped((f) => !f)
          }
        }}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        data-cursor="Flip"
      >
        <div className="ink-card-flip__inner">
          <div className={`ink-card ink-card--${variant} ink-card-flip__face`}>
            {children}
          </div>
          <div className={`ink-card ink-card--${variant} ink-card-flip__face ink-card-flip__back`}>
            {backContent}
          </div>
        </div>
      </div>
    )
  }

  return (
    <article
      data-category={category || undefined}
      className={`ink-card ink-card--${variant} ${crumpled ? 'anim-crumple' : ''} ${className}`.trim()}
    >
      {children}
    </article>
  )
}
