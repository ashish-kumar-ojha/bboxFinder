import { motion } from 'framer-motion'
import { Globe, Laptop, Smartphone, Tablet } from 'lucide-react'

import { site } from '../config/site'

import IconTile from './IconTile'
import SectionHeading from './SectionHeading'

const platforms = [
  {
    icon: Laptop,
    label: 'Desktop',
    title: 'Chrome, Firefox, Safari, Edge',
    body: 'Full drawing toolkit, keyboard shortcuts, and multi-shape management on large screens.',
    cta: 'Launch in browser',
    featured: true,
  },
  {
    icon: Tablet,
    label: 'Tablet',
    title: 'iPad & Android tablets',
    body: 'Pan and draw with touch. Great for field checks and quick AOI sketches on the go.',
    cta: 'Open web app',
    featured: false,
  },
  {
    icon: Smartphone,
    label: 'Mobile',
    title: 'Phones',
    body: 'Reference coordinates and light edits. For heavy drawing, desktop is still your best friend.',
    cta: 'Try on mobile',
    featured: false,
  },
] as const

const Platforms = () => (
  <section id="platforms" className="border-t border-line py-24 md:py-32">
    <div className="mx-auto max-w-6xl px-5 md:px-8">
      <SectionHeading
        eyebrow="Where it runs"
        title="Find your next map session."
        description="One web app—every screen with a modern browser. Pick where you want to draw today."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {platforms.map((p, i) => (
          <motion.article
            key={p.label}
            className={`flex flex-col p-7 ${p.featured ? 'card-raised' : 'card'}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
          >
            <div className="flex items-center gap-3">
              <IconTile icon={p.icon} size="md" className="!size-11 rounded-xl" />
              <span className="text-xs font-bold tracking-wider text-fg-subtle uppercase">{p.label}</span>
            </div>
            <h3 className="font-display mt-5 text-xl font-semibold text-fg">{p.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-fg-muted">{p.body}</p>
            <a href={site.appUrl} className="mt-6 inline-flex text-sm font-semibold text-accent hover:underline">
              {p.cta} →
            </a>
          </motion.article>
        ))}
      </div>

      <motion.div
        className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm text-fg-subtle"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <span className="card inline-flex items-center gap-2 rounded-full px-4 py-2">
          <Globe size={16} strokeWidth={2} className="text-accent" aria-hidden />
          Browser based · Self-hostable · Open stack
        </span>
      </motion.div>
    </div>
  </section>
)

export default Platforms
