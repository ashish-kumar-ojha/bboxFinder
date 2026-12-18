export const site = {
  name: 'GeoDock',
  tagline: 'Your map. Your box. Your coordinates.',
  description:
    'Convert GeoJSON, KML, GPX, CSV and WKT online. Draw and measure areas, inspect map layers and export bounding boxes with GeoDock’s free browser GIS tools.',
  url: 'https://geodock.in',
  appUrl: import.meta.env.VITE_APP_URL ?? '/app/',
  email: 'hello@geodock.in',
} as const

export const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#workflow', label: 'How it works' },
  { href: '#platforms', label: 'Where it runs' },
  { href: '#faq', label: 'FAQ' },
] as const
