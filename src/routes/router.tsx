import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/login/LoginPage.tsx'

// Placeholder until the dashboard shell lands; route guards are added with it.
function DashboardPlaceholder() {
  return <div className="p-10 font-display text-2xl">Dashboard</div>
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/dashboard', element: <DashboardPlaceholder /> },
  { path: '*', element: <Navigate to="/login" replace /> },
])
