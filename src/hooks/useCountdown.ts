import { useEffect, useState } from 'react'

interface Countdown {
  secondsLeft: number
  expired: boolean
}

/** Ticks once per second toward the expiry of something issued at `issuedAt`. */
export function useCountdown(issuedAt: number, ttlSeconds: number): Countdown {
  const compute = () =>
    Math.max(0, Math.ceil((issuedAt + ttlSeconds * 1000 - Date.now()) / 1000))

  const [secondsLeft, setSecondsLeft] = useState(compute)

  useEffect(() => {
    setSecondsLeft(compute())
    const timer = setInterval(() => {
      const next = compute()
      setSecondsLeft(next)
      if (next <= 0) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issuedAt, ttlSeconds])

  return { secondsLeft, expired: secondsLeft <= 0 }
}
