# GeoDock marketing site

Modern landing page for [GeoDock](https://geodock.in) — React, Vite, Tailwind CSS v4, Framer Motion.

**Typography:** [Inter](https://fonts.google.com/specimen/Inter) (UI/body) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (headings) — common SaaS pairing for readability and a polished marketing look.

## Develop

```bash
cd website
npm install
cp .env.example .env
npm run dev
```

Site runs at **http://localhost:5174** by default. Set `VITE_APP_URL` to point “Launch app” links at your main app.

## Build

```bash
npm run build
npm run preview
```

## Production deployment

Install dependencies in the repository root and in `website/` with `npm ci`. Run `npm run build:pages` from the repository root. Publish the **contents of dist/geodock/** including CNAME and .nojekyll. The standalone website build excludes the map at /app/.

The build pre-renders the homepage and policy pages with React, generates the sitemap, and checks production links, search metadata, structured data and social image dimensions. Run `node tests/check-seo.mjs` to repeat these checks. Update the social preview PNG if the branding changes.

Configure the host to redirect HTTP and www to https://geodock.in/ while preserving paths. Serve directory index files and return HTTP 404 with 404.html for unknown paths. Avoid rewriting every request to the homepage. After launch verify the domain in Search Console and submit https://geodock.in/sitemap.xml.
