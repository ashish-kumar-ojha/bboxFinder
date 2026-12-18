import { site } from '../config/site'
import type { Policy } from '../policies'

export function structuredData(page: Policy | undefined, faq: { question: string; answer: string }[]) {
  const root = site.url + '/'
  const publisher = { '@id': root + '#organization' }
  const website = { '@id': root + '#website' }
  const url = page ? root + page.slug + '/' : root
  const application = { '@id': root + 'app/#software' }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { ...publisher, '@type': 'Organization', name: site.name, url: root, logo: root + 'geodock-logo-512.png' },
      { ...website, '@type': 'WebSite', name: site.name, url: root, publisher, inLanguage: 'en' },
      {
        '@type': page?.slug === 'contact' ? 'ContactPage' : 'WebPage',
        '@id': url + '#page',
        url,
        isPartOf: website,
        name: page?.title ?? site.name,
        description: page?.summary ?? site.description,
        inLanguage: 'en',
        mainEntity: page ? undefined : application,
      },
      ...(page
        ? [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: site.name, item: root },
                { '@type': 'ListItem', position: 2, name: page.title, item: url },
              ],
            },
          ]
        : [
            {
              ...application,
              '@type': 'WebApplication',
              name: site.name,
              url: root + 'app/',
              description: site.description,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'Web browser',
              publisher,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
              featureList: [
                'GIS file conversion',
                'Map layers',
                'Distance and area measurement',
                'Bounding box export',
                'Polygon drawing',
              ],
            },
            {
              '@type': 'FAQPage',
              '@id': root + '#faq',
              isPartOf: website,
              mainEntity: faq.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
          ]),
    ],
  }
}
