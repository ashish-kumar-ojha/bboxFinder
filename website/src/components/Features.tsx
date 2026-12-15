import { motion } from 'framer-motion'
import { Copy, Hexagon, Keyboard, MapPin, Palette, Search, Square } from 'lucide-react'

import IconTile from './IconTile'
import SectionHeading from './SectionHeading'

const features = [
  {
    icon: Square,
    title: 'Rectangle & polygon tools',
    body: 'Click two corners for a bbox or sketch complex regions with vertices. Switch tools without losing your work.',
  },
  {
    icon: Copy,
    title: 'One-click coordinate export',
    body: 'Copy min/max lon/lat arrays ready for PostGIS, Elasticsearch geo filters, Mapbox, and your own APIs.',
  },
  {
    icon: Search,
    title: 'Place search',
    body: 'Jump to cities, landmarks, or addresses with geocoding search—then draw precisely on top.',
  },
  {
    icon: Keyboard,
    title: 'Keyboard-first workflow',
    body: 'Shortcuts for tools, delete, and navigation so power users stay in flow.',
  },
  {
    icon: MapPin,
    title: 'Live map context',
    body: 'Pan, zoom, and inspect hover coordinates while you refine the exact footprint you need.',
  },
  {
    icon: Palette,
    title: 'Dark & light themes',
    body: 'Match your environment with themes tuned for long map sessions and presentations alike.',
  },
] as const

const Features = () => (
  <section id="features" className="border-t border-line py-24 md:py-32">
    <div className="mx-auto max-w-6xl px-5 md:px-8">
      <SectionHeading
        eyebrow="Built for precision"
        title="Your setup. A little less manual."
        description="The places you care about on a fast map canvas—GeoDock gives you clean geometry and coordinates without leaving the browser."
      />

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.article
            key={f.title}
            className="card group p-6 transition hover:border-line-strong hover:shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: i * 0.05 }}
          >
            <IconTile icon={f.icon} />
            <h3 className="font-display mt-5 text-lg font-semibold text-fg">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{f.body}</p>
          </motion.article>
        ))}
      </div>

      <motion.div
        className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-fg-subtle"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
          <Square size={16} strokeWidth={2} className="text-accent" aria-hidden />
          Rectangle
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5">
          <Hexagon size={16} strokeWidth={2} className="text-accent" aria-hidden />
          Polygon
        </span>
        <span>MapLibre · Terra Draw</span>
      </motion.div>
    </div>
  </section>
)

export default Features
