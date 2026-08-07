import { useEffect, useState, useCallback, useRef } from 'react';
import { getComments, addComment } from '../api/comments';
import type { Comment } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

interface CommentThreadProps {
  issueId: string;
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

export function CommentThread({ issueId }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [body, setBody] = useState('');
  const [bodyError, setBodyError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const listBottomRef = useRef<HTMLDivElement>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getComments(issueId);
      setComments(data.comments);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // Scroll to bottom when comments load
  useEffect(() => {
    listBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [comments.length]);

  function validateBody(value: string): string | null {
    if (!value.trim()) return 'Comment body cannot be empty.';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const err = validateBody(body);
    setBodyError(err);
    if (err) {
      textareaRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const comment = await addComment(issueId, body.trim());
      setComments(prev => [...prev, comment]);
      setBody('');
      setBodyError(null);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleBodyChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setBody(e.target.value);
    if (bodyError) setBodyError(validateBody(e.target.value));
  }

  return (
    <section className="card" aria-labelledby="comments-heading">
      <div className="card__header">
        <h3 id="comments-heading">Comments</h3>
        {!loading && (
          <span className="count-badge" aria-label={`${comments.length} comments`}>
            {comments.length}
          </span>
        )}
      </div>

      <div className="card__body">
        {/* Comment list */}
        {loading ? (
          <LoadingSpinner label="Loading comments…" />
        ) : loadError ? (
          <ErrorMessage message={loadError} heading="Could not load comments" />
        ) : comments.length === 0 ? (
          <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: '16px' }}>
            No comments yet. Be the first to add one.
          </p>
        ) : (
          <ul className="comment-list" aria-label="Comments" style={{ marginBottom: '16px' }}>
            {comments.map(comment => (
              <li key={comment.id} className="comment-item">
                <p className="comment-item__body">{comment.body}</p>
                <time
                  className="comment-item__meta"
                  dateTime={comment.createdAt}
                  title={comment.createdAt}
                >
                  {formatDateTime(comment.createdAt)}
                </time>
              </li>
            ))}
            <div ref={listBottomRef} aria-hidden="true" />
          </ul>
        )}

        {/* Add comment form */}
        <form
          className="comment-form"
          onSubmit={handleSubmit}
          aria-label="Add a comment"
          noValidate
        >
          {submitError && <ErrorMessage message={submitError} />}

          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="comment-body">
              Add a comment
            </label>
            <textarea
              ref={textareaRef}
              id="comment-body"
              className={`form-textarea${bodyError ? ' form-textarea--error' : ''}`}
              value={body}
              onChange={handleBodyChange}
              placeholder="Write your comment here…"
              rows={3}
              disabled={submitting}
              aria-required="true"
              aria-invalid={bodyError ? 'true' : 'false'}
              aria-describedby={bodyError ? 'comment-body-error' : undefined}
            />
            {bodyError && (
              <span id="comment-body-error" className="form-error" role="alert">
                {bodyError}
              </span>
            )}
          </div>

          <div className="comment-form__footer">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="loading-spinner loading-spinner--sm"
                    aria-hidden="true"
                  />
                  Posting…
                </>
              ) : (
                'Add Comment'
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
