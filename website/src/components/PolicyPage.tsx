import { ArrowLeft, Mail, ArrowUpRight } from 'lucide-react'

import { site } from '../config/site'
import { policies, type Policy } from '../policies'

import ContactForm from './ContactForm'
import './policy.css'

export function PolicyLinks({ current }: { current?: Policy }) {
  return (
    <nav className="policy-links" aria-label="Policies and help">
      {policies.map(page => (
        <a key={page.slug} href={`/${page.slug}/`} aria-current={current === page ? 'page' : undefined}>
          {page.title}
        </a>
      ))}
    </nav>
  )
}

export function PolicyPage({ page }: { page: Policy }) {
  return (
    <div className="wrap policy">
      <aside>
        <a href="/">
          <ArrowLeft /> Home
        </a>
        <PolicyLinks current={page} />
      </aside>
      <div>
        <small>GeoDock / Information</small>
        <h1>{page.title}</h1>
        <p>{page.summary}</p>
        {page.slug !== 'contact' && <time dateTime="2026-12-16">Last updated 16 December 2026</time>}
        <a className="support" href={`mailto:${site.email}`}>
          <Mail />
          {site.email}
        </a>
        {page.slug === 'contact' && <ContactForm />}
        {page.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        {page.resources && (
          <section>
            <h2>Provider resources</h2>
            {page.resources.map(([name, url]) => (
              <a className="resource" href={url} key={url}>
                {name}
                <ArrowUpRight />
              </a>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
