import { build } from 'vite'
import { parseArgs } from 'node:util'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const {
  values: { outDir, emptyOutDir },
} = parseArgs({
  options: {
    outDir: { type: 'string', default: 'dist' },
    emptyOutDir: { type: 'boolean' },
  },
})
await build({ build: { outDir, emptyOutDir } })
await build({ build: { ssr: 'src/render.tsx', outDir: 'node_modules/.geodock-render', copyPublicDir: false } })
const { base, routes, render } = await import('./node_modules/.geodock-render/render.js')
const template = await readFile(join(outDir, 'index.html'), 'utf8')
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const { path, title, description } of routes) {
  const url = base + path
  const head = `
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta name="twitter:title" content="${escape(title)}">
    <meta name="twitter:description" content="${escape(description)}">`
  const html = template
    .replace(/<title>.*?<\/title>/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`)
  await mkdir(join(outDir, path), { recursive: true })
  await writeFile(join(outDir, path, 'index.html'), html)
}
const paths = [...routes.map(route => route.path), '/app/']
await writeFile(
  join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => '  <url><loc>' + base + path + '</loc></url>').join('\n')}
</urlset>
`,
)
