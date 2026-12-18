import './Skeleton.css'

export function Skeleton({ variant = 'book', className = '' }) {
  if (variant === 'book') {
    return (
      <div className={`ink-skel ink-skel--book ${className}`.trim()} aria-hidden="true">
        <span className="ink-skel__spine" />
        <span className="ink-skel__band" />
        <span className="ink-skel__band ink-skel__band--short" />
      </div>
    )
  }

  return <div className={`ink-skel ink-skel--${variant} ${className}`.trim()} aria-hidden="true" />
}
