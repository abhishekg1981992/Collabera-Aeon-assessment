import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from './useCountdown.ts'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('useCountdown', () => {
  it('counts down each second and reports expiry at zero', () => {
    const issuedAt = Date.now()
    const { result } = renderHook(() => useCountdown(issuedAt, 60))
    expect(result.current.secondsLeft).toBe(60)
    expect(result.current.expired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(59_000)
    })
    expect(result.current.secondsLeft).toBe(1)
    expect(result.current.expired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(result.current.secondsLeft).toBe(0)
    expect(result.current.expired).toBe(true)
  })

  it('reports expired immediately for an already-elapsed word', () => {
    const { result } = renderHook(() => useCountdown(Date.now() - 61_000, 60))
    expect(result.current.expired).toBe(true)
  })
})
