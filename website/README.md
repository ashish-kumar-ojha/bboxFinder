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

## SEO

- Semantic HTML + skip link
- Meta tags in `index.html` and runtime head updates via `Seo.tsx`
- JSON-LD: `SoftwareApplication`, `Organization`, `FAQPage`
- `public/robots.txt` and `public/sitemap.xml`

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Motion | Framer Motion |
| Hero | Alpine terrain illustration with animated SVG bounds and pin |
Production builds link to /app/. Set VITE_APP_URL in your build environment to override this path.

## Combined GitHub Pages build

Install dependencies in the repository root and website directory. From the root, run `npm run build:pages`. Publish the contents of `dist/geodock` including CNAME and .nojekyll. The homepage lives at https://geodock.in/ and the map at https://geodock.in/app/.
