import { Outlet } from 'react-router-dom'
import { IdleWarningModal } from '../components/session/IdleWarningModal.tsx'
import { useIdleSession } from '../hooks/useIdleSession.ts'
import { useAppSelector } from '../store/hooks.ts'
import { RequireAuth } from './RequireAuth.tsx'

/** Wraps every authenticated route with the idle-session policy. */
function IdleGuard({ children }: { children: React.ReactNode }) {
  const authenticated = useAppSelector((s) => s.auth.token !== null)
  const idle = useIdleSession(authenticated)

  return (
    <>
      {children}
      {idle.warning && (
        <IdleWarningModal
          secondsLeft={idle.secondsLeft}
          onStay={idle.staySignedIn}
          onSignOut={idle.signOutNow}
        />
      )}
    </>
  )
}

export function ProtectedLayout() {
  return (
    <RequireAuth>
      <IdleGuard>
        <Outlet />
      </IdleGuard>
    </RequireAuth>
  )
}
