import { useEffect, useState } from 'react'

interface Countdown {
  secondsLeft: number
  expired: boolean
}

/**
 * Ticks once per second toward the expiry of something issued at `issuedAt`.
 * `secondsLeft` is derived during render (not stored in lagging state), so a
 * new `issuedAt` is reflected on the same render — the interval only nudges a
 * re-render each second.
 */
export function useCountdown(issuedAt: number, ttlSeconds: number): Countdown {
  const [, forceTick] = useState(0)

  const secondsLeft = Math.max(0, Math.ceil((issuedAt + ttlSeconds * 1000 - Date.now()) / 1000))
  const expired = secondsLeft <= 0

  useEffect(() => {
    if (expired) return
    const timer = setInterval(() => forceTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [issuedAt, ttlSeconds, expired])

  return { secondsLeft, expired }
}
