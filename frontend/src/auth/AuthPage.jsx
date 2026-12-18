import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { siteName } from '../shared/format'
import { useSession } from '../shared/Session'
import { AdminRequestStatus } from './AdminRequestStatus'
import { Orrery } from './Orrery'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import './AuthPage.css'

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
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.dispatchEvent(new CustomEvent('sky-warp'))
    if (reduced) {
      signIn(signedUser)
      navigate('/books', { replace: true })
      return
    }
    setLeaving(true)
    setTimeout(() => {
      signIn(signedUser)
      navigate('/books', { replace: true })
    }, 360)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setPendingResult(null)
  }

  const heading = mode === 'signin' ? 'Sign in' : 'Sign up'

  return (
    <div className="obs-auth">
      <div className="obs-auth__orrery">
        <Orrery />
      </div>

      <div className="obs-auth__panel-wrap">
        <section className={`obs-auth__card ${leaving ? 'is-leaving' : ''}`} aria-label={heading}>
          <div className="obs-auth__spectrum" aria-hidden="true" />
          <div className="obs-auth__brand font-display">{siteName}</div>
          <h1 className="obs-auth__title font-display">{heading}</h1>

          <div className="obs-auth__tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`obs-auth__tab ${mode === 'signin' ? 'is-active' : ''}`}
              onClick={() => switchMode('signin')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`obs-auth__tab ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign up
            </button>
          </div>

          {!pendingResult && (
            <div className="obs-seg-wrap">
              <span className="obs-seg-wrap__label">Account type</span>
              <div className="obs-seg" role="radiogroup" aria-label="Account type">
                <span className={`obs-seg__thumb ${accountType === 'Admin' ? 'is-right' : ''}`} aria-hidden="true" />
                {['Client', 'Admin'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    role="radio"
                    aria-checked={accountType === role}
                    className={`obs-seg__btn ${accountType === role ? 'is-active' : ''}`}
                    onClick={() => setAccountType(role)}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div key={pendingResult ? 'status' : mode} className="obs-auth__body">
            {pendingResult ? (
              <AdminRequestStatus result={pendingResult} onReset={() => switchMode('signin')} />
            ) : mode === 'signin' ? (
              <SignInForm accountType={accountType} onSuccess={handleSuccess} />
            ) : (
              <SignUpForm
                accountType={accountType}
                onSuccess={handleSuccess}
                onAdminPending={setPendingResult}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
