import { useEffect } from 'react'

import { site } from '../config/site'

type SeoProps = {
  title?: string
  description?: string
  path?: string
  jsonLd?: object | object[]
}

const upsertMeta = (selector: string, create: () => HTMLMetaElement, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const upsertLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

const upsertJsonLd = (data: object | object[]) => {
  const id = 'geoenvelope-jsonld'
  let el = document.getElementById(id) as HTMLScriptElement | null
  if (!el) {
    el = document.createElement('script')
    el.id = id
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

const Seo = ({ title, description = site.description, path = '', jsonLd }: SeoProps) => {
  const fullTitle = title ? `${title} · ${site.name}` : `${site.name} — ${site.tagline}`
  const url = `${site.url}${path}`

  useEffect(() => {
    document.title = fullTitle

    upsertMeta(
      'meta[name="description"]',
      () => {
        const m = document.createElement('meta')
        m.name = 'description'
        return m
      },
      description,
    )

    upsertLink('canonical', url)

    upsertMeta(
      'meta[property="og:title"]',
      () => {
        const m = document.createElement('meta')
        m.setAttribute('property', 'og:title')
        return m
      },
      fullTitle,
    )

    upsertMeta(
      'meta[property="og:description"]',
      () => {
        const m = document.createElement('meta')
        m.setAttribute('property', 'og:description')
        return m
      },
      description,
    )

    upsertMeta(
      'meta[property="og:url"]',
      () => {
        const m = document.createElement('meta')
        m.setAttribute('property', 'og:url')
        return m
      },
      url,
    )

    upsertMeta(
      'meta[name="twitter:title"]',
      () => {
        const m = document.createElement('meta')
        m.name = 'twitter:title'
        return m
      },
      fullTitle,
    )

    upsertMeta(
      'meta[name="twitter:description"]',
      () => {
        const m = document.createElement('meta')
        m.name = 'twitter:description'
        return m
      },
      description,
    )

    if (jsonLd) upsertJsonLd(jsonLd)
  }, [fullTitle, description, url, jsonLd ? JSON.stringify(jsonLd) : ''])

  return null
}

export default Seo
