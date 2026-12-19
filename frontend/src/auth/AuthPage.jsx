import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CATEGORY_LIST } from '../shared/categories'
import { CategoryBook } from '../shared/CategoryBook'
import { siteName } from '../shared/format'
import { BrandMark, Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { AdminRequestStatus } from './AdminRequestStatus'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import './AuthStage.css'
import './AuthCard.css'

const DUST_MOTES = [
  { left: '6%', size: 2, drift: '14px', rise: '92px', dur: '11s', delay: '-1s' },
  { left: '14%', size: 1.5, drift: '-10px', rise: '116px', dur: '13s', delay: '-4s' },
  { left: '22%', size: 2, drift: '8px', rise: '84px', dur: '10s', delay: '-7s' },
  { left: '31%', size: 2.5, drift: '-12px', rise: '128px', dur: '14s', delay: '-2s' },
  { left: '39%', size: 1.5, drift: '16px', rise: '104px', dur: '12s', delay: '-9s' },
  { left: '47%', size: 2, drift: '-8px', rise: '136px', dur: '15s', delay: '-5s' },
  { left: '54%', size: 1.5, drift: '12px', rise: '96px', dur: '11.5s', delay: '-3s' },
  { left: '63%', size: 2, drift: '-14px', rise: '118px', dur: '13.5s', delay: '-8s' },
  { left: '72%', size: 2.5, drift: '10px', rise: '110px', dur: '12.5s', delay: '-6s' },
  { left: '80%', size: 1.5, drift: '-11px', rise: '88px', dur: '10.5s', delay: '-0.5s' },
  { left: '87%', size: 2, drift: '9px', rise: '122px', dur: '14.5s', delay: '-10s' },
  { left: '94%', size: 1.5, drift: '-9px', rise: '100px', dur: '12s', delay: '-4.5s' },
]

export function AuthPage() {
  const { user, signIn } = useSession()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin')
  const [accountType, setAccountType] = useState('Client')
  const [pendingResult, setPendingResult] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const leaveTimerRef = useRef(0)

  useEffect(() => () => window.clearTimeout(leaveTimerRef.current), [])

  if (user && !leaving) {
    return <Navigate to="/books" replace />
  }

  const handleSuccess = (signedUser) => {
    const off = document.documentElement.dataset.motion === 'off'
    if (off) {
      signIn(signedUser)
      navigate('/books', { replace: true })
      return
    }
    setLeaving(true)
    window.clearTimeout(leaveTimerRef.current)
    leaveTimerRef.current = window.setTimeout(() => {
      signIn(signedUser)
      navigate('/books', { replace: true })
    }, 200)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setPendingResult(null)
  }

  const heading = mode === 'signin' ? 'Sign in' : 'Sign up'

  return (
    <div className="obs-auth">
      <header className="obs-auth__brand-bar">
        <BrandMark size={28} className="obs-auth__logo" />
        <span className="obs-auth__brand font-display">{siteName}</span>
      </header>

      <div className="obs-auth__shelf-wrap">
        <div className="obs-auth__motes" aria-hidden="true">
          {DUST_MOTES.map((m, i) => (
            <span
              key={i}
              className="obs-auth__mote"
              style={{
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                '--m-drift': m.drift,
                '--m-rise': m.rise,
                '--m-dur': m.dur,
                '--m-delay': m.delay,
              }}
            />
          ))}
        </div>
        <div className="obs-auth__shelf" aria-label="Book categories">
          {CATEGORY_LIST.map((category, idx) => (
            <CategoryBook key={category} category={category} index={idx} />
          ))}
        </div>
        <div className="obs-auth__shelf-line" aria-hidden="true" />
      </div>

      <div className="obs-auth__panel-wrap">
        <section className={`obs-auth__card ${leaving ? 'is-leaving' : ''}`} aria-label={heading}>
          <span className="obs-auth__ribbon" aria-hidden="true" />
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
