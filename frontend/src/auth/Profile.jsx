import { useEffect, useRef, useState } from 'react'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { initialsOf } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useSession } from '../shared/Session'
import { useToast } from '../shared/Toast'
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
  validateAddress,
  validateEmail,
  validateImageFile,
  validateName,
  validatePassword,
  validatePhone,
} from '../shared/validation'
import { getProfile, updateProfile } from './api'
import './Profile.css'

const SANITIZERS = {
  firstName: sanitizeName,
  lastName: sanitizeName,
  email: sanitizeEmail,
  phone: (v) => sanitizeDigits(v, LIMITS.phoneMax),
  shippingAddress: (v) => sanitizeText(v, LIMITS.addressMax),
  password: sanitizePassword,
}

function checkField(key, val, role) {
  if (key === 'firstName') return validateName(val, 'First name')
  if (key === 'lastName') return validateName(val, 'Last name')
  if (key === 'email') return validateEmail(val)
  if (key === 'phone') return validatePhone(val)
  if (key === 'shippingAddress' && role === 'Client') return validateAddress(val)
  if (key === 'password') return validatePassword(val, { required: false, minLength: LIMITS.passwordMin })
  return ''
}

export function Profile() {
  const { user, updateUser } = useSession()
  const { showToast } = useToast()
  const { hints, sanitizeEvent } = useHintFlash()
  const formRef = useRef(null)
  const fileInputRef = useRef(null)
  const blobUrlRef = useRef('')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', shippingAddress: '', password: '' })
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [imageFile, setImageFile] = useState(null)
  const [imageError, setImageError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => () => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
  }, [])

  useEffect(() => {
    let active = true
    getProfile(user?.role)
      .then((data) => {
        if (!active) return
        setForm({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          phone: data.phone || '',
          shippingAddress: data.shippingAddress || '',
          password: '',
        })
        setPreviewUrl(data.profileImage ? `/uploads/${data.profileImage}` : '')
        setError('')
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user?.role, reloadTick])

  const onFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const msg = validateImageFile(file, 'Profile image')
    if (msg) {
      setImageError(msg)
      e.target.value = ''
      return
    }
    setImageError('')
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const nextUrl = URL.createObjectURL(file)
    blobUrlRef.current = nextUrl
    setImageFile(file)
    setPreviewUrl(nextUrl)
  }

  const onChange = (k) => (e) => {
    const next = sanitizeEvent(k, e, SANITIZERS[k])
    setForm((prev) => ({ ...prev, [k]: next }))
    if (touched[k]) setErrors((p) => ({ ...p, [k]: checkField(k, next, user?.role) }))
  }

  const onBlur = (k) => () => {
    const raw = form[k]
    const clean = (k === 'firstName' || k === 'lastName') ? collapseSpaces(raw) : (k === 'password' ? raw : raw.trim())
    setForm((prev) => ({ ...prev, [k]: clean }))
    setTouched((p) => ({ ...p, [k]: true }))
    setErrors((p) => ({ ...p, [k]: checkField(k, clean, user?.role) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const keys = ['firstName', 'lastName', 'email', 'phone', 'password']
    if (user?.role === 'Client') keys.push('shippingAddress')
    const cleaned = {
      ...form,
      firstName: collapseSpaces(form.firstName),
      lastName: collapseSpaces(form.lastName),
      email: form.email.trim(),
      phone: form.phone.trim(),
      shippingAddress: form.shippingAddress.trim(),
    }
    setForm(cleaned)
    const nextErrors = {}
    const nextTouched = {}
    let hasErr = Boolean(imageError)
    keys.forEach((k) => {
      nextTouched[k] = true
      nextErrors[k] = checkField(k, cleaned[k], user?.role)
      if (nextErrors[k]) hasErr = true
    })
    setTouched(nextTouched)
    setErrors(nextErrors)
    if (hasErr) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setSaving(true)
    try {
      let body
      if (imageFile) {
        body = new FormData()
        Object.entries(cleaned).forEach(([k, v]) => {
          if (k === 'password' && !v) return
          if (k === 'shippingAddress' && user?.role !== 'Client') return
          body.append(k, v)
        })
        body.append('profileImage', imageFile)
      } else {
        body = { firstName: cleaned.firstName, lastName: cleaned.lastName, email: cleaned.email, phone: cleaned.phone }
        if (user?.role === 'Client') body.shippingAddress = cleaned.shippingAddress
        if (cleaned.password) body.password = cleaned.password
      }
      const updated = await updateProfile(body, user?.role)
      updateUser({ firstName: updated.firstName, lastName: updated.lastName, profileImage: updated.profileImage || '' })
      setImageFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setForm((prev) => ({ ...prev, password: '' }))
      setTouched({})
      showToast('Profile updated.')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const f = (k) => ({ value: form[k], onChange: onChange(k), onBlur: onBlur(k), error: errors[k], hint: hints[k] })

  return (
    <div>
      <PageHeader title="Profile" subtitle={`Signed in as ${user?.role || ''}`} />
      <DataState loading={loading} error={error} onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}>
        <form ref={formRef} onSubmit={handleSubmit} className="obs-panel obs-profile" noValidate>
          <div className="obs-profile__avatar-row">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" className="obs-profile__img" />
            ) : (
              <div className="obs-profile__initials" aria-hidden="true">{initialsOf(form.firstName, form.lastName)}</div>
            )}
            <div className="obs-profile__file">
              <label htmlFor="profile-image" className="obs-field__label">Profile image (optional)</label>
              <input ref={fileInputRef} id="profile-image" type="file" accept="image/jpeg,image/png,image/webp" className="obs-profile__input" aria-invalid={imageError ? 'true' : 'false'} aria-describedby="profile-image-msg" onChange={onFileChange} />
              <div id="profile-image-msg" className={imageError ? 'obs-field__error' : 'obs-field__hint'} aria-live="polite">{imageError}</div>
            </div>
          </div>
          <div className="row g-2">
            <div className="col-md-6"><Field label="First name" autoComplete="given-name" autoCapitalize="words" maxLength={LIMITS.nameMax} required {...f('firstName')} /></div>
            <div className="col-md-6"><Field label="Last name" autoComplete="family-name" autoCapitalize="words" maxLength={LIMITS.nameMax} required {...f('lastName')} /></div>
            <div className="col-md-6"><Field label="E-mail" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.emailMax} required {...f('email')} /></div>
            <div className="col-md-6"><Field label="Phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={LIMITS.phoneMax} required {...f('phone')} /></div>
            {user?.role === 'Client' && (
              <div className="col-12"><Field label="Shipping address" autoComplete="street-address" maxLength={LIMITS.addressMax} required {...f('shippingAddress')} /></div>
            )}
            <div className="col-12"><Field label="New password (optional)" type="password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.passwordMax} placeholder="Leave blank to keep current password" {...f('password')} /></div>
          </div>
          {submitError && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{submitError}</div>}
          <div><Button type="submit" variant="primary" loading={saving}>Save changes</Button></div>
        </form>
      </DataState>
    </div>
  )
}
