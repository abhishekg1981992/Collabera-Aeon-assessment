import { configureStore } from '@reduxjs/toolkit'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import authReducer, { type AuthState } from '../store/authSlice.ts'
import themeReducer from '../store/themeSlice.ts'

type PreloadedAuth = Partial<AuthState>

/** Builds a fresh store per test so state never leaks between cases. */
export function makeStore(auth?: PreloadedAuth) {
  return configureStore({
    reducer: { auth: authReducer, theme: themeReducer },
    preloadedState: auth
      ? { auth: { ...defaultAuth(), ...auth } }
      : undefined,
  })
}

function defaultAuth(): AuthState {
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

export function renderWithProviders(
  ui: ReactElement,
  options?: { auth?: PreloadedAuth; store?: ReturnType<typeof makeStore> },
) {
  const store = options?.store ?? makeStore(options?.auth)
  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>),
  }
}
