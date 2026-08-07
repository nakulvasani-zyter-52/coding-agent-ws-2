/**
 * API client with runtime backend address resolution.
 *
 * Address priority (first match wins):
 *  1. ?endpoint= query parameter
 *  2. window.__API_ENDPOINT__ injected by the host page
 *  3. window.location.origin — works with no config when the backend
 *     serves this page from the same process (the normal deployment case)
 */

declare global {
  interface Window {
    __API_ENDPOINT__?: string;
  }
}

function resolveBaseUrl(): string {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('endpoint');
  if (fromQuery) return fromQuery.replace(/\/$/, '');

  if (window.__API_ENDPOINT__) {
    return window.__API_ENDPOINT__.replace(/\/$/, '');
  }

  return window.location.origin;
}

export const resolvedEndpoint: string = resolveBaseUrl();

// ---- Error type --------------------------------------------------------

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly endpoint: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---- Core fetch wrapper ------------------------------------------------

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${resolvedEndpoint}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new ApiError(
      `Network error — could not reach ${resolvedEndpoint}: ${msg}`,
      0,
      resolvedEndpoint,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      `Server returned non-JSON response (HTTP ${response.status})`,
      response.status,
      resolvedEndpoint,
    );
  }

  if (!response.ok) {
    const errData = data as { error?: string };
    const message = errData.error ?? `HTTP ${response.status}`;
    throw new ApiError(message, response.status, resolvedEndpoint);
  }

  return data as T;
}
