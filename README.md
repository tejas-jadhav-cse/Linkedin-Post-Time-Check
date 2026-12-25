<div align="center">

<img src=".github/assets/banner.svg" alt="Post time checker. When was it posted? Paste a LinkedIn link, see the exact date and time." width="100%">

<br><br>

<a href="https://tejas-jadhav-cse.github.io/Linkedin-Post-Time-Check/"><img src=".github/assets/live.svg" alt="Try it live" height="56"></a>
&nbsp;
<a href="https://github.com/tejas-jadhav-cse/Linkedin-Post-Time-Check"><img src=".github/assets/star.svg" alt="Star this repo" height="56"></a>
&nbsp;
<a href="https://github.com/tejas-jadhav-cse/Linkedin-Post-Time-Check/issues"><img src=".github/assets/report.svg" alt="Report a problem" height="56"></a>

</div>

<br>

LinkedIn only tells you a post is "2w" or "1yr" old. Paste its link here and you get the exact date and time, in your own timezone. No sign-in, no API key, and your links never leave your browser.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/result-dark.png">
  <img src=".github/assets/result-light.png" alt="A result: Thursday, 15 February 2024 at 4:15:02 pm India Standard Time, 2 years ago, with the same moment in UTC and New York time." width="100%">
</picture>

## Three steps

| 1. Open the ••• menu | 2. Copy the link | 3. Paste it |
| :--- | :--- | :--- |
| It's at the top right of any post or comment. | Choose "Copy link to post" or "Copy link to comment". | The time appears straight away. |

## What you get

- **Your time first**, then UTC and any other timezone, with daylight saving handled.
- **Comments and replies too**, shown next to the time of the original post.
- **One-click copying**, including ISO 8601 and Unix time for spreadsheets and code.
- **Recent checks**, kept only in your browser.
- **A post formatter** that tidies spacing, adds hashtags and checks each platform's length limit.

## Which links work

| Link | Works? |
| :--- | :--- |
| Posts: `/posts/…` and `/feed/update/…` | Yes |
| Comments and replies | Yes |
| Embeds, bare post IDs and URNs | Yes |
| `lnkd.in` short links | Open it first, then paste the full address |
| Articles | Use the post that shared the article |
| Profiles, company pages and jobs | No, they have no post ID |

## How it works

Every LinkedIn post ID has its creation time built in. The app reads it straight from the link:

```text
7163845656166547457  >>  22  =  1707993902246  →  15 Feb 2024, 10:45:02 UTC
```

> [!NOTE]
> LinkedIn doesn't officially document this. A scheduled post may show when its ID was made rather than when it went live. Private and deleted posts work too, but the app can't tell you whether a post still exists.

## Run it yourself

You need Node.js 20 or later.

```bash
git clone https://github.com/tejas-jadhav-cse/Linkedin-Post-Time-Check.git
cd Linkedin-Post-Time-Check
npm install
npm run dev
```

Then open http://localhost:5173.

<details>
<summary><b>Commands and project layout</b></summary>

<br>

| Command | What it does |
| :--- | :--- |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the site into `dist/` |

| Path | What's there |
| :--- | :--- |
| `src/lib` | Link reading, timezones, formatting and storage |
| `src/hooks` | Theme, clipboard, recent checks and saved timezone |
| `src/components`, `src/pages` | Interface |
| `src/index.css`, `tailwind.config.js` | Colours, type, buttons and inputs |

Built with React, TypeScript, Vite and Tailwind CSS. More in [TESTING.md](TESTING.md) and [DEPLOY.md](DEPLOY.md).

</details>

## Credits

Designed and developed by **[Tejas Jadhav](https://github.com/tejas-jadhav-cse)**.<br>
ORCID: [https://orcid.org/0009-0007-3938-2009](https://orcid.org/0009-0007-3938-2009)

The method for reading a post's time from its ID was first described by [Ollie Boyd](https://github.com/Ollie-Boyd/Linkedin-post-timestamp-extractor).

## License

[MIT](LICENSE) © Tejas Jadhav. You can use, change and share this code as long as you keep the copyright notice.

<br>

<img src=".github/assets/footer.svg" alt="" width="100%">

<br>

<div align="center">

Not affiliated with LinkedIn.

</div>
