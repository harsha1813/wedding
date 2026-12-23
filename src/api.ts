import { handle } from './mock/server'

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(
    status: number,
    errors: Record<string, string[]> = {},
    message = 'Request failed',
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '')

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true'

const TOKEN_KEY = 'wedding-system-auth-token'

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getAuthToken()

  let response: Response

  try {
    response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw new ApiError(
      0,
      {},
      'Unable to connect to the server. Please check your connection and try again.',
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const errors =
      data?.errors && typeof data.errors === 'object'
        ? (data.errors as Record<string, string[]>)
        : {}

    throw new ApiError(
      response.status,
      errors,
      data?.message || `Request failed with status ${response.status}`,
    )
  }

  return data as T
}

/**
 * Existing screens continue using the same api(method, path, body) signature.
 * Mock mode stays enabled until the real backend endpoints are implemented.
 */

export function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  // Authentication always uses the real Laravel backend.
  if (path === '/register' || path === '/login') {
    return request<T>(method, path, body)
  }

  // Wedding creation uses Laravel and Supabase.
  if (method === 'POST' && path === '/weddings') {
    return request<T>(method, path, body)
  }

  // Fetch a specific wedding from Laravel and Supabase.
  if (method === 'GET' && /^\/weddings\/\d+$/.test(path)) {
    return request<T>(method, path, body)
  }

  // All unfinished endpoints continue using the mock server.
  if (USE_MOCK_API) {
    return handle<T>(method, path, body)
  }

  return request<T>(method, path, body)
}
