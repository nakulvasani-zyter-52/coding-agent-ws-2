import { apiFetch } from './client';
import type { Comment } from '../types';

export async function getComments(issueId: string): Promise<{ comments: Comment[] }> {
  return apiFetch<{ comments: Comment[] }>(`/api/v1/issues/${issueId}/comments`);
}

export async function addComment(issueId: string, body: string): Promise<Comment> {
  return apiFetch<Comment>(`/api/v1/issues/${issueId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  });
}
