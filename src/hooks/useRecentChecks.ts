import { useState } from 'react'
import { readLink, type LinkTimestamp } from '../lib/linkedin'
import { readStorage, writeStorage } from '../lib/storage'

const KEY = 'linkedin-extractor-history'
const MAX_ITEMS = 10

/**
 * Only links are stored; times are worked out again on load. That also corrects
 * entries saved by earlier versions, which could hold a wrong time.
 */
function load(): LinkTimestamp[] {
  let stored: unknown
  try {
    stored = JSON.parse(readStorage(KEY) ?? '[]')
  } catch {
    return []
  }
  if (!Array.isArray(stored)) return []

  const items = new Map<string, LinkTimestamp>()
  for (const entry of stored) {
    if (typeof entry?.url !== 'string') continue
    const result = readLink(entry.url)
    if (result.ok && !items.has(result.value.id)) items.set(result.value.id, result.value)
  }
  return [...items.values()].slice(0, MAX_ITEMS)
}

export function useRecentChecks() {
  const [items, setItems] = useState(load)

  const save = (next: LinkTimestamp[]) => {
    setItems(next)
    writeStorage(KEY, next.length ? JSON.stringify(next.map(({ url }) => ({ url }))) : null)
  }

  return {
    items,
    add: (item: LinkTimestamp) =>
      save([item, ...items.filter(({ id }) => id !== item.id)].slice(0, MAX_ITEMS)),
    remove: (id: string) => save(items.filter((item) => item.id !== id)),
    clear: () => save([]),
  }
}
