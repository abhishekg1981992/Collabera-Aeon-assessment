import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/login/LoginPage.tsx'
import { OverviewPage } from '../pages/dashboard/OverviewPage.tsx'
import { TransactionsPage } from '../pages/dashboard/TransactionsPage.tsx'
import { ProtectedLayout } from './ProtectedLayout.tsx'
import { RequireRole } from './RequireRole.tsx'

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
            <TransactionsPage />
          </RequireRole>
        ),
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
