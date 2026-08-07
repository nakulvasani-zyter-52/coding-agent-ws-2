import { apiFetch } from './client'
import type {
  Issue,
  IssueStatus,
  Comment,
  IssueSummary,
  IssueListResponse,
  CommentListResponse,
} from '../types'

// ─── Issues ──────────────────────────────────────────────────────────────────

export async function createIssue(data: {
  title: string
  description: string
}): Promise<Issue> {
  return apiFetch<Issue>('/issues', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function listIssues(status?: IssueStatus): Promise<Issue[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  const response = await apiFetch<IssueListResponse>(`/issues${qs}`)
  return response.issues
}

export async function getIssue(id: string): Promise<Issue> {
  return apiFetch<Issue>(`/issues/${encodeURIComponent(id)}`)
}

export async function advanceIssueStatus(
  id: string,
  status: IssueStatus,
): Promise<Issue> {
  return apiFetch<Issue>(`/issues/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

// ─── Comments ────────────────────────────────────────────────────────────────

export async function addComment(
  issueId: string,
  body: string,
): Promise<Comment> {
  return apiFetch<Comment>(`/issues/${encodeURIComponent(issueId)}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export async function listComments(issueId: string): Promise<Comment[]> {
  const response = await apiFetch<CommentListResponse>(
    `/issues/${encodeURIComponent(issueId)}/comments`,
  )
  return response.comments
}

// ─── Summary ─────────────────────────────────────────────────────────────────

export async function getSummary(): Promise<IssueSummary> {
  return apiFetch<IssueSummary>('/summary')
}
