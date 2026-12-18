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

## Browser feedback

The contact form posts to `/api/feedback` on the same domain. Deploy the Worker using `workers/feedback/wrangler.toml` while keeping the website on its existing host. The Cloudflare DNS record for geodock.in must be proxied for the route to run.

Set the Worker secret `FEEDBACK_DESTINATION` to the **verified inbox that receives mail forwarded from hello@geodock.in**. Use the final inbox address. The forwarding alias itself may be ineligible as a send binding recipient. The Worker sends from hello@geodock.in and uses the account’s Email Service binding. Deploy once to register the Worker, then set the secret and submit a test message from the live site.

```sh
npx wrangler deploy --config workers/feedback/wrangler.toml
npx wrangler secret put FEEDBACK_DESTINATION --config workers/feedback/wrangler.toml
```
