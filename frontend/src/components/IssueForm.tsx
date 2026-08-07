import { useState, useRef } from 'react';
import { createIssue } from '../api/issues';
import { ErrorMessage } from './ErrorMessage';

interface IssueFormProps {
  onCreated: () => void;
}

export function IssueForm({ onCreated }: IssueFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  function validateTitle(value: string): string | null {
    if (!value.trim()) return 'Title is required and cannot be empty.';
    if (value.trim().length > 500) return 'Title must be 500 characters or fewer.';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    setSuccessMsg(null);

    // Client-side validation
    const err = validateTitle(title);
    setTitleError(err);
    if (err) {
      titleRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const issue = await createIssue(title.trim(), description.trim());
      setTitle('');
      setDescription('');
      setTitleError(null);
      setSuccessMsg(`Issue "${issue.title}" created.`);
      onCreated();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTitle(e.target.value);
    if (titleError) setTitleError(validateTitle(e.target.value));
    if (successMsg) setSuccessMsg(null);
  }

  return (
    <section className="card" aria-labelledby="create-issue-heading">
      <div className="card__header">
        <h2 id="create-issue-heading">Create Issue</h2>
      </div>
      <div className="card__body">
        <form className="issue-form" onSubmit={handleSubmit} noValidate>
          {apiError && <ErrorMessage message={apiError} />}
          {successMsg && (
            <div className="success-message" role="status">
              <span aria-hidden="true">&#10003;</span>
              {successMsg}
            </div>
          )}

          <div className="form-field">
            <label
              className="form-label form-label--required"
              htmlFor="issue-title"
            >
              Title
            </label>
            <input
              ref={titleRef}
              id="issue-title"
              type="text"
              className={`form-input${titleError ? ' form-input--error' : ''}`}
              value={title}
              onChange={handleTitleChange}
              placeholder="Short, descriptive title"
              aria-required="true"
              aria-invalid={titleError ? 'true' : 'false'}
              aria-describedby={titleError ? 'issue-title-error' : undefined}
              disabled={submitting}
              maxLength={500}
              autoComplete="off"
            />
            {titleError && (
              <span id="issue-title-error" className="form-error" role="alert">
                {titleError}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="issue-description">
              Description
            </label>
            <textarea
              id="issue-description"
              className="form-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional — provide context, steps to reproduce, etc."
              rows={4}
              disabled={submitting}
            />
            <span className="form-hint">Optional. Can be empty.</span>
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span
                  className="loading-spinner loading-spinner--sm"
                  aria-hidden="true"
                />
                Creating…
              </>
            ) : (
              'Create Issue'
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
