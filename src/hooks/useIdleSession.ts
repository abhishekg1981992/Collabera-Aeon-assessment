import { useEffect, useRef, useState } from 'react'
import { logout } from '../store/authSlice.ts'
import { useAppDispatch } from '../store/hooks.ts'

export const IDLE_WARN_AFTER_MS = 10_000
export const IDLE_LOGOUT_AFTER_MS = 30_000 // total since last activity
const TICK_MS = 250

const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'pointerdown', 'scroll', 'touchstart'] as const

interface IdleSession {
  warning: boolean
  secondsLeft: number
  staySignedIn: () => void
  signOutNow: () => void
}

/**
 * Idle-session policy: warn after 10s of inactivity, then sign out at the
 * 30s mark unless the user explicitly responds. Once the warning is showing,
 * passive activity (mouse, keys) no longer counts — dismissing requires a
 * deliberate click, per "auto-logout if no response".
 */
export function useIdleSession(enabled: boolean): IdleSession {
  const dispatch = useAppDispatch()
  const [warning, setWarning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(IDLE_LOGOUT_AFTER_MS / 1000)
  const lastActivityRef = useRef(Date.now())
  const warningRef = useRef(false)

  useEffect(() => {
    if (!enabled) return

    lastActivityRef.current = Date.now()
    warningRef.current = false
    setWarning(false)

    const onActivity = () => {
      if (!warningRef.current) lastActivityRef.current = Date.now()
    }
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, onActivity, { passive: true })
    }

    const timer = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current

      if (elapsed >= IDLE_LOGOUT_AFTER_MS) {
        void dispatch(logout({ reason: 'You were signed out due to inactivity.' }))
        return
      }

      const shouldWarn = elapsed >= IDLE_WARN_AFTER_MS
      if (shouldWarn !== warningRef.current) {
        warningRef.current = shouldWarn
        setWarning(shouldWarn)
      }
      if (shouldWarn) {
        setSecondsLeft(Math.ceil((IDLE_LOGOUT_AFTER_MS - elapsed) / 1000))
      }
    }, TICK_MS)

    return () => {
      clearInterval(timer)
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, onActivity)
      }
    }
  }, [enabled, dispatch])

  return {
    warning,
    secondsLeft,
    staySignedIn() {
      lastActivityRef.current = Date.now()
      warningRef.current = false
      setWarning(false)
    },
    signOutNow() {
      void dispatch(logout(undefined))
    },
  }
}
