import { useState, useRef } from 'react'
import { addComment } from '../api/issues'
import { ApiResponseError } from '../api/client'

interface CommentFormProps {
  issueId: string
  onCommentAdded: () => void
}

export function CommentForm({ issueId, onCommentAdded }: CommentFormProps) {
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = body.trim()
    if (!trimmed) {
      setError('Comment cannot be empty.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      await addComment(issueId, trimmed)
      setBody('')
      onCommentAdded()
      textareaRef.current?.focus()
    } catch (err) {
      if (err instanceof ApiResponseError) {
        setError(err.message)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to add comment')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className="comment-form"
      onSubmit={handleSubmit}
      aria-label="Add a comment"
      noValidate
    >
      <div className="form-group">
        <label htmlFor="comment-body" className="form-label form-label--required">
          Add a comment
        </label>
        <textarea
          id="comment-body"
          ref={textareaRef}
          className={`form-textarea${error ? ' error' : ''}`}
          value={body}
          onChange={(e) => {
            setBody(e.target.value)
            if (error) setError(null)
          }}
          placeholder="Write a comment…"
          rows={3}
          disabled={loading}
          aria-required="true"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'comment-error' : undefined}
        />
        {error && (
          <span id="comment-error" className="form-error" role="alert">
            {error}
          </span>
        )}
      </div>

      <div className="comment-form__footer">
        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={loading || !body.trim()}
        >
          {loading ? (
            <>
              <span className="loading-spinner" style={{ width: 12, height: 12 }} aria-hidden="true" />
              Posting…
            </>
          ) : (
            'Post comment'
          )}
        </button>
      </div>
    </form>
  )
}
