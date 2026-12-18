import { useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { signInUser } from './api'

export function SignInForm({ accountType, onSuccess, onSwitchMode }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await signInUser({ accountType, username, password })
      onSuccess(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 obs-auth__form" noValidate>
      <Field
        label="Username"
        name="username"
        icon="user"
        autoComplete="username"
        required
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Enter username"
      />
      <Field
        label="Password"
        name="password"
        type={showPw ? 'text' : 'password'}
        icon="lock"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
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
      <Button type="submit" variant="primary" loading={loading} className="w-100 obs-auth__submit">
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
