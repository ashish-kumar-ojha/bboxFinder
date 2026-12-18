import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { policies } from './src/policies'

// Emit real directories so direct links work on GitHub Pages without SPA redirects.
function policyPages(): Plugin {
  return {
    name: 'geodock-policy-pages',
    enforce: 'post',
    generateBundle(_, bundle) {
      const home = bundle['index.html']
      if (home?.type !== 'asset' || typeof home.source !== 'string') this.error('Missing homepage HTML')
      for (const page of policies) {
        const title = page.title.replaceAll('&', '&amp;') + ' | GeoDock'
        const source = home.source
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/((?:og:title|twitter:title)"\s+content=")[^"]*/g, '$1' + title)
          .replace(/((?:description|og:description|twitter:description)"\s+content=")[^"]*/g, '$1' + page.summary)
          .replaceAll('https://geodock.in/"', `https://geodock.in/${page.slug}/"`)
        this.emitFile({ type: 'asset', fileName: page.slug + '/index.html', source })
      }
    },
  }
}
export default defineConfig({
  plugins: [react(), tailwindcss(), policyPages()],
  build: { rollupOptions: { output: { manualChunks: { geography: ['d3-geo', './src/components/earth.json'] } } } },
  server: { port: 5174 },
})
