import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CategoryChip } from '../shared/Chip'
import { siteName } from '../shared/format'
import { Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { AdminRequestStatus } from './AdminRequestStatus'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import './AuthPage.css'

const CATEGORIES = ['Science', 'Art', 'Religion', 'History', 'Geography']

export function AuthPage() {
  const { user, signIn } = useSession()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin')
  const [accountType, setAccountType] = useState('Client')
  const [pendingResult, setPendingResult] = useState(null)
  const [leaving, setLeaving] = useState(false)

  if (user && !leaving) {
    return <Navigate to="/books" replace />
  }

  const handleSuccess = (signedUser) => {
    const off = document.documentElement.dataset.motion === 'off'
    window.dispatchEvent(new CustomEvent('sky-warp'))
    if (off) {
      signIn(signedUser)
      navigate('/books', { replace: true })
      return
    }
    setLeaving(true)
    setTimeout(() => {
      signIn(signedUser)
      navigate('/books', { replace: true })
    }, 700)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setPendingResult(null)
  }

  const heading = mode === 'signin' ? 'Sign in' : 'Sign up'

  return (
    <div className="obs-auth">
      <div className="obs-auth__stage">
        <div className="obs-auth__legend" aria-label="Book categories">
          {CATEGORIES.map((c) => <CategoryChip key={c} category={c} />)}
        </div>
      </div>

      <div className="obs-auth__panel-wrap">
        <section className={`obs-auth__card ${leaving ? 'is-leaving' : ''}`} aria-label={heading}>
          <div className="obs-auth__spectrum" aria-hidden="true" />
          <div className="obs-auth__brand-row">
            <span className="obs-auth__logo" aria-hidden="true">
              <span className="obs-auth__logo-dot" />
            </span>
            <span className="obs-auth__brand font-display">{siteName}</span>
          </div>
          <h1 className="obs-auth__title font-display">{heading}</h1>

          <div className="obs-seg obs-seg--pill" role="tablist" aria-label="Authentication mode">
            <span className={`obs-seg__thumb ${mode === 'signup' ? 'is-right' : ''}`} aria-hidden="true" />
            <button type="button" role="tab" aria-selected={mode === 'signin'} className={`obs-seg__btn ${mode === 'signin' ? 'is-active' : ''}`} onClick={() => switchMode('signin')}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={`obs-seg__btn ${mode === 'signup' ? 'is-active' : ''}`} onClick={() => switchMode('signup')}>
              Sign up
            </button>
          </div>

          {!pendingResult && (
            <div className="obs-seg-wrap">
              <span className="obs-seg-wrap__label">Account type</span>
              <div className="obs-seg" role="radiogroup" aria-label="Account type">
                <span className={`obs-seg__thumb ${accountType === 'Admin' ? 'is-right' : ''}`} aria-hidden="true" />
                {['Client', 'Admin'].map((role) => (
                  <button key={role} type="button" role="radio" aria-checked={accountType === role} className={`obs-seg__btn ${accountType === role ? 'is-active' : ''}`} onClick={() => setAccountType(role)}>
                    <Icon name={role === 'Admin' ? 'shield' : 'user'} size={15} />
                    <span>{role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div key={pendingResult ? 'status' : mode} className="obs-auth__body">
            {pendingResult ? (
              <AdminRequestStatus result={pendingResult} onBack={() => switchMode('signin')} />
            ) : mode === 'signin' ? (
              <SignInForm accountType={accountType} onSuccess={handleSuccess} onSwitchMode={() => switchMode('signup')} />
            ) : (
              <SignUpForm accountType={accountType} onSuccess={handleSuccess} onAdminPending={setPendingResult} onSwitchMode={() => switchMode('signin')} />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
