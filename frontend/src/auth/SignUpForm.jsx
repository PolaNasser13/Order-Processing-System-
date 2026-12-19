import { useRef, useState } from 'react'
import { Button } from '../shared/Button'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { useHintFlash } from '../shared/useHintFlash'
import {
  LIMITS,
  collapseSpaces,
  focusFirstInvalid,
  sanitizeDigits,
  sanitizeEmail,
  sanitizeName,
  sanitizePassword,
  sanitizeText,
  sanitizeUsername,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
  validateUsername,
} from '../shared/validation'
import { signUpUser } from './api'

const INITIAL = { firstName: '', lastName: '', username: '', email: '', phone: '', password: '', shippingAddress: '' }
const SANITIZERS = {
  firstName: sanitizeName,
  lastName: sanitizeName,
  username: sanitizeUsername,
  email: sanitizeEmail,
  phone: (v) => sanitizeDigits(v, LIMITS.phoneMax),
  password: sanitizePassword,
  shippingAddress: (v) => sanitizeText(v, LIMITS.addressMax),
}

function checkField(key, val, accountType) {
  if (key === 'firstName') return validateName(val, 'First name')
  if (key === 'lastName') return validateName(val, 'Last name')
  if (key === 'username') return validateUsername(val)
  if (key === 'email') return validateEmail(val)
  if (key === 'phone') return validatePhone(val)
  if (key === 'password') return validatePassword(val, { minLength: LIMITS.passwordMin })
  if (key === 'shippingAddress' && accountType === 'Client') return validateAddress(val)
  return ''
}

export function SignUpForm({ accountType, onSuccess, onAdminPending, onSwitchMode }) {
  const formRef = useRef(null)
  const { hints, sanitizeEvent } = useHintFlash()
  const [form, setForm] = useState(INITIAL)
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (key) => (e) => {
    const next = sanitizeEvent(key, e, SANITIZERS[key])
    setForm((prev) => ({ ...prev, [key]: next }))
    if (touched[key]) setErrors((p) => ({ ...p, [key]: checkField(key, next, accountType) }))
  }

  const onBlur = (key) => () => {
    const raw = form[key]
    const clean = (key === 'firstName' || key === 'lastName') ? collapseSpaces(raw) : (key === 'password' ? raw : raw.trim())
    setForm((prev) => ({ ...prev, [key]: clean }))
    setTouched((p) => ({ ...p, [key]: true }))
    setErrors((p) => ({ ...p, [key]: checkField(key, clean, accountType) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const keys = ['firstName', 'lastName', 'username', 'email', 'phone', 'password']
    if (accountType === 'Client') keys.push('shippingAddress')
    const cleaned = {
      ...form,
      firstName: collapseSpaces(form.firstName),
      lastName: collapseSpaces(form.lastName),
      username: form.username.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      shippingAddress: form.shippingAddress.trim(),
    }
    setForm(cleaned)
    const nextErrors = {}
    const nextTouched = {}
    let hasErr = false
    keys.forEach((k) => {
      nextTouched[k] = true
      nextErrors[k] = checkField(k, cleaned[k], accountType)
      if (nextErrors[k]) hasErr = true
    })
    setTouched(nextTouched)
    setErrors(nextErrors)
    if (hasErr) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }

    setLoading(true)
    try {
      const payload = {
        accountType,
        firstName: cleaned.firstName,
        lastName: cleaned.lastName,
        username: cleaned.username,
        email: cleaned.email,
        phone: cleaned.phone,
        password: cleaned.password,
      }
      if (accountType === 'Client') payload.shippingAddress = cleaned.shippingAddress
      const res = await signUpUser(payload)
      if (res?.user) onSuccess(res.user)
      else onAdminPending(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const f = (key) => ({
    name: key,
    value: form[key],
    onChange: onChange(key),
    onBlur: onBlur(key),
    error: errors[key],
    hint: hints[key],
    required: true,
  })

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="d-flex flex-column gap-2 obs-auth__form" noValidate>
      <div className="row g-2">
        <div className="col-sm-6">
          <Field label="First name" autoComplete="given-name" autoCapitalize="words" maxLength={LIMITS.nameMax} {...f('firstName')} />
        </div>
        <div className="col-sm-6">
          <Field label="Last name" autoComplete="family-name" autoCapitalize="words" maxLength={LIMITS.nameMax} {...f('lastName')} />
        </div>
      </div>
      <Field label="Username" icon="user" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.usernameMax} {...f('username')} />
      <div className="row g-2">
        <div className="col-sm-6">
          <Field label="E-mail" className="obs-auth__pair-field" type="email" icon="mail" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.emailMax} {...f('email')} />
        </div>
        <div className="col-sm-6">
          <Field label="Phone" className="obs-auth__pair-field" type="tel" inputMode="numeric" icon="phone" autoComplete="tel" maxLength={LIMITS.phoneMax} {...f('phone')} />
        </div>
      </div>
      <Field
        label="Password"
        type={showPw ? 'text' : 'password'}
        icon="lock"
        autoComplete="new-password"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={LIMITS.passwordMax}
        {...f('password')}
        endAction={(
          <button type="button" className="obs-auth__eye" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw((s) => !s)}>
            <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
          </button>
        )}
      />
      {accountType === 'Client' ? (
        <Field label="Shipping address" icon="home" autoComplete="street-address" maxLength={LIMITS.addressMax} {...f('shippingAddress')} />
      ) : (
        <p className="obs-auth__note">Admin accounts may need approval by an existing Admin.</p>
      )}
      {error && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{error}</div>}
      <Button type="submit" variant="primary" loading={loading} className="w-100 obs-auth__submit mt-2">
        Create account
      </Button>
      <p className="obs-auth__switch">
        Already have an account?{' '}
        <button type="button" className="obs-auth__switch-link" onClick={onSwitchMode}>Sign in</button>
      </p>
    </form>
  )
}
