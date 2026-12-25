import { useState } from 'react'
import { Band } from '../components/Band'
import { CheckForm } from '../components/CheckForm'
import { HowTo } from '../components/HowTo'
import { RecentChecks } from '../components/RecentChecks'
import { Result } from '../components/Result'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRecentChecks } from '../hooks/useRecentChecks'
import { LINK_ERRORS, readLink, type LinkTimestamp } from '../lib/linkedin'

/** A real public post, read exactly like any other link. */
const EXAMPLE =
  'https://www.linkedin.com/posts/nobelprize_the-2024-nobel-prize-announcement-dates-have-activity-7163845656166547457-ptFi'

export function Home() {
  usePageTitle()
  const [link, setLink] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<LinkTimestamp | null>(null)
  const recent = useRecentChecks()

  const change = (value: string) => {
    setLink(value)
    setError(null)
    // A result must never sit under a link it doesn't belong to.
    setResult(null)
  }

  const check = (value: string, remember = true) => {
    change(value)
    const reading = readLink(value)
    if (!reading.ok) {
      setError(LINK_ERRORS[reading.code])
      return
    }
    setResult(reading.value)
    if (remember) recent.add(reading.value)
  }

  return (
    <>
      <Band title="When was it posted?" intro="Paste a LinkedIn post or comment link to see the exact date and time.">
        <CheckForm
          value={link}
          error={error}
          onChange={change}
          onCheck={check}
          onExample={() => check(EXAMPLE, false)}
        />
      </Band>
      <div className="grid gap-12 px-5 py-8 sm:px-8 sm:py-10">
        {result ? <Result value={result} /> : <HowTo />}
        <RecentChecks
          items={recent.items}
          onOpen={(item) => check(item.url)}
          onRemove={recent.remove}
          onClear={recent.clear}
        />
      </div>
    </>
  )
}
