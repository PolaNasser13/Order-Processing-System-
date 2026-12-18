import { useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { signUpUser } from './api'

export function SignUpForm({ accountType, onSuccess, onAdminPending }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    shippingAddress: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const setField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }))
  }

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
      if (accountType === 'Client') {
        payload.shippingAddress = form.shippingAddress.trim()
      }
      const res = await signUpUser(payload)
      if (res?.user) {
        onSuccess(res.user)
      } else {
        onAdminPending(res)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-3" noValidate>
      <div className="row g-3">
        <div className="col-sm-6">
          <Field label="First name" name="firstName" autoComplete="given-name" required value={form.firstName} onChange={setField('firstName')} />
        </div>
        <div className="col-sm-6">
          <Field label="Last name" name="lastName" autoComplete="family-name" required value={form.lastName} onChange={setField('lastName')} />
        </div>
      </div>
      <Field label="Username" name="username" autoComplete="username" required value={form.username} onChange={setField('username')} />
      <div className="row g-3">
        <div className="col-sm-6">
          <Field label="E-mail" name="email" type="email" autoComplete="email" required value={form.email} onChange={setField('email')} />
        </div>
        <div className="col-sm-6">
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" required value={form.phone} onChange={setField('phone')} />
        </div>
      </div>
      <Field label="Password" name="password" type="password" autoComplete="new-password" required value={form.password} onChange={setField('password')} />
      {accountType === 'Client' ? (
        <Field label="Shipping address" name="shippingAddress" autoComplete="street-address" required value={form.shippingAddress} onChange={setField('shippingAddress')} />
      ) : (
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-2)' }}>
          Admin accounts may need approval by an existing Admin.
        </p>
      )}
      {error && (
        <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">
          {error}
        </div>
      )}
      <Button type="submit" variant="primary" loading={loading} className="w-100 mt-1">
        Create account
      </Button>
    </form>
  )
}
