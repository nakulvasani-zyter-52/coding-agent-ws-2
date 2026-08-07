import { useEffect, useState, useCallback } from 'react'
import { listIssues } from '../api/issues'
import type { Issue, IssueStatus } from '../types'
import { STATUS_LABELS } from '../types'

interface IssueListProps {
  onSelectIssue: (issue: Issue) => void
  refreshKey?: number
}

const STATUS_FILTER_OPTIONS: Array<{ value: IssueStatus | ''; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'open', label: STATUS_LABELS.open },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'done', label: STATUS_LABELS.done },
]

export function IssueList({ onSelectIssue, refreshKey = 0 }: IssueListProps) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listIssues(statusFilter || undefined)
      setIssues(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issues')
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  function handleFilterChange(value: IssueStatus | '') {
    setStatusFilter(value)
  }

  return (
    <div className="issue-list">
      <div className="issue-list__toolbar">
        <div className="issue-list__filters" role="group" aria-label="Filter issues by status">
          {STATUS_FILTER_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`filter-tab${statusFilter === value ? ' filter-tab--active' : ''}`}
              onClick={() => handleFilterChange(value as IssueStatus | '')}
              aria-pressed={statusFilter === value}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading-container" aria-busy="true">
          <div className="loading-spinner" aria-hidden="true" />
          <span>Loading issues…</span>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert--error" role="alert">
          <span className="alert__title">Could not load issues</span>
          <br />
          {error}
        </div>
      )}

      {!loading && !error && issues.length === 0 && (
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">📋</div>
          <p className="empty-state__title">No issues found</p>
          <p className="empty-state__description">
            {statusFilter
              ? `There are no ${STATUS_LABELS[statusFilter]} issues.`
              : 'Create your first issue to get started.'}
          </p>
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list__items" aria-label="Issues">
          {issues.map((issue) => (
            <li key={issue.id} className="issue-list__item">
              <button
                type="button"
                className="issue-card"
                onClick={() => onSelectIssue(issue)}
                aria-label={`View issue: ${issue.title}`}
              >
                <div className="issue-card__header">
                  <span className="issue-card__title">{issue.title}</span>
                  <span className={`status-badge status-badge--${issue.status}`}>
                    {STATUS_LABELS[issue.status]}
                  </span>
                </div>
                {issue.description && (
                  <p className="issue-card__description">{issue.description}</p>
                )}
                <div className="issue-card__meta">
                  <span className="issue-card__date">
                    Created{' '}
                    <time dateTime={issue.createdAt}>
                      {new Date(issue.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </span>
                  <span className="issue-card__id" title={issue.id}>
                    #{issue.id.slice(0, 8)}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
