import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Role } from '../store/authSlice.ts'
import { useAppSelector } from '../store/hooks.ts'

interface RequireRoleProps {
  allowed: Role[]
  children: ReactNode
}

/**
 * Role gate for authenticated users; viewers hitting Transactions land back
 * on Overview. Hiding the nav item elsewhere is UX — this is enforcement,
 * and the API's bearer check is the final boundary.
 */
export function RequireRole({ allowed, children }: RequireRoleProps) {
  const role = useAppSelector((s) => s.auth.role)

  if (!role || !allowed.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}
