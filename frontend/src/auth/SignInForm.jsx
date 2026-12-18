import { useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { signInUser } from './api'

export function SignInForm({ accountType, onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-3" noValidate>
      <Field
        label="Username"
        name="username"
        autoComplete="username"
        required
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Enter username"
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter password"
      />
      {error && (
        <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">
          {error}
        </div>
      )}
      <Button type="submit" variant="primary" loading={loading} className="w-100 mt-1">
        Sign in
      </Button>
    </form>
  )
}
