import { useEffect, useRef, type ClipboardEvent, type FormEvent } from 'react'
import { CircleAlert, X } from 'lucide-react'

interface CheckFormProps {
  value: string
  error: string | null
  onChange: (value: string) => void
  onCheck: (value: string) => void
  onExample: () => void
}

export function CheckForm({ value, error, onChange, onCheck, onExample }: CheckFormProps) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (error) input.current?.focus()
  }, [error])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onCheck(value)
  }

  // Pasting over everything is the whole job, so don't ask for a second click.
  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    const { selectionStart, selectionEnd, value: current } = event.currentTarget
    const replacesAll = selectionStart === 0 && selectionEnd === current.length
    const pasted = event.clipboardData.getData('text').trim()
    if (!replacesAll || !pasted) return
    event.preventDefault()
    onCheck(pasted)
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 text-left">
      <label htmlFor="link" className="sr-only">LinkedIn post or comment link</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            ref={input}
            id="link"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Paste a LinkedIn link"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onPaste={paste}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'link-error' : undefined}
            className="h-14 w-full rounded-full border-[3px] border-coal bg-cream pl-6 pr-14 text-lg text-coal placeholder:text-coal/65"
          />
          {value && (
            <button
              type="button"
              aria-label="Clear link"
              className="absolute right-1.5 top-1.5 inline-flex size-11 items-center justify-center rounded-full text-coal/70 hover:text-coal"
              onClick={() => {
                onChange('')
                input.current?.focus()
              }}
            >
              <X size={20} aria-hidden />
            </button>
          )}
        </div>
        <button type="submit" className="btn btn-primary h-14 border-[3px] px-8 text-lg">
          Check time
        </button>
      </div>

      <div role="alert">
        {error && (
          <p id="link-error" className="mt-3 flex gap-2.5 rounded-lg bg-cream px-4 py-3 font-medium text-coal">
            <CircleAlert size={20} className="mt-0.5 shrink-0 text-[#B02A0E]" aria-hidden />
            {error}
          </p>
        )}
      </div>

      <p className="mt-4 text-center font-medium">
        <span className="band-text">
          No link handy?{' '}
          <button type="button" className="link min-h-6 hover:decoration-cream" onClick={onExample}>
            Try an example
          </button>
        </span>
      </p>
    </form>
  )
}
