import './BookSpine.css'

export function BookSpine({
  title,
  author,
  category = 'Science',
  price,
  callNumber = '001',
  onClick,
  className = '',
}) {
  const catKey = category.toLowerCase()

  return (
    <button
      type="button"
      data-category={catKey}
      data-cursor="Pull"
      onClick={onClick}
      className={`ink-spine ${className}`.trim()}
    >
      <span className="ink-spine__code font-mono-meta">{callNumber}</span>
      <span className="ink-spine__title">{title}</span>
      <span className="ink-spine__bottom font-mono-meta">
        <span>{author?.split(' ').pop()}</span>
        {price !== undefined && <strong>${Number(price).toFixed(0)}</strong>}
      </span>
    </button>
  )
}
