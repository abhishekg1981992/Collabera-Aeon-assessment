import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/login/LoginPage.tsx'
import { ProtectedLayout } from './ProtectedLayout.tsx'
import { RequireRole } from './RequireRole.tsx'

// Dashboard pages are code-split so the heavy chart library and dashboard UI
// stay off the login path — they load only after authentication.
const OverviewPage = lazy(() =>
  import('../pages/dashboard/OverviewPage.tsx').then((m) => ({ default: m.OverviewPage })),
)
const TransactionsPage = lazy(() =>
  import('../pages/dashboard/TransactionsPage.tsx').then((m) => ({ default: m.TransactionsPage })),
)
const CardsPage = lazy(() =>
  import('../pages/dashboard/CardsPage.tsx').then((m) => ({ default: m.CardsPage })),
)
const SettingsPage = lazy(() =>
  import('../pages/dashboard/SettingsPage.tsx').then((m) => ({ default: m.SettingsPage })),
)

function lazyRoute(node: React.ReactNode) {
  return <Suspense fallback={<div className="p-10 text-sm text-ink-faint">Loading…</div>}>{node}</Suspense>
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedLayout />,
    children: [
      { path: '/dashboard', element: lazyRoute(<OverviewPage />) },
      {
        path: '/dashboard/transactions',
        element: (
          <RequireRole allowed={['maker']}>{lazyRoute(<TransactionsPage />)}</RequireRole>
        ),
      },
      { path: '/dashboard/cards', element: lazyRoute(<CardsPage />) },
      { path: '/dashboard/settings', element: lazyRoute(<SettingsPage />) },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
