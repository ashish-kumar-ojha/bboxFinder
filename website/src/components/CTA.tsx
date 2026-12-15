import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

import { site } from '../config/site'

const CTA = () => (
  <section className="py-20 md:py-28">
    <motion.div
      className="mx-auto max-w-4xl px-5 md:px-8"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="card-raised relative overflow-hidden px-8 py-14 text-center md:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 0%, var(--theme-accent-soft), transparent 70%)',
          }}
          aria-hidden
        />
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.18em] text-meta uppercase">Ready when you are</p>
          <h2 className="font-display mt-4 text-3xl font-bold text-fg md:text-4xl">
            Give your coordinates some room to breathe.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-fg-muted">
            Draw once on the map, copy the bbox, and move on. GeoDock stays out of your way.
          </p>
          <a href={site.appUrl} className="btn-primary mt-8">
            Launch {site.name}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </a>
        </div>
      </div>
    </motion.div>
  </section>
)

export default CTA
