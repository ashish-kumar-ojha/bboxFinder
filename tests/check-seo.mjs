import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { join } from 'node:path'

const root = 'dist/geodock'
const read = path => readFile(join(root, path), 'utf8')
const origin = 'https://geodock.in'
assert.equal((await read('CNAME')).trim(), 'geodock.in')
assert.ok((await read('robots.txt')).includes(origin + '/sitemap.xml'))
assert.match(await read('404.html'), /noindex/)
const urls = Array.from((await read('sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
const titles = new Set()
for (const url of urls) {
  const { pathname } = new URL(url)
  const html = await read(pathname + 'index.html')
  assert.equal(url, origin + pathname)
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), url)
  assert.ok(html.includes('property="og:url" content="' + url + '"'), url)
  assert.match(html, /name="description"\s+content="[^"]+"/)
  assert.match(html, /name="twitter:card" content="summary_large_image"/)
  assert.doesNotMatch(html, /noindex|localhost:|geoenvelope\.app/)
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, url)
  titles.add(html.match(/<title>(.+?)<\/title>/)[1])
  if (pathname !== '/app/') {
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert.ok(schema['@graph'].some(node => node.url === url))
    assert.match(html, /<main id="main"/)
  }
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const target = new URL(link, url).pathname
    await access(join(root, target, target.endsWith('/') ? 'index.html' : ''))
  }
}
assert.equal(titles.size, urls.length)
assert.ok(urls.includes(origin + '/') && urls.includes(origin + '/app/'))
const card = await readFile(join(root, 'geodock-preview.png'))
assert.equal(card.readUInt32BE(16), 1200)
assert.equal(card.readUInt32BE(20), 630)
console.log('SEO checks passed for ' + urls.length + ' production pages.')
