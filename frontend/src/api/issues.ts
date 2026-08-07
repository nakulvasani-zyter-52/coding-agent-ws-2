import { apiFetch } from './client';
import type { Issue, Status, Summary } from '../types';

export async function createIssue(title: string, description: string): Promise<Issue> {
  return apiFetch<Issue>('/api/v1/issues', {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function listIssues(status?: Status | ''): Promise<{ issues: Issue[] }> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<{ issues: Issue[] }>(`/api/v1/issues${query}`);
}

export async function updateIssueStatus(id: string, status: Status): Promise<Issue> {
  return apiFetch<Issue>(`/api/v1/issues/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function getSummary(): Promise<Summary> {
  return apiFetch<Summary>('/api/v1/issues/summary');
}
