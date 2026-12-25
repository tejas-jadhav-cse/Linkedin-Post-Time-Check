import { useEffect, useState } from 'react'

export type CopyStatus = 'idle' | 'copied' | 'failed'

export function useCopy() {
  const [status, setStatus] = useState<CopyStatus>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 2000)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      // Blocked by the browser, or the page isn't on HTTPS.
      setStatus('failed')
    }
  }

  return { status, copy }
}
