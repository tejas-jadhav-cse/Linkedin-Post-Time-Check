import { useEffect, useState } from 'react'

/** Current time, refreshed often enough to keep "2 minutes ago" true. */
export function useNow(intervalMs = 20_000): number {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
