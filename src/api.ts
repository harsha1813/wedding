import { handle } from './mock/server'

export { ApiError } from './mock/server'

// Same signature as the real app's api(): the screens are unchanged, only the transport is a mock.
export function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  return handle<T>(method, path, body)
}
