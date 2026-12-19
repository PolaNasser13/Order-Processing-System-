import { useRef } from 'react'
import { BookCover } from './BookCover'
import { getCategoryMeta } from './categories'
import { SpineTinyMark } from './coverMarks'
import './Book3D.css'

function isbnThickness(isbn = '') {
  let hash = 0
  for (let i = 0; i < isbn.length; i += 1) {
    hash = (hash * 31 + isbn.charCodeAt(i)) % 997
  }
  return 12 + (hash % 15)
}

function canTilt(event) {
  if (event.pointerType === 'touch') return false
  if (document.documentElement.dataset.motion === 'off') return false
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

export function Book3D({
  isbn = '',
  title,
  author = '',
  category = 'Science',
  outOfStock = false,
  className = '',
}) {
  const rootRef = useRef(null)
  const meta = getCategoryMeta(category)
  const j = meta.jacket
  const thickness = isbnThickness(isbn || title)

  const handlePointerMove = (e) => {
    const el = rootRef.current
    if (!el || !canTilt(e)) return
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1))
    el.style.setProperty('--ry', `${(nx * 8).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`)
  }

  const handlePointerLeave = () => {
    const el = rootRef.current
    if (!el) return
    el.style.removeProperty('--ry')
    el.style.removeProperty('--rx')
  }

  return (
    <div
      ref={rootRef}
      className={`obs-book3d ${outOfStock ? 'is-out' : ''} ${className}`.trim()}
      style={{
        '--book-d': `${thickness}px`,
        '--cover-field': j.field,
        '--cover-text': j.text,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
    >
      <span className="obs-book3d__shadow" />
      <div className="obs-book3d__body">
        <div className="obs-book3d__spine">
          <SpineTinyMark category={category} color={j.text} />
          <span className="obs-book3d__spine-title font-display">{title}</span>
        </div>
        <div className="obs-book3d__pages" />
        <div className="obs-book3d__top" />
        <div className="obs-book3d__front">
          <BookCover title={title} author={author} category={category} outOfStock={outOfStock} />
          <span className="obs-book3d__light" />
        </div>
      </div>
    </div>
  )
}
