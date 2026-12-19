import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { mockBooks } from '../catalog/mocks'
import { BookCover } from '../shared/BookCover'
import { CATEGORY_LIST, getCategoryMeta } from '../shared/categories'
import { siteName } from '../shared/format'
import { BrandMark, Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { AdminRequestStatus } from './AdminRequestStatus'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'
import './AuthPage.css'

const SHOWCASE_BOOKS = CATEGORY_LIST.map((category) => (
  mockBooks.find((b) => b.category === category)
)).filter(Boolean)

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
      <div className="obs-auth__stage">
        <div className="obs-auth__stage-brand">
          <BrandMark size={28} className="obs-auth__logo" />
          <span className="obs-auth__brand font-display">{siteName}</span>
        </div>

        <div className="obs-auth__showcase" aria-label="Featured book categories">
          {SHOWCASE_BOOKS.map((book, idx) => {
            const meta = getCategoryMeta(book.category)
            const offset = idx % 2 === 1
            return (
              <div key={book.isbn} className={`obs-auth__book ${offset ? 'is-raised' : ''}`}>
                <div className="obs-auth__book-lift">
                  <BookCover
                    title={book.title}
                    author={book.authors.join(', ')}
                    category={book.category}
                  />
                </div>
                <div className="obs-auth__book-cat" style={{ '--cat-accent': meta.color }}>
                  <Icon name={meta.icon} size={14} className="obs-auth__book-icon" />
                  <span>{book.category}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="obs-auth__compact-shelf" aria-hidden="true">
        {SHOWCASE_BOOKS.map((book) => (
          <div key={book.isbn} className="obs-auth__compact-book">
            <BookCover title={book.title} category={book.category} compact />
          </div>
        ))}
      </div>

      <div className="obs-auth__panel-wrap">
        <section className={`obs-auth__card ${leaving ? 'is-leaving' : ''}`} aria-label={heading}>
          <div className="obs-auth__spectrum" aria-hidden="true" />
          <div className="obs-auth__card-brand">
            <BrandMark size={28} className="obs-auth__logo" />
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
