import { useInView } from '../hooks/useInView'
import './Reveal.css'

export function Reveal({
  children,
  variant = 'rise',
  delay = 0,
  highlightWords = false,
  className = '',
}) {
  const [ref, inView] = useInView({ once: true })

  if (highlightWords && typeof children === 'string') {
    const words = children.split(' ')
    return (
      <span ref={ref} className={`ink-reveal-words ${inView ? 'is-visible' : ''} ${className}`.trim()}>
        {words.map((word, idx) => (
          <span
            key={idx}
            className="ink-reveal-words__word"
            style={{ transitionDelay: `${idx * 45}ms` }}
          >
            {word}{' '}
          </span>
        ))}
      </span>
    )
  }

  return (
    <div
      ref={ref}
      className={`ink-reveal ink-reveal--${variant} ${inView ? 'is-visible' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </div>
  )
}
