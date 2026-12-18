import { useEffect, useState } from 'react'
import { Button } from '../shared/Button'
import { StatusChip } from '../shared/Chip'
import { DataState } from '../shared/DataState'
import { Dialog } from '../shared/Dialog'
import { Field } from '../shared/Field'
import { formatDate } from '../shared/format'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { decideAdminRequest, listAdminRequests } from './api'

export function AdminRequests() {
  const { showToast } = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewing, setReviewing] = useState(null)
  const [note, setNote] = useState('')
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
    setDialogError('')
  }

  const confirmDecision = async () => {
    if (!reviewing) return
    setSubmitting(true)
    setDialogError('')
    try {
      await decideAdminRequest({
        requestId: reviewing.row.requestId,
        decision: reviewing.decision,
        decisionNote: note.trim(),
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
      <PageHeader title="Admin requests" subtitle="Pending Admin account applications" motif="orbit" />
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
            <tbody className="stagger-rows">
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
            as="textarea"
            label="Decision note (optional)"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note up to 500 characters"
          />
          {dialogError && <div className="obs-alert obs-alert--error" role="alert">{dialogError}</div>}
        </div>
      </Dialog>
    </div>
  )
}
