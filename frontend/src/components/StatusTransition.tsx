import { useState } from 'react'
import { advanceIssueStatus } from '../api/issues'
import type { Issue, IssueStatus } from '../types'
import { STATUS_TRANSITIONS, STATUS_LABELS, STATUS_NEXT_LABELS } from '../types'
import { ApiResponseError } from '../api/client'

interface StatusTransitionProps {
  issue: Issue
  onStatusChanged: (updated: Issue) => void
}

export function StatusTransition({ issue, onStatusChanged }: StatusTransitionProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nextStatus = STATUS_TRANSITIONS[issue.status]

  async function handleAdvance() {
    if (!nextStatus) return
    setLoading(true)
    setError(null)
    try {
      const updated = await advanceIssueStatus(issue.id, nextStatus)
      onStatusChanged(updated)
    } catch (err) {
      if (err instanceof ApiResponseError) {
        setError(err.message)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to update status')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="status-transition">
      <div className="status-transition__current">
        <span className="status-transition__label">Status</span>
        <span className={`status-badge status-badge--${issue.status}`}>
          {STATUS_LABELS[issue.status]}
        </span>
      </div>

      {nextStatus && (
        <div className="status-transition__action">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleAdvance}
            disabled={loading}
            aria-label={`Advance status to ${STATUS_LABELS[nextStatus as IssueStatus]}`}
          >
            {loading ? (
              <>
                <span className="loading-spinner" style={{ width: 14, height: 14 }} aria-hidden="true" />
                Updating…
              </>
            ) : (
              <>
                {STATUS_NEXT_LABELS[issue.status]}
                <span className="status-transition__arrow" aria-hidden="true">→</span>
                <span className={`status-badge status-badge--${nextStatus}`}>
                  {STATUS_LABELS[nextStatus as IssueStatus]}
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {issue.status === 'done' && (
        <div className="status-transition__final">
          <span className="status-transition__done-note">This issue is complete.</span>
        </div>
      )}

      {error && (
        <div className="alert alert--error" role="alert" style={{ marginTop: 8 }}>
          <span className="alert__title">Transition failed: </span>
          {error}
        </div>
      )}
    </div>
  )
}
