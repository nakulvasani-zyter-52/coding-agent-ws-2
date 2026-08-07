import { useEffect, useState, useCallback } from 'react'
import { listComments } from '../api/issues'
import type { Comment } from '../types'

interface CommentListProps {
  issueId: string
  /** Increment to force a refresh after a new comment is added */
  refreshKey?: number
}

export function CommentList({ issueId, refreshKey = 0 }: CommentListProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listComments(issueId)
      setComments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments')
    } finally {
      setLoading(false)
    }
  }, [issueId])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  if (loading) {
    return (
      <div className="loading-container" aria-busy="true">
        <div className="loading-spinner" aria-hidden="true" />
        <span>Loading comments…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert--error" role="alert">
        <span className="alert__title">Could not load comments</span>
        <br />
        {error}
      </div>
    )
  }

  if (comments.length === 0) {
    return (
      <div className="comment-list__empty">
        <p className="empty-state__description">No comments yet.</p>
      </div>
    )
  }

  return (
    <ol className="comment-list" aria-label="Comments">
      {comments.map((comment) => (
        <li key={comment.id} className="comment-item">
          <div className="comment-item__meta">
            <time
              className="comment-item__time"
              dateTime={comment.createdAt}
              title={new Date(comment.createdAt).toLocaleString()}
            >
              {formatRelativeTime(comment.createdAt)}
            </time>
          </div>
          <p className="comment-item__body">{comment.body}</p>
        </li>
      ))}
    </ol>
  )
}

function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString)
    const now = Date.now()
    const diffMs = now - date.getTime()
    const diffSec = Math.floor(diffMs / 1000)

    if (diffSec < 60) return 'just now'
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
    if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)}d ago`

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return isoString
  }
}
