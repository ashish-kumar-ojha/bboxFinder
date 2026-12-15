export const site = {
  name: 'GeoDock',
  tagline: 'Your map. Your box. Your coordinates.',
  description:
    'Draw boundaries, convert geospatial files, plot GeoJSON, measure distances and export bounding boxes in nine formats.',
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
