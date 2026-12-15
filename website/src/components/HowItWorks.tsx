import { motion } from 'framer-motion'
import { Compass, Copy, MousePointer2, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { site } from '../config/site'

import IconTile from './IconTile'
import SectionHeading from './SectionHeading'

const steps: { step: string; title: string; body: string; icon: LucideIcon }[] = [
  {
    step: '01',
    icon: MousePointer2,
    title: 'Open the map',
    body: 'Launch GeoDock in your browser—no install, no API keys for the core drawing workflow.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Search or pan',
    body: 'Find your AOI with geocoding or navigate manually until the viewport frames your area.',
  },
  {
    step: '03',
    icon: Compass,
    title: 'Draw your region',
    body: 'Use rectangle or polygon mode. Select a shape to copy its rectangular envelope.',
  },
  {
    step: '04',
    icon: Copy,
    title: 'Copy & ship',
    body: 'Copy bounding box values in the format you need and drop them into scripts, tickets, or databases.',
  },
]

const HowItWorks = () => (
  <section id="workflow" className="section-band py-24 md:py-32">
    <div className="relative mx-auto max-w-6xl px-5 md:px-8">
      <SectionHeading
        eyebrow="Four steps"
        title="From viewport to coordinates."
        description="A clear path from map to exported bbox—no clutter, no guesswork."
        align="center"
      />

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div
            key={s.step}
            className="card relative p-6"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.45 }}
          >
            <div className="flex items-start justify-between gap-3">
              <IconTile icon={s.icon} size="md" />
              <span className="font-display text-2xl font-bold text-accent/35">{s.step}</span>
            </div>
            <h3 className="font-display mt-5 text-lg font-semibold text-fg">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{s.body}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="mt-14 text-center"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <a href={site.appUrl} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
          Start with step one — open the app →
        </a>
      </motion.div>
    </div>
  </section>
)

export default HowItWorks
