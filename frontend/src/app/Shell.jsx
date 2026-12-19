import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { listAdminRequests, logoutUser } from '../auth/api'
import { initialsOf, siteName } from '../shared/format'
import { BrandMark, Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { viewCart } from '../shopping/api'
import './Shell.css'

const CLIENT_LINKS = [
  { to: '/books', label: 'Books', icon: 'book' },
  { to: '/cart', label: 'Cart', icon: 'cart', badge: 'cart' },
  { to: '/orders', label: 'My orders', icon: 'orders' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

const ADMIN_LINKS = [
  { to: '/books', label: 'Books', icon: 'book' },
  { to: '/admin/publishers', label: 'Publishers', icon: 'publisher' },
  { to: '/admin/publisher-orders', label: 'Publisher orders', icon: 'orders' },
  { to: '/admin/customers', label: 'Customers', icon: 'customers' },
  { to: '/admin/reports', label: 'Reports', icon: 'reports' },
  { to: '/admin/requests', label: 'Admin requests', icon: 'requests', badge: 'requests' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

function isLinkActive(to, pathname) {
  if (pathname === to || pathname.startsWith(`${to}/`)) return true
  if (to === '/books' && pathname.startsWith('/admin/books/')) return true
  if (to === '/cart' && (pathname === '/checkout' || pathname.startsWith('/checkout/'))) return true
  if (to === '/orders' && pathname.startsWith('/order-confirmation/')) return true
  if (to === '/admin/customers' && pathname.startsWith('/admin/orders/')) return true
  return false
}

export function Shell({ children }) {
  const { user, signOut } = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuPath, setMenuPath] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [requestCount, setRequestCount] = useState(0)
  const [bumping, setBumping] = useState('')
  const [loadingBar, setLoadingBar] = useState(false)
  const drawerRef = useRef(null)
  const menuBtnRef = useRef(null)
  const bumpTimerRef = useRef(0)
  const navOpen = menuPath === pathname
  const links = user?.role === 'Admin' ? ADMIN_LINKS : CLIENT_LINKS

  useEffect(() => {
    if (user?.role === 'Client') {
      viewCart().then((d) => setCartCount(d.items?.length || 0)).catch(() => {})
    }
  }, [user?.role])

  useEffect(() => {
    if (user?.role === 'Admin' && pathname !== '/admin/requests') {
      listAdminRequests().catch(() => {})
    }
  }, [user?.role, pathname])

  useEffect(() => {
    const onCart = (e) => {
      if (typeof e.detail?.count === 'number') setCartCount(e.detail.count)
      setBumping('cart')
      window.clearTimeout(bumpTimerRef.current)
      bumpTimerRef.current = window.setTimeout(() => setBumping(''), 200)
    }
    const onRequests = (e) => {
      if (typeof e.detail?.count === 'number') setRequestCount(e.detail.count)
    }
    const onLoading = (e) => setLoadingBar(Boolean(e.detail?.active))
    window.addEventListener('cart-changed', onCart)
    window.addEventListener('admin-requests-changed', onRequests)
    window.addEventListener('api-loading', onLoading)
    return () => {
      window.clearTimeout(bumpTimerRef.current)
      window.removeEventListener('cart-changed', onCart)
      window.removeEventListener('admin-requests-changed', onRequests)
      window.removeEventListener('api-loading', onLoading)
    }
  }, [])

  useEffect(() => {
    if (!navOpen) return
    const drawer = drawerRef.current
    const menuBtn = menuBtnRef.current
    const selector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    drawer?.querySelectorAll(selector)?.[0]?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuPath(null)
        menuBtn?.focus()
        return
      }
      if (e.key !== 'Tab' || !drawer) return
      const items = Array.from(drawer.querySelectorAll(selector))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (menuBtn?.isConnected) menuBtn.focus()
    }
  }, [navOpen])

  const activeIdx = links.findIndex((item) => isLinkActive(item.to, pathname))

  const handleSignOut = async () => {
    await logoutUser().catch(() => {})
    signOut()
    navigate('/auth', { replace: true })
  }

  const sidebar = (
    <div className="obs-sidebar__inner">
      <div className="obs-brand">
        <BrandMark size={28} className="obs-brand__mark" />
        <span className="obs-brand__name font-display">{siteName}</span>
      </div>
      <nav className="obs-nav" aria-label="Primary">
        {activeIdx >= 0 && (
          <span className="obs-nav__indicator" aria-hidden="true" style={{ transform: `translateY(${activeIdx * 48}px)` }} />
        )}
        {links.map((item, idx) => (
          <NavLink key={item.to} to={item.to} data-cart-target={item.badge === 'cart' ? 'true' : undefined} aria-current={idx === activeIdx ? 'page' : undefined} className={`obs-nav__item ${idx === activeIdx ? 'is-active' : ''}`}>
            <span className="obs-nav__left"><Icon name={item.icon} size={20} /><span>{item.label}</span></span>
            {item.badge && (
              <span className={`obs-nav__badge tabular ${bumping === item.badge ? 'is-bumping' : ''}`}>
                {item.badge === 'cart' ? cartCount : requestCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="obs-sidebar__foot">
        {user && (
          <div className="obs-user">
            {user.profileImage ? (
              <img src={`/uploads/${user.profileImage}`} alt="" className="obs-user__avatar" />
            ) : (
              <span className="obs-user__initials" aria-hidden="true">{initialsOf(user.firstName, user.lastName)}</span>
            )}
            <div className="obs-user__meta">
              <div className="obs-user__name">{user.firstName} {user.lastName}</div>
              <div className="obs-user__role">{user.role}</div>
            </div>
          </div>
        )}
        <button type="button" className="obs-signout" onClick={handleSignOut}>
          <Icon name="logout" size={16} /><span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="obs-shell">
      <aside className="obs-sidebar">{sidebar}</aside>
      <header className="obs-topbar">
        <span className="obs-brand__name font-display">{siteName}</span>
        <button ref={menuBtnRef} type="button" className="obs-topbar__menu" aria-label="Open navigation menu" aria-expanded={navOpen} onClick={() => setMenuPath(pathname)}>
          <Icon name="menu" size={18} />
        </button>
      </header>
      {navOpen && (
        <div className="obs-nav-backdrop" role="presentation" onClick={() => setMenuPath(null)}>
          <div ref={drawerRef} className="obs-nav-drawer" role="dialog" aria-modal="true" aria-label="Navigation" onClick={(e) => e.stopPropagation()}>
            <div className="obs-nav-drawer__head">
              <span className="font-display">{siteName}</span>
              <button type="button" className="obs-topbar__menu" aria-label="Close navigation menu" onClick={() => setMenuPath(null)}>
                <Icon name="x" size={18} />
              </button>
            </div>
            {sidebar}
          </div>
        </div>
      )}
      <div className="obs-stage">
        {loadingBar && <div className="obs-loading-bar" aria-hidden="true" />}
        <main key={pathname} className="obs-main route-enter">{children || <Outlet />}</main>
      </div>
    </div>
  )
}
