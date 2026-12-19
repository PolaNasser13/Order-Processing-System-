import { useRef, useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { useHintFlash } from '../shared/useHintFlash'
import {
  LIMITS,
  focusFirstInvalid,
  sanitizePassword,
  sanitizeUsername,
  validatePassword,
  validateUsername,
} from '../shared/validation'
import { signInUser } from './api'

export function SignInForm({ accountType, onSuccess, onSwitchMode }) {
  const formRef = useRef(null)
  const { hints, sanitizeEvent } = useHintFlash()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const check = (key, val) => (
    key === 'username'
      ? validateUsername(val, { required: true, checkLength: false })
      : validatePassword(val, { required: true, minLength: LIMITS.signInMinLength })
  )

  const onBlur = (key, val) => () => {
    const clean = key === 'username' ? val.trim() : val
    if (key === 'username') setUsername(clean)
    setTouched((p) => ({ ...p, [key]: true }))
    setErrors((p) => ({ ...p, [key]: check(key, clean) }))
  }

  const onUsername = (e) => {
    const next = sanitizeEvent('username', e, sanitizeUsername)
    setUsername(next)
    if (touched.username) setErrors((p) => ({ ...p, username: check('username', next) }))
  }

  const onPassword = (e) => {
    const next = sanitizeEvent('password', e, sanitizePassword)
    setPassword(next)
    if (touched.password) setErrors((p) => ({ ...p, password: check('password', next) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const cleanUser = username.trim()
    setUsername(cleanUser)
    const nextErrors = {
      username: check('username', cleanUser),
      password: check('password', password),
    }
    setTouched({ username: true, password: true })
    setErrors(nextErrors)
    if (nextErrors.username || nextErrors.password) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setLoading(true)
    try {
      const user = await signInUser({ accountType, username: cleanUser, password })
      onSuccess(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="d-flex flex-column gap-2 obs-auth__form" noValidate>
      <Field
        label="Username"
        name="username"
        icon="user"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={LIMITS.usernameMax}
        required
        value={username}
        onChange={onUsername}
        onBlur={onBlur('username', username)}
        error={errors.username}
        hint={hints.username}
        placeholder="Enter username"
      />
      <Field
        label="Password"
        name="password"
        type={showPw ? 'text' : 'password'}
        icon="lock"
        autoComplete="current-password"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={LIMITS.passwordMax}
        required
        value={password}
        onChange={onPassword}
        onBlur={onBlur('password', password)}
        error={errors.password}
        hint={hints.password}
        placeholder="Enter password"
        endAction={(
          <button
            type="button"
            className="obs-auth__eye"
            aria-label={showPw ? 'Hide password' : 'Show password'}
            onClick={() => setShowPw((s) => !s)}
          >
            <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
          </button>
        )}
      />
      {error && (
        <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">
          {error}
        </div>
      )}
      <Button type="submit" variant="primary" loading={loading} className="w-100 obs-auth__submit mt-2">
        Sign in
      </Button>
      <p className="obs-auth__switch">
        Need an account?{' '}
        <button type="button" className="obs-auth__switch-link" onClick={onSwitchMode}>
          Sign up
        </button>
      </p>
    </form>
  )
}
