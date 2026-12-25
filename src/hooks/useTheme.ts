import { useState } from 'react'
import { writeStorage } from '../lib/storage'

/** The starting theme is applied by the inline script in index.html. */
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark)
    writeStorage('darkMode', String(!dark))
    setDark(!dark)
  }

  return { dark, toggle }
}
