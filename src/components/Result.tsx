import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import { useSavedZone } from '../hooks/useSavedZone'
import type { LinkKind, LinkTimestamp } from '../lib/linkedin'
import {
  formatDate, formatOffset, formatShortDate, formatTime, formatZoneName,
  getLocalZone, getRelative, listZones, zoneLabel,
} from '../lib/time'
import { AgeSeal } from './AgeSeal'
import { CopyButton } from './CopyButton'

const KIND: Record<LinkKind, string> = { post: 'Post', comment: 'Comment', reply: 'Reply' }

interface RowProps {
  label: ReactNode
  value: string
  detail?: string
  copyLabel: string
}

function Row({ label, value, detail, copyLabel }: RowProps) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-t-2 border-line py-2.5 sm:grid-cols-[15rem_1fr_auto]">
      <dt className="font-medium text-muted max-sm:col-span-2">{label}</dt>
      <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2 font-medium">
        <span className="min-w-0 break-words">{value}</span>
        {detail && <span className="text-sm font-normal text-muted">{detail}</span>}
      </dd>
      <dd><CopyButton text={detail ? `${value} (${detail})` : value} label={copyLabel} /></dd>
    </div>
  )
}

export function Result({ value }: { value: LinkTimestamp }) {
  const { kind, publishedAt, postPublishedAt, url } = value
  const section = useRef<HTMLElement>(null)
  const relative = getRelative(publishedAt, useNow())
  const localZone = getLocalZone()
  const [otherZone, setOtherZone] = useSavedZone(localZone)

  useEffect(() => {
    section.current?.scrollIntoView({ block: 'nearest' })
  }, [value])

  const inZone = (time: number, zone: string) => `${formatShortDate(time, zone)}, ${formatTime(time, zone)}`
  const localDate = formatDate(publishedAt, localZone)
  const localTime = formatTime(publishedAt, localZone)
  const localName = `${formatZoneName(publishedAt, localZone)} (${formatOffset(publishedAt, localZone)})`
  const verb = kind === 'post' ? 'published' : 'written'
  const summary = [
    `LinkedIn ${kind} ${verb} ${localDate}, ${localTime}, ${localName}`,
    `UTC: ${new Date(publishedAt).toISOString()}`,
    url,
  ].join('\n')

  return (
    <section ref={section} aria-labelledby="result-title" className="scroll-m-6">
      <p role="status" className="sr-only">
        {KIND[kind]} {verb} {localDate}, {localTime}, {relative.text}
      </p>

      {/* On phones the date gets the full width and the seal sits beside the time. */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4">
        <div className="max-sm:col-span-2">
          <h2 id="result-title" className="font-semibold text-muted">
            {KIND[kind]} {verb}, in your time
          </h2>
          <p className="mt-2 text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">{localDate}</p>
        </div>
        <div className="sm:col-start-1">
          <p className="text-2xl font-bold tracking-tight sm:mt-1 md:text-3xl">{localTime}</p>
          <p className="mt-2 text-muted">{localName}</p>
        </div>
        <div className="sm:col-start-2 sm:row-span-2 sm:row-start-1">
          <AgeSeal relative={relative} />
        </div>
        <p className="col-span-2 mt-1 text-muted">Calculated from the {kind} ID, exact to the second</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <CopyButton text={summary} label="Copy result" variant="primary" />
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mb-[5px]">
          Open {kind}
          <ArrowUpRight size={18} aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <dl className="mt-8 border-b-2 border-line">
        {postPublishedAt !== null && (
          <Row
            label="Original post"
            value={inZone(postPublishedAt, localZone)}
            detail="your time"
            copyLabel="Copy original post time"
          />
        )}
        {localZone !== 'UTC' && (
          <Row label="UTC, as LinkedIn stores it" value={inZone(publishedAt, 'UTC')} copyLabel="Copy UTC time" />
        )}
        <Row
          label={
            <select
              aria-label="Compare with another timezone"
              value={otherZone}
              onChange={(event) => setOtherZone(event.target.value)}
              className="-ml-1 h-11 w-full max-w-60 cursor-pointer rounded bg-transparent font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-tomato"
            >
              {listZones().map((zone) => (
                <option key={zone} value={zone} className="bg-field text-ink">{zoneLabel(zone)}</option>
              ))}
            </select>
          }
          value={inZone(publishedAt, otherZone)}
          detail={formatOffset(publishedAt, otherZone)}
          copyLabel={`Copy time in ${zoneLabel(otherZone)}`}
        />
      </dl>

      <Disclosure title="How sure is this?">
        <p>
          LinkedIn builds the creation time into every ID, and this reads it back. LinkedIn doesn’t officially
          document or confirm it. A scheduled post may show when its ID was made rather than when it went live.
        </p>
        <p className="mt-2">
          The link doesn’t say which timezone the author was in. And because the {kind} itself is never opened, this
          also works for private or deleted ones, but can’t tell you if it still exists.
        </p>
      </Disclosure>
      <Disclosure title="Formats for spreadsheets and code">
        <dl className="-mt-2">
          <Row label="ISO 8601" value={new Date(publishedAt).toISOString()} copyLabel="Copy ISO 8601 time" />
          <Row label="Unix, in seconds" value={String(Math.floor(publishedAt / 1000))} copyLabel="Copy Unix time" />
        </dl>
      </Disclosure>
    </section>
  )
}

function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="border-b-2 border-line">
      <summary className="cursor-pointer rounded py-3 font-medium marker:text-muted">{title}</summary>
      <div className="max-w-prose pb-4 text-muted [&_dd]:text-ink [&_dl]:max-w-none">{children}</div>
    </details>
  )
}
