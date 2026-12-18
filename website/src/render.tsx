import { renderToString } from 'react-dom/server'

import App from './App'
import { policies } from './policies'
import { site } from './config/site'

export const base = site.url
export const routes = [
  { path: '/', title: 'GeoDock | Free Online GIS Tools & GeoJSON Converter', description: site.description },
  ...policies.map(page => ({
    path: '/' + page.slug + '/',
    title: page.title + ' | GeoDock',
    description: page.summary,
  })),
]
export function render(pathname: string) {
  return renderToString(<App pathname={pathname} />)
}
