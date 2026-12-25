import { useState } from 'react'
import { readStorage, writeStorage } from '../lib/storage'
import { listZones } from '../lib/time'

const KEY = 'compare-zone'

/** The timezone results are compared with, remembered between visits. */
export function useSavedZone(localZone: string) {
  const [zone, setZone] = useState(() => {
    const saved = readStorage(KEY)
    if (saved && listZones().includes(saved)) return saved
    return localZone === 'America/New_York' ? 'Europe/London' : 'America/New_York'
  })

  const save = (next: string) => {
    writeStorage(KEY, next)
    setZone(next)
  }

  return [zone, save] as const
}
