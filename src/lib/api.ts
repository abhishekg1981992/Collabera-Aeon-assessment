export class ApiError extends Error {
  readonly code: string
  readonly status: number

  constructor(code: string, message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const body = await res.json()
    if (body?.error?.code && body?.error?.message) {
      return new ApiError(body.error.code, body.error.message, res.status)
    }
  } catch {
    // fall through to the generic error
  }
  return new ApiError('UNEXPECTED', 'Something went wrong. Please try again.', res.status)
}

async function send<T>(path: string, init: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, init)
  } catch {
    throw new ApiError('NETWORK', 'Unable to reach the server. Check your connection.', 0)
  }
  if (!res.ok) throw await parseError(res)
  return res.json() as Promise<T>
}

export function apiPost<T>(path: string, body: unknown, token?: string): Promise<T> {
  return send<T>(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
}

export function apiGet<T>(path: string, token?: string): Promise<T> {
  return send<T>(path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
}
