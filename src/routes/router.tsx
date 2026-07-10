import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/login/LoginPage.tsx'
import { OverviewPage } from '../pages/dashboard/OverviewPage.tsx'
import { ProtectedLayout } from './ProtectedLayout.tsx'
import { RequireRole } from './RequireRole.tsx'

// Placeholder until the transactions page lands.
function TransactionsPlaceholder() {
  return <div className="p-10 font-display text-2xl">Transactions</div>
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedLayout />,
    children: [
      { path: '/dashboard', element: <OverviewPage /> },
      {
        path: '/dashboard/transactions',
        element: (
          <RequireRole allowed={['maker']}>
            <TransactionsPlaceholder />
          </RequireRole>
        ),
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
