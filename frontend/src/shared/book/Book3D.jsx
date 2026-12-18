import { BookCover } from './BookCover'
import './Book3D.css'

export function Book3D({
  title,
  author,
  category = 'Science',
  isbn = '',
  size = 'md',
  openOnHover = true,
  className = '',
}) {
  const catKey = category.toLowerCase()

  return (
    <div
      data-category={catKey}
      className={`ink-book3d ink-book3d--${size} ${openOnHover ? 'is-interactive' : ''} ${className}`.trim()}
    >
      <div className="ink-book3d__stack">
        <div className="ink-book3d__pages" aria-hidden="true" />
        <div className="ink-book3d__spine font-mono-meta" aria-hidden="true">
          <span>{title}</span>
        </div>
        <div className="ink-book3d__front">
          <BookCover title={title} author={author} category={category} isbn={isbn} size={size} />
        </div>
      </div>
      <div className="ink-book3d__shadow" aria-hidden="true" />
    </div>
  )
}
