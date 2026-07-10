import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiGet, apiPost } from './api.ts'

afterEach(() => {
  vi.restoreAllMocks()
})

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

describe('api client', () => {
  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ ok: true })))
    await expect(apiGet('/api/health')).resolves.toEqual({ ok: true })
  })

  it('throws a typed ApiError from the error envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ error: { code: 'RATE_LIMITED', message: 'Slow down.' } }, 429),
      ),
    )
    await expect(apiPost('/api/getSecureWord', {})).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      status: 429,
      message: 'Slow down.',
    })
  })

  it('maps a network failure to a NETWORK ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed to fetch')))
    const error = await apiGet('/api/health').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('NETWORK')
  })

  it('attaches the bearer token when provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)
    await apiGet('/api/transaction-history', 'tok-123')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/transaction-history',
      expect.objectContaining({ headers: { Authorization: 'Bearer tok-123' } }),
    )
  })
})
