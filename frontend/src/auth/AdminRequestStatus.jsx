import { Button } from '../shared/Button'
import { StatusChip } from '../shared/Chip'

export function AdminRequestStatus({ result, onReset }) {
  if (!result) return null

  return (
    <div className="d-flex flex-column gap-3" role="status" aria-live="polite">
      <div className="d-flex align-items-center justify-content-between gap-2">
        <span style={{ color: 'var(--text-2)', fontSize: '15px' }}>Registration status</span>
        {result.status && <StatusChip status={result.status} />}
      </div>
      <div className="obs-alert">{result.message}</div>
      {result.decisionNote && (
        <div className="obs-alert">
          <strong>Decision note:</strong> {result.decisionNote}
        </div>
      )}
      <div>
        <Button variant="secondary" onClick={onReset}>
          Back to sign in
        </Button>
      </div>
    </div>
  )
}
