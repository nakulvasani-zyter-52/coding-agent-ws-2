import { useEffect, useState, useCallback } from 'react';
import { listIssues } from '../api/issues';
import type { Issue, Status } from '../types';
import { STATUS_LABELS } from '../types';
import { StatusBadge } from './StatusBadge';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

interface IssueListProps {
  refreshKey: number;
  statusFilter: Status | '';
  selectedIssueId: string | null;
  onFilterChange: (status: Status | '') => void;
  onSelectIssue: (issue: Issue) => void;
  /** Called after each successful fetch so App can sync the selected issue */
  onIssuesLoaded: (issues: Issue[]) => void;
}

const FILTER_OPTIONS: { value: Status | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'open', label: STATUS_LABELS.open },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'done', label: STATUS_LABELS.done },
];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function IssueList({
  refreshKey,
  statusFilter,
  selectedIssueId,
  onFilterChange,
  onSelectIssue,
  onIssuesLoaded,
}: IssueListProps) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listIssues(statusFilter);
      setIssues(result.issues);
      onIssuesLoaded(result.issues);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, onIssuesLoaded]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues, refreshKey]);

  return (
    <section className="card" aria-labelledby="issue-list-heading">
      <div className="card__header">
        <h2 id="issue-list-heading">Issues</h2>
        {!loading && !error && (
          <span className="count-badge" aria-label={`${issues.length} issues`}>
            {issues.length}
          </span>
        )}
      </div>

      {/* Filter control */}
      <div className="card__body" style={{ paddingBottom: 0 }}>
        <div className="issue-list__filter">
          <label className="filter-label" htmlFor="status-filter">
            Filter:
          </label>
          <select
            id="status-filter"
            className="filter-select"
            value={statusFilter}
            onChange={e => onFilterChange(e.target.value as Status | '')}
            aria-label="Filter issues by status"
          >
            {FILTER_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List body */}
      {loading ? (
        <div className="card__body">
          <LoadingSpinner label="Loading issues…" />
        </div>
      ) : error ? (
        <div className="card__body">
          <ErrorMessage message={error} heading="Could not load issues" />
        </div>
      ) : issues.length === 0 ? (
        <div className="state-empty" role="status">
          <span className="state-empty__icon" aria-hidden="true">&#9744;</span>
          <span className="state-empty__heading">No issues</span>
          <span>
            {statusFilter
              ? `No ${STATUS_LABELS[statusFilter]} issues. Try a different filter.`
              : 'Create your first issue above.'}
          </span>
        </div>
      ) : (
        <ul className="issue-list__items" aria-label="Issue list">
          {issues.map(issue => (
            <li
              key={issue.id}
              className={`issue-item${issue.id === selectedIssueId ? ' issue-item--selected' : ''}`}
              onClick={() => onSelectIssue(issue)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectIssue(issue);
                }
              }}
              tabIndex={0}
              role="button"
              aria-pressed={issue.id === selectedIssueId}
              aria-label={`${issue.title}, status: ${STATUS_LABELS[issue.status]}`}
            >
              <div className="issue-item__header">
                <span className="issue-item__title">{issue.title}</span>
                <StatusBadge status={issue.status} />
              </div>
              <div className="issue-item__meta">
                <span className="issue-item__id" aria-label="Issue ID">
                  {issue.id.slice(0, 8)}
                </span>
                <span aria-label="Created date">{formatDate(issue.createdAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
