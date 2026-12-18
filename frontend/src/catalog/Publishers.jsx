import { useEffect, useState } from 'react'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Dialog } from '../shared/Dialog'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { listPublishers, savePublisher } from './api'

const EMPTY_PUB = { publisherId: null, publisherName: '', address: '', phone: '' }

export function Publishers() {
  const { showToast } = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const [editing, setEditing] = useState(null)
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
    setFormError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    setFormError('')
    setSaving(true)
    try {
      await savePublisher(editing)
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
        motif="scroll"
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
            <tbody className="stagger-rows">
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
          <form onSubmit={handleSave} className="d-flex flex-column gap-3" noValidate>
            <Field label="Name" required value={editing.publisherName} onChange={(e) => setEditing((p) => ({ ...p, publisherName: e.target.value }))} />
            <Field label="Address" required value={editing.address} onChange={(e) => setEditing((p) => ({ ...p, address: e.target.value }))} />
            <Field label="Phone" required value={editing.phone} onChange={(e) => setEditing((p) => ({ ...p, phone: e.target.value }))} />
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
