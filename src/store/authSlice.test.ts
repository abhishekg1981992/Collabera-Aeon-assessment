import { configureStore } from '@reduxjs/toolkit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../lib/api.ts'
import * as api from '../lib/api.ts'
import authReducer, {
  backToEmail,
  logout,
  requestSecureWord,
  submitLogin,
  submitMfa,
} from './authSlice.ts'

function makeStore() {
  return configureStore({ reducer: { auth: authReducer } })
}

beforeEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('requestSecureWord', () => {
  it('advances to the password step and stores the word', async () => {
    vi.spyOn(api, 'apiPost').mockResolvedValue({
      secureWord: 'SILVER CRANE',
      issuedAt: 1000,
      expiresIn: 60,
    })
    const store = makeStore()
    await store.dispatch(requestSecureWord({ email: 'maker@dummybank.com' }))

    const state = store.getState().auth
    expect(state.step).toBe('password')
    expect(state.email).toBe('maker@dummybank.com')
    expect(state.secureWord?.word).toBe('SILVER CRANE')
  })

  it('surfaces a rate-limit error without advancing', async () => {
    vi.spyOn(api, 'apiPost').mockRejectedValue(
      new ApiError('RATE_LIMITED', 'Please wait 10s.', 429),
    )
    const store = makeStore()
    await store.dispatch(requestSecureWord({ email: 'maker@dummybank.com' }))

    const state = store.getState().auth
    expect(state.step).toBe('email')
    expect(state.error?.code).toBe('RATE_LIMITED')
  })
})

describe('submitLogin', () => {
  it('moves to MFA and clears the secure word on success', async () => {
    const store = makeStore()
    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({
      secureWord: 'SILVER CRANE',
      issuedAt: Date.now(),
      expiresIn: 60,
    })
    await store.dispatch(requestSecureWord({ email: 'maker@dummybank.com' }))

    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({ mfaSessionId: 'mfa-1' })
    await store.dispatch(submitLogin({ password: 'password123' }))

    const state = store.getState().auth
    expect(state.step).toBe('mfa')
    expect(state.mfaSessionId).toBe('mfa-1')
    expect(state.secureWord).toBeNull()
  })

  it('returns to the email step when the secure word expired', async () => {
    const store = makeStore()
    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({
      secureWord: 'SILVER CRANE',
      issuedAt: Date.now(),
      expiresIn: 60,
    })
    await store.dispatch(requestSecureWord({ email: 'maker@dummybank.com' }))

    vi.spyOn(api, 'apiPost').mockRejectedValueOnce(
      new ApiError('SECURE_WORD_EXPIRED', 'Expired.', 401),
    )
    await store.dispatch(submitLogin({ password: 'password123' }))

    const state = store.getState().auth
    expect(state.step).toBe('email')
    expect(state.error?.code).toBe('SECURE_WORD_EXPIRED')
  })
})

describe('submitMfa', () => {
  async function reachMfa(store: ReturnType<typeof makeStore>) {
    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({
      secureWord: 'SILVER CRANE',
      issuedAt: Date.now(),
      expiresIn: 60,
    })
    await store.dispatch(requestSecureWord({ email: 'maker@dummybank.com' }))
    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({ mfaSessionId: 'mfa-1' })
    await store.dispatch(submitLogin({ password: 'password123' }))
  }

  it('stores token, role and user and persists the session on success', async () => {
    const store = makeStore()
    await reachMfa(store)

    vi.spyOn(api, 'apiPost').mockResolvedValueOnce({
      token: 'tok-123',
      role: 'maker',
      user: { name: 'Marcus Webb', email: 'maker@dummybank.com', maskedEmail: 'm•••r@dummybank.com' },
    })
    await store.dispatch(submitMfa({ code: '473829' }))

    const state = store.getState().auth
    expect(state.step).toBe('authenticated')
    expect(state.token).toBe('tok-123')
    expect(state.role).toBe('maker')
    expect(sessionStorage.getItem('dummybank.session')).toContain('tok-123')
  })

  it('keeps the user on the MFA step after a wrong code', async () => {
    const store = makeStore()
    await reachMfa(store)

    vi.spyOn(api, 'apiPost').mockRejectedValueOnce(
      new ApiError('MFA_CODE_INVALID', 'That code is not correct. 2 attempts remaining.', 401),
    )
    await store.dispatch(submitMfa({ code: '000000' }))

    const state = store.getState().auth
    expect(state.step).toBe('mfa')
    expect(state.error?.code).toBe('MFA_CODE_INVALID')
  })
})

describe('logout and navigation', () => {
  it('clears all session state and records the reason', async () => {
    const store = makeStore()
    sessionStorage.setItem('dummybank.session', 'x')
    await store.dispatch(logout({ reason: 'You were signed out due to inactivity.' }))

    const state = store.getState().auth
    expect(state.token).toBeNull()
    expect(state.role).toBeNull()
    expect(state.step).toBe('email')
    expect(state.signedOutReason).toBe('You were signed out due to inactivity.')
    expect(sessionStorage.getItem('dummybank.session')).toBeNull()
  })

  it('backToEmail resets the downstream flow state', () => {
    const store = makeStore()
    store.dispatch(backToEmail())
    expect(store.getState().auth.step).toBe('email')
    expect(store.getState().auth.secureWord).toBeNull()
  })
})
