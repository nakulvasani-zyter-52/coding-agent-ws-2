// Domain types matching the shared API contract

export type IssueStatus = 'open' | 'in_progress' | 'done'

export interface Issue {
  id: string
  title: string
  description: string
  status: IssueStatus
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  issueId: string
  body: string
  createdAt: string
}

export interface ApiError {
  error: string
  code: string
}

export interface IssueSummary {
  open: number
  in_progress: number
  done: number
}

export interface IssueListResponse {
  issues: Issue[]
}

export interface CommentListResponse {
  comments: Comment[]
}

// Status lifecycle: open -> in_progress -> done (linear, no skipping, no reverting)
export const STATUS_TRANSITIONS: Record<IssueStatus, IssueStatus | null> = {
  open: 'in_progress',
  in_progress: 'done',
  done: null,
}

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
}

export const STATUS_NEXT_LABELS: Record<IssueStatus, string> = {
  open: 'Start Progress',
  in_progress: 'Mark Done',
  done: '',
}
