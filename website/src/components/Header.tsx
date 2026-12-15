import { motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { navLinks, site } from '../config/site'

import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const Header = () => {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-line bg-bg/85 shadow-sm backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <motion.div
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:h-[4.5rem] md:px-8"
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <a href="#" className="shrink-0 transition-opacity hover:opacity-90" aria-label={`${site.name} home`}>
          <Logo size="sm" />
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-fg-muted transition hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <a href={site.appUrl} className="btn-primary py-2.5 pl-5 pr-4">
            Launch app
            <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden />
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-fg-muted"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </motion.div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-bg/95 px-5 pb-6 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1 pt-4" aria-label="Mobile">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-3 font-medium text-fg-muted hover:bg-accent-soft hover:text-fg"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a href={site.appUrl} className="btn-primary mt-3 w-full justify-center" onClick={() => setOpen(false)}>
              Launch app
              <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden />
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Header
