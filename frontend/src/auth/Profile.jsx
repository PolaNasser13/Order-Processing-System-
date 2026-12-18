import { useEffect, useState } from 'react'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { initialsOf } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useSession } from '../shared/Session'
import { useToast } from '../shared/Toast'
import { getProfile, updateProfile } from './api'
import './Profile.css'

export function Profile() {
  const { user, updateUser } = useSession()
  const { showToast } = useToast()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', shippingAddress: '', password: '' })
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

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
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSaving(true)
    try {
      let body
      if (imageFile) {
        body = new FormData()
        Object.entries(form).forEach(([k, v]) => {
          if (k === 'password' && !v) return
          if (k === 'shippingAddress' && user?.role !== 'Client') return
          body.append(k, v)
        })
        body.append('profileImage', imageFile)
      } else {
        body = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        }
        if (user?.role === 'Client') body.shippingAddress = form.shippingAddress.trim()
        if (form.password) body.password = form.password
      }
      const updated = await updateProfile(body, user?.role)
      updateUser({ firstName: updated.firstName, lastName: updated.lastName, profileImage: updated.profileImage || '' })
      setForm((prev) => ({ ...prev, password: '' }))
      showToast('Profile updated.')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const setField = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }))

  return (
    <div>
      <PageHeader title="Profile" subtitle={`Signed in as ${user?.role || ''}`} motif="scroll" />
      <DataState loading={loading} error={error} onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}>
        <form onSubmit={handleSubmit} className="obs-panel obs-profile" noValidate>
          <div className="obs-profile__avatar-row">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" className="obs-profile__img" />
            ) : (
              <div className="obs-profile__initials" aria-hidden="true">
                {initialsOf(form.firstName, form.lastName)}
              </div>
            )}
            <div className="obs-profile__file">
              <label htmlFor="profile-image" className="obs-field__label">Profile image (optional)</label>
              <input id="profile-image" type="file" accept="image/jpeg,image/png,image/webp" className="obs-profile__input" onChange={onFileChange} />
            </div>
          </div>
          <div className="row g-3">
            <div className="col-md-6"><Field label="First name" required value={form.firstName} onChange={setField('firstName')} /></div>
            <div className="col-md-6"><Field label="Last name" required value={form.lastName} onChange={setField('lastName')} /></div>
            <div className="col-md-6"><Field label="E-mail" type="email" required value={form.email} onChange={setField('email')} /></div>
            <div className="col-md-6"><Field label="Phone" type="tel" required value={form.phone} onChange={setField('phone')} /></div>
            {user?.role === 'Client' && (
              <div className="col-12"><Field label="Shipping address" required value={form.shippingAddress} onChange={setField('shippingAddress')} /></div>
            )}
            <div className="col-12"><Field label="New password (optional)" type="password" value={form.password} onChange={setField('password')} placeholder="Leave blank to keep current password" /></div>
          </div>
          {submitError && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{submitError}</div>}
          <div>
            <Button type="submit" variant="primary" loading={saving}>Save changes</Button>
          </div>
        </form>
      </DataState>
      <div className="obs-profile__credits">
        <a href="/space/CREDITS.md" target="_blank" rel="noopener noreferrer">Space imagery credits</a>
      </div>
    </div>
  )
}
