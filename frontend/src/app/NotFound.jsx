import { useNavigate } from 'react-router-dom'
import { Button } from '../shared/ui/Button'
import { Badge } from '../shared/ui/Badge'
import './NotFound.css'

export function NotFound() {
  const navigate = useNavigate()

  return (
    <section className="ink-404" data-theme="day">
      <div className="ink-404__card brutal-frame">
        <Badge tone="vermilion" stamp>FOLIO MISSING / 404</Badge>
        <h1 className="ink-404__code">404</h1>
        <svg className="ink-404__art" viewBox="0 0 240 120" fill="none" aria-hidden="true">
          <rect x="20" y="18" width="84" height="84" fill="var(--acid-lime)" stroke="currentColor" strokeWidth="2.5" />
          <polygon points="104,18 148,18 136,42 152,64 134,88 146,102 104,102" fill="var(--paper-bone)" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="192" cy="56" r="24" stroke="var(--vermilion)" strokeWidth="3" strokeDasharray="6 4" className="anim-spin-slow" />
          <path d="M182 46l20 20M202 46l-20 20" stroke="var(--ink-midnight)" strokeWidth="3" />
        </svg>
        <p className="ink-404__copy">
          This route is either on another teammate&apos;s branch or slipped between press runs.
        </p>
        <div className="ink-404__actions">
          <Button variant="primary" onClick={() => navigate('/')}>Back to Home</Button>
          <Button variant="paper" onClick={() => navigate('/design')}>View Style Guide</Button>
        </div>
      </div>
    </section>
  )
}
