import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../test/renderWithProviders.tsx'
import { useIdleSession } from './useIdleSession.ts'

function wrapper(store: ReturnType<typeof makeStore>) {
  return ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useIdleSession', () => {
  it('does not warn before 10s of inactivity', () => {
    const store = makeStore({ token: 'tok', role: 'maker' })
    const { result } = renderHook(() => useIdleSession(true), { wrapper: wrapper(store) })

    act(() => {
      vi.advanceTimersByTime(9_000)
    })
    expect(result.current.warning).toBe(false)
  })

  it('warns at 10s and counts down toward logout', () => {
    const store = makeStore({ token: 'tok', role: 'maker' })
    const { result } = renderHook(() => useIdleSession(true), { wrapper: wrapper(store) })

    act(() => {
      vi.advanceTimersByTime(10_500)
    })
    expect(result.current.warning).toBe(true)
    expect(result.current.secondsLeft).toBeLessThanOrEqual(20)
  })

  it('logs out at 30s total since last activity', () => {
    const store = makeStore({ token: 'tok', role: 'maker' })
    const { result } = renderHook(() => useIdleSession(true), { wrapper: wrapper(store) })

    act(() => {
      vi.advanceTimersByTime(30_100)
    })
    // In the app, logout unmounts the layout and the modal disappears with it.
    expect(store.getState().auth.token).toBeNull()
    expect(store.getState().auth.signedOutReason).toMatch(/inactivity/i)
  })

  it('staySignedIn dismisses the warning and resets the timer', () => {
    const store = makeStore({ token: 'tok', role: 'maker' })
    const { result } = renderHook(() => useIdleSession(true), { wrapper: wrapper(store) })

    act(() => {
      vi.advanceTimersByTime(11_000)
    })
    expect(result.current.warning).toBe(true)

    act(() => {
      result.current.staySignedIn()
    })
    expect(result.current.warning).toBe(false)

    // Another 9s should not re-warn now that the timer reset.
    act(() => {
      vi.advanceTimersByTime(9_000)
    })
    expect(result.current.warning).toBe(false)
    expect(store.getState().auth.token).toBe('tok')
  })
})
