/**
 * API Client - resolves backend address at runtime.
 *
 * Resolution order (first wins):
 *   1. ?endpoint=<url>  query parameter in the page URL
 *   2. window.__API_BASE__  injected by the hosting page / server
 *   3. window.location.origin  (same-origin, no configuration needed)
 *
 * All API calls use the /api/v1 prefix appended to the resolved base.
 * The resolved origin is exported so the UI can display it.
 */

declare global {
  interface Window {
    __API_BASE__?: string
  }
}

function resolveOrigin(): string {
  // 1. Explicit query-param override
  try {
    const params = new URLSearchParams(window.location.search)
    const endpoint = params.get('endpoint')
    if (endpoint) {
      return endpoint.replace(/\/$/, '')
    }
  } catch {
    // not in a browser context during SSR / tests
  }

  // 2. Host-injected global
  if (typeof window !== 'undefined' && window.__API_BASE__) {
    return window.__API_BASE__.replace(/\/$/, '')
  }

  // 3. Same origin (default: the process that serves the page also answers the API)
  if (typeof window !== 'undefined') {
    return window.location.origin
  }

  return ''
}

export const resolvedOrigin: string = resolveOrigin()
export const API_BASE: string = `${resolvedOrigin}/api/v1`

export class ApiResponseError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiResponseError'
  }
}

/**
 * Core fetch wrapper. Throws ApiResponseError for non-2xx responses,
 * using the error body from the API when available.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${API_BASE}${path}`
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    let code = 'UNKNOWN_ERROR'
    let message = `HTTP ${response.status}`
    try {
      const body = await response.json()
      if (body && typeof body.error === 'string') message = body.error
      if (body && typeof body.code === 'string') code = body.code
    } catch {
      // non-JSON error body; keep defaults
    }
    throw new ApiResponseError(response.status, code, message)
  }

  // 204 No Content has no body
  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
