import { useEffect, useState, useCallback } from 'react'
import { getIssue } from '../api/issues'
import type { Issue } from '../types'
import { StatusTransition } from './StatusTransition'
import { CommentList } from './CommentList'
import { CommentForm } from './CommentForm'

interface IssueDetailProps {
  issueId: string
  onBack: () => void
  onIssueUpdated: () => void
}

export function IssueDetail({ issueId, onBack, onIssueUpdated }: IssueDetailProps) {
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [commentRefreshKey, setCommentRefreshKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getIssue(issueId)
      setIssue(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issue')
    } finally {
      setLoading(false)
    }
  }, [issueId])

  useEffect(() => {
    void load()
  }, [load])

  function handleStatusChanged(updated: Issue) {
    setIssue(updated)
    onIssueUpdated()
  }

  function handleCommentAdded() {
    setCommentRefreshKey((k) => k + 1)
  }

  if (loading) {
    return (
      <div className="loading-container" aria-busy="true">
        <div className="loading-spinner" aria-hidden="true" />
        <span>Loading issue…</span>
      </div>
    )
  }

  if (error) {
    return (
      <>
        <button type="button" className="back-link" onClick={onBack}>
          ← Back to issues
        </button>
        <div className="alert alert--error" role="alert">
          <span className="alert__title">Could not load issue</span>
          <br />
          {error}
        </div>
      </>
    )
  }

  if (!issue) return null

  const formattedCreated = new Date(issue.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const formattedUpdated = new Date(issue.updatedAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div className="issue-detail">
      <button type="button" className="back-link" onClick={onBack}>
        ← Back to issues
      </button>

      <div className="card">
        <div className="card__header">
          <div className="issue-detail__title-row">
            <h1 className="issue-detail__title">{issue.title}</h1>
            <span className={`status-badge status-badge--${issue.status}`}>
              {issue.status === 'open' ? 'Open' : issue.status === 'in_progress' ? 'In Progress' : 'Done'}
            </span>
          </div>
        </div>

        <div className="card__body">
          {/* Status transition */}
          <StatusTransition issue={issue} onStatusChanged={handleStatusChanged} />

          <hr className="divider" />

          {/* Issue description */}
          <section aria-label="Description">
            <h2 className="section-title">Description</h2>
            {issue.description ? (
              <p className="issue-detail__description">{issue.description}</p>
            ) : (
              <p className="issue-detail__description issue-detail__description--empty">
                No description provided.
              </p>
            )}
          </section>

          {/* Metadata */}
          <dl className="issue-detail__meta">
            <div className="issue-detail__meta-item">
              <dt>ID</dt>
              <dd>
                <span className="issue-detail__id">{issue.id}</span>
              </dd>
            </div>
            <div className="issue-detail__meta-item">
              <dt>Created</dt>
              <dd>
                <time dateTime={issue.createdAt}>{formattedCreated}</time>
              </dd>
            </div>
            <div className="issue-detail__meta-item">
              <dt>Updated</dt>
              <dd>
                <time dateTime={issue.updatedAt}>{formattedUpdated}</time>
              </dd>
            </div>
          </dl>

          <hr className="divider" />

          {/* Comments */}
          <section aria-label="Comments">
            <h2 className="section-title">Comments</h2>
            <CommentList issueId={issue.id} refreshKey={commentRefreshKey} />
            <div style={{ marginTop: 16 }}>
              <CommentForm issueId={issue.id} onCommentAdded={handleCommentAdded} />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
