import { Github } from 'lucide-react'

import { navLinks, site } from '../config/site'

import Logo from './Logo'

const Footer = () => (
  <footer className="border-t border-line bg-bg-subtle py-12">
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 md:flex-row md:items-start md:justify-between md:px-8">
      <div>
        <Logo size="sm" />
        <p className="mt-3 max-w-xs text-sm text-fg-muted">{site.tagline}</p>
      </div>

      <nav className="flex flex-wrap gap-x-8 gap-y-4" aria-label="Footer">
        {navLinks.map(l => (
          <a key={l.href} href={l.href} className="text-sm font-medium text-fg-muted hover:text-accent">
            {l.label}
          </a>
        ))}
        <a href={site.appUrl} className="text-sm font-medium text-fg-muted hover:text-accent">
          App
        </a>
      </nav>

      <a
        href="https://github.com"
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-fg-muted transition hover:border-line-strong hover:text-fg"
        rel="noopener noreferrer"
        target="_blank"
      >
        <Github size={18} strokeWidth={2} aria-hidden />
        Source
      </a>
    </div>
    <p className="mx-auto mt-10 max-w-6xl px-5 text-center text-xs text-fg-subtle md:px-8">
      © {new Date().getFullYear()} {site.name}. Map data © OpenStreetMap contributors.
    </p>
  </footer>
)

export default Footer
