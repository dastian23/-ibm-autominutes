import { ApiError } from './errors'

function getBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL
  if (!raw) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not set.')
  }
  return raw.replace(/\/+$/, '')
}

interface RequestOptions {
  body?: unknown
  headers?: HeadersInit
  signal?: AbortSignal
}

async function request<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = `${getBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`

  let response: Response
  try {
    response = await fetch(url, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      cache: 'no-store',
    })
  } catch (networkError) {
    const message = networkError instanceof Error ? networkError.message : 'Network request failed'
    throw new ApiError(message, 0)
  }

  if (response.status === 204) {
    return undefined as T
  }

  let parsed: unknown = null
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      parsed = await response.json()
    } catch {}
  }

  if (!response.ok) {
    const fallbackMessage = `HTTP ${response.status} on ${method} ${path}`
    const backendMessage =
      parsed && typeof parsed === 'object' && 'message' in parsed
        ? String((parsed as { message: unknown }).message)
        : null
    throw new ApiError(backendMessage ?? fallbackMessage, response.status, parsed)
  }

  return parsed as T
}

export const httpClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  del: <T = void>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
}
