# Testing

Run `npm test`, `npm run lint` and `npm run build` before shipping.

| File | Covers |
| --- | --- |
| `tests/linkedin.test.ts` | Every supported link format, comments and replies, look-alike domains, and each error |
| `tests/time.test.ts` | Daylight-saving changes, offsets, date changes between zones, relative time |
| `tests/postFormatter.test.ts` | Spacing, hashtags, platform limits, HTML escaping |
| `tests/app.test.tsx` | Pasting, typing, copying, recent checks, saved history, page addresses |

## By hand

1. Paste a post link, then a comment link. The comment should show its own time, with the original post's below it.
2. Compare one of your own recent posts with the time you remember publishing it.
3. Check both themes, a phone-width window, and moving through the page with only the keyboard.
