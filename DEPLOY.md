# Deploying

The app is a static site: run `npm run build` and serve `dist/`. There are no environment variables.

## GitHub Pages

The live site is https://tejas-jadhav-cse.github.io/Linkedin-Post-Time-Check/

Every push to `main` runs `.github/workflows/pages.yml`, which tests, builds and publishes it. In the repository's
**Settings → Pages**, the source must be **GitHub Actions**.

## Other hosts

- **Vercel:** import the repository. `vercel.json` already sends every address to the app.
- **Netlify:** build command `npm run build`, publish directory `dist`. `public/_redirects` does the same job.
- **Other hosts:** serve `index.html` for unknown paths, or opening `/formatter` directly returns a 404.

Serve it over HTTPS, because browsers block the copy buttons otherwise.
