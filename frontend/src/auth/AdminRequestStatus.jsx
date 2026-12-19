import { Button } from '../shared/Button'
import { StatusChip } from '../shared/Chip'

export function AdminRequestStatus({ result, onBack, onReapply, reapplying = false, error = '' }) {
  if (!result) return null
  const isRejected = result.status === 'Rejected'

  return (
    <div className="d-flex flex-column gap-3" role="status" aria-live="polite">
      <div className="d-flex align-items-center justify-content-between gap-2">
        <span style={{ color: 'var(--text-2)', fontSize: '15px' }}>Registration status</span>
        {result.status && <StatusChip status={result.status} />}
      </div>
      {result.message && <div className="obs-alert">{result.message}</div>}
      {result.decisionNote && (
        <div className="obs-alert">
          <strong>Decision note:</strong> {result.decisionNote}
        </div>
      )}
      {error && (
        <div className="obs-alert obs-alert--error" role="alert">
          {error}
        </div>
      )}
      <div className="d-flex flex-wrap gap-2">
        {isRejected && onReapply && (
          <Button variant="primary" loading={reapplying} onClick={onReapply}>
            Apply again
          </Button>
        )}
        <Button variant="secondary" onClick={onBack}>
          Back to sign in
        </Button>
      </div>
    </div>
  )
}
