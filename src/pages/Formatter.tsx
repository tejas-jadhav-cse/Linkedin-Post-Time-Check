import { useEffect, useMemo, useState } from 'react'
import { Band } from '../components/Band'
import { CopyButton } from '../components/CopyButton'
import { OptionGroup } from '../components/OptionGroup'
import { usePageTitle } from '../hooks/usePageTitle'
import {
  DEFAULT_OPTIONS, formatPost, parseHashtags, PLATFORMS, type OutputFormat, type Platform,
} from '../lib/postFormatter'
import { readStorage, writeStorage } from '../lib/storage'

const DRAFT_KEY = 'formatter-draft'

const PLATFORM_OPTIONS = (Object.keys(PLATFORMS) as Platform[]).map((value) => ({
  value,
  label: PLATFORMS[value].label,
}))

const OUTPUT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'plain', label: 'Plain text' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'html', label: 'HTML' },
]

export default function Formatter() {
  usePageTitle('Post formatter')
  const [draft, setDraft] = useState(() => readStorage(DRAFT_KEY) ?? '')
  const [platform, setPlatform] = useState(DEFAULT_OPTIONS.platform)
  const [output, setOutput] = useState(DEFAULT_OPTIONS.output)
  const [splitSentences, setSplitSentences] = useState(DEFAULT_OPTIONS.splitSentences)
  const [hashtags, setHashtags] = useState('')
  const [signature, setSignature] = useState('')

  useEffect(() => writeStorage(DRAFT_KEY, draft || null), [draft])

  const post = useMemo(
    () => formatPost(draft, { platform, output, splitSentences, hashtags: parseHashtags(hashtags), signature }),
    [draft, platform, output, splitSentences, hashtags, signature],
  )
  const { label } = PLATFORMS[platform]

  return (
    <>
      <Band title="Tidy up a post" intro="Clean spacing, add hashtags and check the length before you publish." />
      <div className="grid gap-10 px-5 py-8 sm:px-8 sm:py-10 md:grid-cols-2">
        <div className="grid content-start gap-6">
          <div>
            <label htmlFor="draft" className="mb-2 block font-semibold">Your post</label>
            <textarea
              id="draft"
              rows={10}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write or paste your post"
              className="input block resize-y"
            />
            <p className="mt-2 text-sm text-muted">Your draft is saved in this browser.</p>
          </div>

          <OptionGroup legend="Posting to" name="platform" value={platform} options={PLATFORM_OPTIONS} onChange={setPlatform} />
          <OptionGroup legend="Copy as" name="output" value={output} options={OUTPUT_OPTIONS} onChange={setOutput} />

          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
            <input
              type="checkbox"
              checked={splitSentences}
              onChange={(event) => setSplitSentences(event.target.checked)}
              className="size-5 accent-tomato"
            />
            Start a new paragraph after each sentence
          </label>

          <div>
            <label htmlFor="hashtags" className="mb-2 block font-semibold">Hashtags to add</label>
            <input
              id="hashtags"
              type="text"
              value={hashtags}
              onChange={(event) => setHashtags(event.target.value)}
              placeholder="career, design"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="signature" className="mb-2 block font-semibold">Sign-off</label>
            <input
              id="signature"
              type="text"
              value={signature}
              onChange={(event) => setSignature(event.target.value)}
              placeholder="Follow me for more on design"
              className="input"
            />
          </div>
        </div>

        <section aria-labelledby="preview-title" className="min-w-0 md:sticky md:top-6 md:self-start">
          <h2 id="preview-title" className="mb-2 font-semibold">Result</h2>
          <div
            tabIndex={0}
            role="group"
            aria-labelledby="preview-title"
            className="max-h-[32rem] min-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border-2 border-line p-4"
          >
            {post.text || <span className="text-muted">Your tidied post will appear here.</span>}
          </div>
          <p className={`my-4 ${post.over ? 'font-semibold text-danger' : 'text-muted'}`}>
            {post.characters.toLocaleString()} of {post.limit.toLocaleString()} characters
            {post.over
              ? `. Cut ${post.over.toLocaleString()} to fit ${label}.`
              : ` · ${post.words.toLocaleString()} ${post.words === 1 ? 'word' : 'words'}`}
          </p>
          <CopyButton text={post.text} label="Copy post" variant="primary" disabled={!post.text} />
        </section>
      </div>
    </>
  )
}
