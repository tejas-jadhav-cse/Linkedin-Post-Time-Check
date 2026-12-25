# Deploying

The app is a static site: run `npm run build` and serve `dist/`. There are no environment variables.

- **Vercel:** import the repository. `vercel.json` already sends every address to the app.
- **Netlify:** build command `npm run build`, publish directory `dist`. `public/_redirects` does the same job.
- **Other hosts:** serve `index.html` for unknown paths, or opening `/formatter` directly returns a 404.
- **GitHub Pages:** copy `dist/index.html` to `dist/404.html`. If the site lives under a sub-path, also set `base` in
  `vite.config.ts` and `basename` on `BrowserRouter`.

Serve it over HTTPS, because browsers block the copy buttons otherwise.
