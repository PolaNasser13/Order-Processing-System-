import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useMediaFine } from '../shared/hooks/useMediaFine'
import { useReducedMotion } from '../shared/hooks/useReducedMotion'
import './Footer.css'

const LETTERS = 'INKWELL'.split('')

export function Footer() {
  const lettersRef = useRef([])
  const fine = useMediaFine()
  const reduced = useReducedMotion()

  const onMove = (e) => {
    if (!fine || reduced) return
    lettersRef.current.forEach((node) => {
      if (!node) return
      const r = node.getBoundingClientRect()
      const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
      const prox = Math.max(0, 1 - dist / 220)
      node.style.fontVariationSettings = `'wght' ${Math.round(450 + prox * 350)}, 'wdth' ${Math.round(78 + prox * 22)}`
      node.style.transform = `translateY(${(-prox * 14).toFixed(1)}px)`
    })
  }

  const onLeave = () => {
    lettersRef.current.forEach((node) => {
      if (!node) return
      node.style.fontVariationSettings = ''
      node.style.transform = ''
    })
  }

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="ink-footer" data-theme="night">
      <div className="ink-footer__top">
        <div className="ink-footer__col">
          <span className="font-mono-meta ink-footer__eyebrow">COLOPHON / 24H ARCHIVE</span>
          <p className="ink-footer__note">
            An open-shelf bookstore pressing monographs across Science, Art, Religion, History, and Geography.
          </p>
        </div>
        <div className="ink-footer__col">
          <span className="font-mono-meta ink-footer__eyebrow">DIRECTORY</span>
          <ul className="ink-footer__links font-mono-meta">
            <li><Link to="/books">Books</Link></li>
            <li><Link to="/cart">Cart</Link></li>
            <li><Link to="/orders">My orders</Link></li>
            <li><Link to="/login">Sign in</Link></li>
            <li><Link to="/design">Design System</Link></li>
          </ul>
        </div>
        <div className="ink-footer__col ink-footer__topcol">
          <span className="font-mono-meta ink-footer__eyebrow">RETURN TO COVER</span>
          <button
            type="button"
            className="ink-footer__topbook"
            onClick={scrollTop}
            aria-label="Back to top"
            data-cursor="Top"
          >
            <span className="ink-footer__topcover font-mono-meta">TOP</span>
            <span className="ink-footer__toppages" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="ink-footer__wordmark" onPointerMove={onMove} onPointerLeave={onLeave}>
        {LETTERS.map((ch, idx) => (
          <span
            key={idx}
            ref={(el) => { lettersRef.current[idx] = el }}
            className="ink-footer__letter"
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="ink-footer__base font-mono-meta">
        <span>ISSN 2026-04 / PRINTED IN XAMPP PRESSROOM</span>
        <span>INKWELL BOOKS</span>
      </div>
    </footer>
  )
}
