// Shared domain types matching the API contract exactly

export type Status = 'open' | 'in_progress' | 'done';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  issueId: string;
  body: string;
  createdAt: string;
}

export interface Summary {
  open: number;
  in_progress: number;
  done: number;
}

// Legal status transitions: open -> in_progress -> done
export const NEXT_STATUS: Partial<Record<Status, Status>> = {
  open: 'in_progress',
  in_progress: 'done',
};

export const STATUS_LABELS: Record<Status, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
};

export const STATUS_TRANSITION_LABELS: Partial<Record<Status, string>> = {
  open: 'Move to In Progress',
  in_progress: 'Mark as Done',
};
