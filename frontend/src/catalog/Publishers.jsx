import { useEffect, useRef, useState } from 'react'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Dialog } from '../shared/Dialog'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { useHintFlash } from '../shared/useHintFlash'
import {
  LIMITS,
  focusFirstInvalid,
  sanitizeDigits,
  sanitizeText,
  validateAddress,
  validatePhone,
  validateText,
} from '../shared/validation'
import { listPublishers, savePublisher } from './api'

const EMPTY_PUB = { publisherId: null, publisherName: '', address: '', phone: '' }
const checkPub = (k, v) => {
  if (k === 'publisherName') return validateText(v, 'Publisher name', { max: LIMITS.publisherNameMax })
  if (k === 'address') return validateAddress(v)
  if (k === 'phone') return validatePhone(v)
  return ''
}

export function Publishers() {
  const { showToast } = useToast()
  const { hints, sanitizeEvent } = useHintFlash()
  const formRef = useRef(null)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const [editing, setEditing] = useState(null)
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let active = true
    listPublishers()
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadTick])

  const openModal = (pub) => {
    setEditing(pub ? { ...pub } : { ...EMPTY_PUB })
    setTouched({})
    setErrors({})
    setFormError('')
  }

  const onField = (k) => (e) => {
    const san = k === 'phone' ? (v) => sanitizeDigits(v, LIMITS.phoneMax) : (v) => sanitizeText(v, k === 'address' ? LIMITS.addressMax : LIMITS.publisherNameMax)
    const next = sanitizeEvent(k, e, san)
    setEditing((p) => ({ ...p, [k]: next }))
    if (touched[k]) setErrors((p) => ({ ...p, [k]: checkPub(k, next) }))
  }

  const onBlur = (k) => () => {
    const clean = String(editing?.[k] || '').trim()
    setEditing((p) => ({ ...p, [k]: clean }))
    setTouched((p) => ({ ...p, [k]: true }))
    setErrors((p) => ({ ...p, [k]: checkPub(k, clean) }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    setFormError('')
    const cleaned = {
      ...editing,
      publisherName: editing.publisherName.trim(),
      address: editing.address.trim(),
      phone: editing.phone.trim(),
    }
    setEditing(cleaned)
    const nextErrors = {
      publisherName: checkPub('publisherName', cleaned.publisherName),
      address: checkPub('address', cleaned.address),
      phone: checkPub('phone', cleaned.phone),
    }
    setTouched({ publisherName: true, address: true, phone: true })
    setErrors(nextErrors)
    if (nextErrors.publisherName || nextErrors.address || nextErrors.phone) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setSaving(true)
    try {
      await savePublisher(cleaned)
      showToast(editing.publisherId ? 'Publisher updated.' : 'Publisher added.')
      setEditing(null)
      setLoading(true)
      setReloadTick((t) => t + 1)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Publishers"
        subtitle="Manage registered publishing houses"
        action={<Button variant="primary" onClick={() => openModal(null)}><Icon name="plus" size={16} /> Add publisher</Button>}
      />

      <DataState
        loading={loading}
        error={error}
        empty={rows.length === 0}
        emptyTitle="No publishers found."
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Address</th>
                <th scope="col">Phone</th>
                <th scope="col" className="num">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.publisherId}>
                  <td>{p.publisherName}</td>
                  <td>{p.address}</td>
                  <td className="font-mono-data">{p.phone}</td>
                  <td className="num">
                    <Button size="sm" variant="secondary" onClick={() => openModal(p)}>
                      <Icon name="edit" size={14} /> Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.publisherId ? 'Edit publisher' : 'Add publisher'}
      >
        {editing && (
          <form ref={formRef} onSubmit={handleSave} className="d-flex flex-column gap-2" noValidate>
            <Field label="Name" maxLength={LIMITS.publisherNameMax} required value={editing.publisherName} onChange={onField('publisherName')} onBlur={onBlur('publisherName')} error={errors.publisherName} hint={hints.publisherName} />
            <Field label="Address" maxLength={LIMITS.addressMax} required value={editing.address} onChange={onField('address')} onBlur={onBlur('address')} error={errors.address} hint={hints.address} />
            <Field label="Phone" type="tel" inputMode="numeric" maxLength={LIMITS.phoneMax} required value={editing.phone} onChange={onField('phone')} onBlur={onBlur('phone')} error={errors.phone} hint={hints.phone} />
            {formError && <div className="obs-alert obs-alert--error" role="alert">{formError}</div>}
            <div className="d-flex justify-content-end gap-2 pt-2">
              <Button variant="quiet" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" loading={saving}>Save</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
