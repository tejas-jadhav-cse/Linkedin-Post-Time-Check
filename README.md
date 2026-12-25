# LinkedIn Post Time Checker

Paste a LinkedIn post or comment link and see exactly when it was published, in your own timezone.

Everything runs in the browser. No sign-in, no API key, and nothing is requested from LinkedIn.

## How it works

LinkedIn post and comment IDs are 64-bit numbers whose leading bits are a Unix time in milliseconds. The app finds
the ID in the link and shifts off the lowest 22 bits (`src/lib/linkedin.ts`). The method was first described by
[Ollie Boyd](https://github.com/Ollie-Boyd/Linkedin-post-timestamp-extractor).

**What that means for accuracy**

- The time is when LinkedIn created the ID. LinkedIn doesn't officially document this, and a scheduled post may show
  an earlier time than when it went live.
- Private and deleted posts work too, but the app can't tell whether a post still exists.
- The author's timezone isn't in the link, so it can't be shown.

**Links that work:** `/posts/…`, `/feed/update/…` (activity, ugcPost and share), embeds, comment and reply links, and
bare IDs or URNs.

**Links that don't:** `lnkd.in` short links, articles, jobs, profiles and company pages. None of these contain a post
ID, and the app explains what to do instead.

There is also a post formatter at `/formatter` for tidying spacing, adding hashtags and checking length limits.

## Development

Needs Node.js 20 or later.

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run lint
npm run build    # output in dist/
```

| Path | What's there |
| --- | --- |
| `src/lib` | Link reading, timezones, formatting and storage. No React. |
| `src/hooks` | Theme, clipboard, recent checks, saved timezone |
| `src/components`, `src/pages` | Interface |
| `src/index.css`, `tailwind.config.js` | Design system: colours, type scale, radii, buttons, inputs |

Built with React, TypeScript, Vite and Tailwind CSS. See [TESTING.md](TESTING.md) and [DEPLOY.md](DEPLOY.md).
