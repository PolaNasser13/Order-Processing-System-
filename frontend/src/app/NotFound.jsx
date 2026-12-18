import { Link } from 'react-router-dom'
import { useSession } from '../shared/Session'

export function NotFound() {
  const { user } = useSession()

  return (
    <div className="container py-5" style={{ position: 'relative', zIndex: 1, maxWidth: '520px' }}>
      <div className="obs-panel d-flex flex-column gap-3">
        <h1 className="font-display" style={{ fontSize: '2rem' }}>Page not found</h1>
        <p style={{ color: 'var(--text-2)', margin: 0 }}>
          The shelf or record you asked for does not exist.
        </p>
        <div>
          <Link
            to={user ? '/books' : '/auth'}
            className="btn"
            style={{
              backgroundColor: 'var(--blue)',
              color: 'var(--blue-ink)',
              borderRadius: 'var(--r-control)',
              padding: 'var(--s-2) var(--s-4)',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            {user ? 'Back to books' : 'Go to sign in'}
          </Link>
        </div>
      </div>
    </div>
  )
}
