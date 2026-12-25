import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const POST = 'https://www.linkedin.com/posts/jane-doe_product-demo-activity-7206573431516921856-AbCd'
const HISTORY = 'linkedin-extractor-history'

beforeEach(() => {
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(cleanup)

function open(path = '/') {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  return userEvent.setup()
}
const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: /linkedin post/i })
const result = () => screen.queryByRole('region', { name: /in your time/i })

describe('checking a link', () => {
  it('shows the result as soon as a link is pasted, and remembers it', async () => {
    const user = open()
    await user.click(input())
    await user.paste(POST)
    expect(within(result()!).getByText('2024-06-12T08:29:57.733Z')).toBeTruthy()
    expect(within(result()!).getByText('1718180997')).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Post by jane-doe/ })).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(HISTORY)!)).toEqual([{ url: POST }])
  })

  it('works by typing and pressing Enter', async () => {
    const user = open()
    await user.type(input(), `${POST}{Enter}`)
    expect(result()).toBeTruthy()
  })

  it('explains a bad link next to the field, then clears once edited', async () => {
    const user = open()
    await user.type(input(), 'https://lnkd.in/abc{Enter}')
    expect(screen.getByRole('alert').textContent).toMatch(/lnkd\.in/)
    expect(input().getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(input())
    await user.type(input(), 'd')
    expect(screen.getByRole('alert').textContent).toBe('')
  })

  it('never leaves an old result under a new link', async () => {
    const user = open()
    await user.type(input(), `${POST}{Enter}`)
    await user.type(input(), 'x')
    expect(result()).toBeNull()
  })

  it('does not add the example to recent checks', async () => {
    const user = open()
    await user.click(screen.getByRole('button', { name: 'Try an example' }))
    expect(result()).toBeTruthy()
    expect(localStorage.getItem(HISTORY)).toBeNull()
  })

  it('copies a readable summary and says so', async () => {
    const user = open()
    await user.type(input(), `${POST}{Enter}`)
    await user.click(screen.getByRole('button', { name: 'Copy result' }))
    expect(await navigator.clipboard.readText()).toContain('UTC: 2024-06-12T08:29:57.733Z')
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy()
  })

  it('says when copying is blocked', async () => {
    const user = open()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    await user.type(input(), `${POST}{Enter}`)
    await user.click(screen.getByRole('button', { name: 'Copy result' }))
    expect(screen.getByRole('button', { name: 'Couldn’t copy' })).toBeTruthy()
  })

  it('compares with a chosen timezone and remembers it', async () => {
    const user = open()
    await user.type(input(), `${POST}{Enter}`)
    await user.selectOptions(screen.getByRole('combobox'), 'Asia/Tokyo')
    expect(within(result()!).getByText('UTC+09:00')).toBeTruthy()
    expect(localStorage.getItem('compare-zone')).toBe('Asia/Tokyo')
  })
})

describe('recent checks', () => {
  it('loads history saved by earlier versions, dropping what cannot be read', async () => {
    localStorage.setItem(HISTORY, JSON.stringify([
      { id: '1', url: POST, timestamp: 1, extractedAt: 1 },
      { id: '2', url: 'https://linkedin.com/demo', timestamp: 2, extractedAt: 2 },
      null,
    ]))
    const user = open()
    expect(screen.getAllByRole('button', { name: /^Remove/ })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /^Post by jane-doe/ }))
    expect(input().value).toBe(POST)
    await user.click(screen.getByRole('button', { name: /^Remove/ }))
    expect(localStorage.getItem(HISTORY)).toBeNull()
  })

  it.each(['not json', '{}', '42'])('ignores corrupt history: %s', (stored) => {
    localStorage.setItem(HISTORY, stored)
    open()
    expect(screen.queryByText('Recent checks')).toBeNull()
  })
})

describe('pages', () => {
  it('sends retired addresses to the checker and explains unknown ones', () => {
    open('/timezone')
    expect(input()).toBeTruthy()
    cleanup()
    open('/nope')
    expect(screen.getByRole('heading', { name: /doesn’t exist/ })).toBeTruthy()
  })

  it('formats a post and keeps the draft', async () => {
    const user = open('/formatter')
    await user.type(await screen.findByRole('textbox', { name: 'Your post' }), 'Hello   there')
    await user.type(screen.getByRole('textbox', { name: 'Hashtags to add' }), 'job search')
    expect(screen.getByRole('group', { name: 'Result' }).textContent).toBe('Hello there\n\n#jobsearch')
    await user.click(screen.getByRole('radio', { name: 'X' }))
    expect(screen.getByText(/of 280 characters/)).toBeTruthy()
    expect(localStorage.getItem('formatter-draft')).toBe('Hello   there')
  })
})
