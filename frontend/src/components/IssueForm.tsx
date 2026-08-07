import { useState, useRef } from 'react'
import { createIssue } from '../api/issues'
import type { Issue } from '../types'
import { ApiResponseError } from '../api/client'

interface IssueFormProps {
  onIssueCreated: (issue: Issue) => void
  onCancel: () => void
}

export function IssueForm({ onIssueCreated, onCancel }: IssueFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ title?: string }>({})
  const titleRef = useRef<HTMLInputElement>(null)

  function validate(): boolean {
    const errors: { title?: string } = {}
    if (!title.trim()) {
      errors.title = 'Title is required.'
    }
    setFieldErrors(errors)
    if (errors.title) {
      titleRef.current?.focus()
      return false
    }
    return true
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setError(null)
    try {
      const issue = await createIssue({
        title: title.trim(),
        description: description.trim(),
      })
      onIssueCreated(issue)
    } catch (err) {
      if (err instanceof ApiResponseError) {
        setError(err.message)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create issue')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="card__header">
        <h2 className="section-title" style={{ marginBottom: 0 }}>
          Create issue
        </h2>
      </div>

      <div className="card__body">
        {error && (
          <div className="alert alert--error" role="alert" style={{ marginBottom: 16 }}>
            <span className="alert__title">Error: </span>
            {error}
          </div>
        )}

        <form
          className="issue-form"
          onSubmit={handleSubmit}
          aria-label="Create a new issue"
          noValidate
        >
          <div className="form-group">
            <label htmlFor="issue-title" className="form-label form-label--required">
              Title
            </label>
            <input
              id="issue-title"
              ref={titleRef}
              type="text"
              className={`form-input${fieldErrors.title ? ' error' : ''}`}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (fieldErrors.title) setFieldErrors({})
              }}
              placeholder="Short summary of the issue"
              disabled={loading}
              aria-required="true"
              aria-invalid={fieldErrors.title ? 'true' : undefined}
              aria-describedby={fieldErrors.title ? 'title-error' : undefined}
              autoFocus
            />
            {fieldErrors.title && (
              <span id="title-error" className="form-error" role="alert">
                {fieldErrors.title}
              </span>
            )}
          </div>

          <div className="form-group" style={{ marginTop: 16 }}>
            <label htmlFor="issue-description" className="form-label">
              Description
              <span className="form-hint" style={{ fontWeight: 400, marginLeft: 4 }}>
                (optional)
              </span>
            </label>
            <textarea
              id="issue-description"
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail…"
              rows={5}
              disabled={loading}
            />
          </div>

          <div className="issue-form__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner" style={{ width: 14, height: 14 }} aria-hidden="true" />
                  Creating…
                </>
              ) : (
                'Create issue'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
