import { X } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import type { LinkTimestamp } from '../lib/linkedin'
import { formatShortDate, formatTime, getLocalZone, getRelative } from '../lib/time'

interface RecentChecksProps {
  items: LinkTimestamp[]
  onOpen: (item: LinkTimestamp) => void
  onRemove: (id: string) => void
  onClear: () => void
}

function describe({ kind, author, id }: LinkTimestamp): string {
  const name = kind[0].toUpperCase() + kind.slice(1)
  return author ? `${name} ${kind === 'post' ? 'by' : 'on a post by'} ${author}` : `${name} …${id.slice(-6)}`
}

export function RecentChecks({ items, onOpen, onRemove, onClear }: RecentChecksProps) {
  const now = useNow()
  const zone = getLocalZone()
  if (items.length === 0) return null

  return (
    <section aria-labelledby="recent-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-title" className="text-xl font-bold tracking-tight">Recent checks</h2>
        <button type="button" className="link min-h-11 px-1 text-muted hover:text-ink" onClick={onClear}>
          Clear all
        </button>
      </div>
      <ul className="mt-2 border-b-2 border-line">
        {items.map((item) => {
          const name = describe(item)
          return (
            <li key={item.id} className="flex items-center gap-2 border-t-2 border-line">
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="group grid min-w-0 flex-1 rounded py-3 text-left sm:grid-cols-[1fr_auto] sm:gap-4"
              >
                <span className="truncate font-medium decoration-tomato decoration-2 underline-offset-4 group-hover:underline">
                  {name}
                </span>
                <span className="text-muted">
                  {formatShortDate(item.publishedAt, zone)}, {formatTime(item.publishedAt, zone)}
                  <span className="max-sm:hidden"> · {getRelative(item.publishedAt, now).text}</span>
                </span>
              </button>
              <button
                type="button"
                className="btn-icon"
                aria-label={`Remove ${name}`}
                onClick={() => onRemove(item.id)}
              >
                <X size={18} aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
