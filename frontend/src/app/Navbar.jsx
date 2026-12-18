import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useReducedMotion } from '../shared/hooks/useReducedMotion'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/books', label: 'Books' },
  { to: '/cart', label: 'Cart', isCart: true },
  { to: '/orders', label: 'My orders' },
  { to: '/login', label: 'Sign in' },
]

export function Navbar({ cartCount = 0 }) {
  const [hidden, setHidden] = useState(false)
  const [menuPath, setMenuPath] = useState(null)
  const [bumpTick, setBumpTick] = useState(0)
  const reduced = useReducedMotion()
  const { pathname } = useLocation()
  const menuOpen = menuPath === pathname

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (!menuOpen && !reduced) {
        setHidden(y > 140 && y > lastY + 6)
      } else {
        setHidden(false)
      }
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [menuOpen, reduced])

  useEffect(() => {
    const onBump = () => setBumpTick((t) => t + 1)
    window.addEventListener('inkwell:cart-bump', onBump)
    return () => window.removeEventListener('inkwell:cart-bump', onBump)
  }, [])

  return (
    <>
      <header className={`ink-nav ${hidden ? 'is-hidden' : ''}`}>
        <div className="ink-nav__strip font-mono-meta">
          <span>VOL. 04 / LATE-NIGHT EDITION</span>
          <Link to="/design" className="ink-nav__spec">
            SPECIMEN /DESIGN
          </Link>
        </div>
        <div className="ink-nav__bar">
          <Link to="/" className="ink-nav__brand" data-cursor="Home">
            <span className="ink-nav__mark" aria-hidden="true" />
            <span>INKWELL</span>
          </Link>
          <nav className="ink-nav__links" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  data-cart-target={item.isCart ? 'true' : undefined}
                  className={`ink-nav__link font-mono-meta ${active ? 'is-active' : ''}`}
                >
                  <span>{item.label}</span>
                  {item.isCart && (
                    <span
                      key={`${cartCount}-${bumpTick}`}
                      className={`ink-nav__count ${cartCount > 0 || bumpTick > 0 ? 'anim-bump' : ''}`}
                    >
                      {cartCount}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
          <button
            type="button"
            className="ink-nav__burger font-mono-meta"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? 'CLOSE' : 'INDEX'}
          </button>
        </div>
      </header>
      {menuOpen && (
        <div className="ink-mobile-menu" role="dialog" aria-label="Mobile menu">
          <div className="ink-mobile-menu__inner">
            <span className="font-mono-meta ink-mobile-menu__kicker">DIRECTORY / 24H</span>
            <nav className="ink-mobile-menu__list">
              <Link to="/" className="ink-mobile-menu__link" onClick={() => setMenuPath(null)}>Home</Link>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="ink-mobile-menu__link"
                  onClick={() => setMenuPath(null)}
                >
                  {item.label} {item.isCart ? `(${cartCount})` : ''}
                </Link>
              ))}
              <Link to="/design" className="ink-mobile-menu__link" onClick={() => setMenuPath(null)}>
                Design System
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
