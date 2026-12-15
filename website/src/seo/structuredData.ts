import { site } from '../config/site'

export const softwareApplicationLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: site.name,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web Browser',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  description: site.description,
  url: site.url,
  featureList: [
    'Interactive map drawing',
    'GeoJSON plotting',
    'File conversion',
    'Distance measurement',
    'Rectangle and polygon tools',
    'Bounding box coordinate export',
    'Geocoding search',
    'Keyboard shortcuts',
    'Dark and light themes',
  ],
}

export const faqLd = (items: { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
})

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: site.url,
  logo: `${site.url}/geodock-logo-512.png`,
}
