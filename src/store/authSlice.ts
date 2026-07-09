import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { ApiError, apiPost } from '../lib/api.ts'
import { loginHash } from '../lib/crypto.ts'

export type Role = 'maker' | 'viewer'

export interface AuthUser {
  name: string
  email: string
  maskedEmail: string
}

export interface AuthError {
  code: string
  message: string
}

export type LoginStep = 'email' | 'password' | 'mfa' | 'authenticated'

interface SecureWord {
  word: string
  issuedAt: number
  expiresIn: number
}

export interface AuthState {
  step: LoginStep
  email: string | null
  secureWord: SecureWord | null
  mfaSessionId: string | null
  token: string | null
  role: Role | null
  user: AuthUser | null
  status: 'idle' | 'loading'
  error: AuthError | null
  /** Set when the user is signed out without asking (idle timeout). */
  signedOutReason: string | null
}

const SESSION_KEY = 'dummybank.session'

interface PersistedSession {
  token: string
  role: Role
  user: AuthUser
}

function loadSession(): PersistedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedSession
    return parsed.token && parsed.role && parsed.user ? parsed : null
  } catch {
    return null
  }
}

function initialState(): AuthState {
  const session = loadSession()
  return {
    step: session ? 'authenticated' : 'email',
    email: session?.user.email ?? null,
    secureWord: null,
    mfaSessionId: null,
    token: session?.token ?? null,
    role: session?.role ?? null,
    user: session?.user ?? null,
    status: 'idle',
    error: null,
    signedOutReason: null,
  }
}

function toAuthError(err: unknown): AuthError {
  if (err instanceof ApiError) return { code: err.code, message: err.message }
  return { code: 'UNEXPECTED', message: 'Something went wrong. Please try again.' }
}

export const requestSecureWord = createAsyncThunk<
  { email: string; secureWord: SecureWord },
  { email: string },
  { rejectValue: AuthError }
>('auth/requestSecureWord', async ({ email }, { rejectWithValue }) => {
  try {
    const res = await apiPost<{ secureWord: string; issuedAt: number; expiresIn: number }>(
      '/api/getSecureWord',
      { email },
    )
    return {
      email,
      secureWord: { word: res.secureWord, issuedAt: res.issuedAt, expiresIn: res.expiresIn },
    }
  } catch (err) {
    return rejectWithValue(toAuthError(err))
  }
})

export const submitLogin = createAsyncThunk<
  { mfaSessionId: string },
  { password: string },
  { state: { auth: AuthState }; rejectValue: AuthError }
>('auth/submitLogin', async ({ password }, { getState, rejectWithValue }) => {
  const { email, secureWord } = getState().auth
  if (!email || !secureWord) {
    return rejectWithValue({ code: 'FLOW', message: 'Start again from your email.' })
  }
  try {
    const hashedPassword = await loginHash(password, secureWord.word)
    return await apiPost<{ mfaSessionId: string }>('/api/login', {
      email,
      secureWord: secureWord.word,
      hashedPassword,
    })
  } catch (err) {
    return rejectWithValue(toAuthError(err))
  }
})

export const submitMfa = createAsyncThunk<
  { token: string; role: Role; user: AuthUser },
  { code: string },
  { state: { auth: AuthState }; rejectValue: AuthError }
>('auth/submitMfa', async ({ code }, { getState, rejectWithValue }) => {
  const { mfaSessionId } = getState().auth
  if (!mfaSessionId) {
    return rejectWithValue({ code: 'FLOW', message: 'Start again from your email.' })
  }
  try {
    const res = await apiPost<{ token: string; role: Role; user: AuthUser }>('/api/verifyMfa', {
      mfaSessionId,
      code,
    })
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ token: res.token, role: res.role, user: res.user }),
    )
    return res
  } catch (err) {
    return rejectWithValue(toAuthError(err))
  }
})

export const logout = createAsyncThunk<void, { reason?: string } | undefined>(
  'auth/logout',
  async (_arg, { getState }) => {
    const { token } = (getState() as { auth: AuthState }).auth
    sessionStorage.removeItem(SESSION_KEY)
    if (token) {
      // Best-effort server-side revocation; local sign-out must not fail.
      await apiPost('/api/logout', {}, token).catch(() => undefined)
    }
  },
)

/** Error codes that invalidate the whole flow and return the user to step 1. */
const RESTART_CODES = new Set([
  'SECURE_WORD_INVALID',
  'SECURE_WORD_EXPIRED',
  'MFA_SESSION_INVALID',
  'FLOW',
])

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    backToEmail(state) {
      state.step = 'email'
      state.secureWord = null
      state.mfaSessionId = null
      state.error = null
    },
    /** Re-enter step 2 without a new API call while the word is still valid. */
    continueToPassword(state) {
      if (state.secureWord) {
        state.step = 'password'
        state.error = null
      }
    },
    clearError(state) {
      state.error = null
    },
    secureWordExpired(state) {
      if (state.step === 'password') {
        state.error = {
          code: 'SECURE_WORD_EXPIRED',
          message: 'Your secure word has expired. Request a new one.',
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestSecureWord.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(requestSecureWord.fulfilled, (state, action) => {
        state.status = 'idle'
        state.email = action.payload.email
        state.secureWord = action.payload.secureWord
        state.step = 'password'
      })
      .addCase(requestSecureWord.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload ?? { code: 'UNEXPECTED', message: 'Please try again.' }
      })

      .addCase(submitLogin.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(submitLogin.fulfilled, (state, action) => {
        state.status = 'idle'
        state.mfaSessionId = action.payload.mfaSessionId
        state.secureWord = null // single-use; consumed by the server
        state.step = 'mfa'
      })
      .addCase(submitLogin.rejected, (state, action) => {
        state.status = 'idle'
        const error = action.payload ?? { code: 'UNEXPECTED', message: 'Please try again.' }
        state.error = error
        if (RESTART_CODES.has(error.code)) {
          state.step = 'email'
          state.secureWord = null
        }
      })

      .addCase(submitMfa.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(submitMfa.fulfilled, (state, action) => {
        state.status = 'idle'
        state.token = action.payload.token
        state.role = action.payload.role
        state.user = action.payload.user
        state.mfaSessionId = null
        state.step = 'authenticated'
        state.signedOutReason = null
      })
      .addCase(submitMfa.rejected, (state, action) => {
        state.status = 'idle'
        const error = action.payload ?? { code: 'UNEXPECTED', message: 'Please try again.' }
        state.error = error
        if (RESTART_CODES.has(error.code)) {
          state.step = 'email'
          state.mfaSessionId = null
        }
      })

      .addCase(logout.pending, (_state, action) => {
        const reason = action.meta.arg?.reason ?? null
        return { ...initialStateSignedOut(), signedOutReason: reason }
      })
  },
})

function initialStateSignedOut(): AuthState {
  return {
    step: 'email',
    email: null,
    secureWord: null,
    mfaSessionId: null,
    token: null,
    role: null,
    user: null,
    status: 'idle',
    error: null,
    signedOutReason: null,
  }
}

export const { backToEmail, continueToPassword, clearError, secureWordExpired } =
  authSlice.actions

export default authSlice.reducer
