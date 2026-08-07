import { useState } from 'react';
import { updateIssueStatus } from '../api/issues';
import type { Issue, Status } from '../types';
import { NEXT_STATUS, STATUS_LABELS, STATUS_TRANSITION_LABELS } from '../types';
import { StatusBadge } from './StatusBadge';
import { ErrorMessage } from './ErrorMessage';

interface IssueDetailProps {
  issue: Issue;
  onIssueUpdated: (updated: Issue) => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

const transitionBtnClass: Partial<Record<Status, string>> = {
  open: 'btn--open',
  in_progress: 'btn--in-progress',
};

export function IssueDetail({ issue, onIssueUpdated }: IssueDetailProps) {
  const [transitioning, setTransitioning] = useState(false);
  const [transitionError, setTransitionError] = useState<string | null>(null);

  const nextStatus = NEXT_STATUS[issue.status];
  const transitionLabel = nextStatus ? STATUS_TRANSITION_LABELS[issue.status] : null;
  const btnClass = issue.status in transitionBtnClass
    ? transitionBtnClass[issue.status]
    : 'btn--secondary';

  async function handleTransition() {
    if (!nextStatus) return;
    setTransitioning(true);
    setTransitionError(null);
    try {
      const updated = await updateIssueStatus(issue.id, nextStatus);
      onIssueUpdated(updated);
    } catch (err) {
      setTransitionError(err instanceof Error ? err.message : String(err));
    } finally {
      setTransitioning(false);
    }
  }

  return (
    <section className="card" aria-labelledby={`issue-${issue.id}-heading`}>
      <div className="card__header">
        <h2 id={`issue-${issue.id}-heading`} className="sr-only">
          Issue detail
        </h2>
        <div className="issue-detail__meta">
          <StatusBadge status={issue.status} />
          <span className="issue-detail__id" aria-label="Issue ID">
            {issue.id}
          </span>
        </div>
      </div>

      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Title */}
        <h3 className="issue-detail__title">{issue.title}</h3>

        {/* Description */}
        {issue.description ? (
          <p className="issue-detail__description">{issue.description}</p>
        ) : (
          <p className="issue-detail__description issue-detail__description--empty">
            No description provided.
          </p>
        )}

        {/* Dates */}
        <div className="issue-detail__dates">
          <span>Created: {formatDateTime(issue.createdAt)}</span>
          <span>Updated: {formatDateTime(issue.updatedAt)}</span>
        </div>

        {/* Status transition */}
        <div className="issue-detail__transition">
          <span className="issue-detail__transition-label">Status transition</span>

          {transitionError && <ErrorMessage message={transitionError} />}

          {nextStatus ? (
            <button
              type="button"
              className={`btn ${btnClass ?? 'btn--secondary'}`}
              onClick={handleTransition}
              disabled={transitioning}
              aria-label={`Change status to ${STATUS_LABELS[nextStatus]}`}
            >
              {transitioning ? (
                <>
                  <span
                    className="loading-spinner loading-spinner--sm"
                    aria-hidden="true"
                  />
                  Updating…
                </>
              ) : (
                <>
                  {transitionLabel} &rarr; {STATUS_LABELS[nextStatus]}
                </>
              )}
            </button>
          ) : (
            <p className="issue-detail__transition-done" role="status">
              <span aria-hidden="true">&#10003;</span>
              This issue is done — no further transitions are available.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
