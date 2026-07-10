import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { makeStore } from '../test/renderWithProviders.tsx'
import { RequireAuth } from './RequireAuth.tsx'
import { RequireRole } from './RequireRole.tsx'

function authState(token: string | null, role: 'maker' | 'viewer' | null) {
  return {
    token,
    role,
    step: (token ? 'authenticated' : 'email') as 'authenticated' | 'email',
    user: token ? { name: 'X', email: 'x@dummybank.com', maskedEmail: 'x' } : null,
  }
}

function renderAt(path: string, store: ReturnType<typeof makeStore>, element: React.ReactNode) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route path="/dashboard" element={<div>Overview Screen</div>} />
          <Route path="/dashboard/transactions" element={element} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('RequireAuth', () => {
  it('redirects an unauthenticated user to login', () => {
    const store = makeStore(authState(null, null))
    renderAt(
      '/dashboard/transactions',
      store,
      <RequireAuth>
        <div>Protected</div>
      </RequireAuth>,
    )
    expect(screen.getByText('Login Screen')).toBeInTheDocument()
  })

  it('renders the protected content when a token is present', () => {
    const store = makeStore(authState('tok', 'maker'))
    renderAt(
      '/dashboard/transactions',
      store,
      <RequireAuth>
        <div>Protected</div>
      </RequireAuth>,
    )
    expect(screen.getByText('Protected')).toBeInTheDocument()
  })
})

describe('RequireRole', () => {
  it('redirects a viewer away from a maker-only route to Overview', () => {
    const store = makeStore(authState('tok', 'viewer'))
    renderAt(
      '/dashboard/transactions',
      store,
      <RequireRole allowed={['maker']}>
        <div>Transactions Screen</div>
      </RequireRole>,
    )
    expect(screen.getByText('Overview Screen')).toBeInTheDocument()
    expect(screen.queryByText('Transactions Screen')).not.toBeInTheDocument()
  })

  it('lets a maker through to the maker-only route', () => {
    const store = makeStore(authState('tok', 'maker'))
    renderAt(
      '/dashboard/transactions',
      store,
      <RequireRole allowed={['maker']}>
        <div>Transactions Screen</div>
      </RequireRole>,
    )
    expect(screen.getByText('Transactions Screen')).toBeInTheDocument()
  })
})
