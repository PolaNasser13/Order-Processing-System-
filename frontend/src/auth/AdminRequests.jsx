import { useEffect, useState } from 'react'
import { Button } from '../shared/Button'
import { StatusChip } from '../shared/Chip'
import { DataState } from '../shared/DataState'
import { Dialog } from '../shared/Dialog'
import { Field } from '../shared/Field'
import { formatDate } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { useHintFlash } from '../shared/useHintFlash'
import { LIMITS, sanitizeText, validateText } from '../shared/validation'
import { decideAdminRequest, listAdminRequests } from './api'

export function AdminRequests() {
  const { showToast } = useToast()
  const { hints, sanitizeEvent } = useHintFlash()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewing, setReviewing] = useState(null)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [noteTouched, setNoteTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    listAdminRequests()
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadTick])

  const openDecision = (row, decision) => {
    setReviewing({ row, decision })
    setNote('')
    setNoteError('')
    setNoteTouched(false)
    setDialogError('')
  }

  const onNoteChange = (e) => {
    const next = sanitizeEvent('note', e, (v) => sanitizeText(v, LIMITS.textMax))
    setNote(next)
    if (noteTouched) setNoteError(validateText(next, 'Decision note', { required: false, max: LIMITS.textMax }))
  }

  const onNoteBlur = () => {
    const clean = note.trim()
    setNote(clean)
    setNoteTouched(true)
    setNoteError(validateText(clean, 'Decision note', { required: false, max: LIMITS.textMax }))
  }

  const confirmDecision = async () => {
    if (!reviewing) return
    const clean = note.trim()
    setNote(clean)
    const err = validateText(clean, 'Decision note', { required: false, max: LIMITS.textMax })
    setNoteTouched(true)
    setNoteError(err)
    if (err) {
      document.getElementById('decision-note')?.focus()
      return
    }
    setSubmitting(true)
    setDialogError('')
    try {
      await decideAdminRequest({
        requestId: reviewing.row.requestId,
        decision: reviewing.decision,
        decisionNote: clean,
      })
      setRows((prev) => prev.filter((r) => r.requestId !== reviewing.row.requestId))
      showToast(`Request ${reviewing.decision.toLowerCase()}.`)
      setReviewing(null)
    } catch (err) {
      setDialogError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Admin requests" subtitle="Pending Admin account applications" />
      <DataState
        loading={loading}
        error={error}
        empty={rows.length === 0}
        emptyTitle="No pending Admin requests."
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Username</th>
                <th scope="col">E-mail</th>
                <th scope="col">Phone</th>
                <th scope="col">Requested at</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.requestId}>
                  <td className="text-nowrap">{r.firstName} {r.lastName}</td>
                  <td className="font-mono-data">{r.username}</td>
                  <td>{r.email}</td>
                  <td className="font-mono-data">{r.phone}</td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td><StatusChip status={r.status} /></td>
                  <td className="num">
                    <div className="d-inline-flex gap-2">
                      <Button size="sm" variant="primary" onClick={() => openDecision(r, 'Approved')}>
                        Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => openDecision(r, 'Rejected')}>
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>

      <Dialog
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={reviewing ? `${reviewing.decision === 'Approved' ? 'Approve' : 'Reject'} ${reviewing.row.firstName} ${reviewing.row.lastName}` : ''}
        footer={(
          <>
            <Button variant="quiet" onClick={() => setReviewing(null)}>Cancel</Button>
            <Button
              variant={reviewing?.decision === 'Rejected' ? 'danger' : 'primary'}
              loading={submitting}
              onClick={confirmDecision}
            >
              Confirm
            </Button>
          </>
        )}
      >
        <div className="d-flex flex-column gap-3">
          <Field
            id="decision-note"
            as="textarea"
            label="Decision note (optional)"
            maxLength={LIMITS.textMax}
            value={note}
            onChange={onNoteChange}
            onBlur={onNoteBlur}
            error={noteError}
            hint={hints.note}
            placeholder={`Optional note up to ${LIMITS.textMax} characters`}
          />
          {dialogError && <div className="obs-alert obs-alert--error" role="alert">{dialogError}</div>}
        </div>
      </Dialog>
    </div>
  )
}
