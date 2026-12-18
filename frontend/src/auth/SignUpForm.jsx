import { useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { signUpUser } from './api'

export function SignUpForm({ accountType, onSuccess, onAdminPending, onSwitchMode }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    shippingAddress: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const required = ['firstName', 'lastName', 'username', 'email', 'phone', 'password']
    if (accountType === 'Client') required.push('shippingAddress')
    if (required.some((k) => !form[k].trim())) {
      setError('Please fill in all required fields.')
      return
    }

    setLoading(true)
    try {
      const payload = {
        accountType,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      }
      if (accountType === 'Client') payload.shippingAddress = form.shippingAddress.trim()
      const res = await signUpUser(payload)
      if (res?.user) onSuccess(res.user)
      else onAdminPending(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 obs-auth__form" noValidate>
      <div className="row g-3">
        <div className="col-sm-6">
          <Field label="First name" name="firstName" autoComplete="given-name" required value={form.firstName} onChange={setField('firstName')} />
        </div>
        <div className="col-sm-6">
          <Field label="Last name" name="lastName" autoComplete="family-name" required value={form.lastName} onChange={setField('lastName')} />
        </div>
      </div>
      <Field label="Username" name="username" icon="user" autoComplete="username" required value={form.username} onChange={setField('username')} />
      <div className="row g-3">
        <div className="col-sm-6">
          <Field label="E-mail" name="email" type="email" icon="mail" autoComplete="email" required value={form.email} onChange={setField('email')} />
        </div>
        <div className="col-sm-6">
          <Field label="Phone" name="phone" type="tel" icon="phone" autoComplete="tel" required value={form.phone} onChange={setField('phone')} />
        </div>
      </div>
      <Field
        label="Password"
        name="password"
        type={showPw ? 'text' : 'password'}
        icon="lock"
        autoComplete="new-password"
        required
        value={form.password}
        onChange={setField('password')}
        endAction={(
          <button type="button" className="obs-auth__eye" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw((s) => !s)}>
            <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
          </button>
        )}
      />
      {accountType === 'Client' ? (
        <Field label="Shipping address" name="shippingAddress" icon="home" autoComplete="street-address" required value={form.shippingAddress} onChange={setField('shippingAddress')} />
      ) : (
        <p className="obs-auth__note">Admin accounts may need approval by an existing Admin.</p>
      )}
      {error && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{error}</div>}
      <Button type="submit" variant="primary" loading={loading} className="w-100 obs-auth__submit">
        Create account
      </Button>
      <p className="obs-auth__switch">
        Already have an account?{' '}
        <button type="button" className="obs-auth__switch-link" onClick={onSwitchMode}>Sign in</button>
      </p>
    </form>
  )
}
