import { motion } from 'framer-motion'
import { Map, Terminal } from 'lucide-react'

import IconTile from './IconTile'

const ConnectionStrip = () => (
  <section className="section-band py-14 md:py-16" aria-label="Product flow">
    <motion.div
      className="mx-auto max-w-6xl px-5 md:px-8"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <p className="text-center text-xs font-bold tracking-[0.2em] text-fg-subtle uppercase">On the canvas</p>

      <motion.div
        className="mt-8 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-8"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <motion.article
          className="card p-6 text-center md:text-left"
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <IconTile icon={Map} size="lg" className="mx-auto md:mx-0" />
          <p className="mt-4 text-xs font-bold tracking-wider text-meta uppercase">From the map</p>
          <p className="font-display mt-2 text-lg font-semibold text-fg">Your AOI on screen</p>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            Pan, search, draw rectangles or polygons—all in one viewport.
          </p>
        </motion.article>

        <div className="flex flex-col items-center gap-2 px-2" aria-hidden>
          <span className="hidden h-px w-20 bg-linear-to-r from-transparent via-accent to-transparent md:block" />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map(i => (
              <motion.span
                key={i}
                className="size-2 rounded-full bg-accent-bright"
                animate={{ opacity: [0.35, 1, 0.35], scale: [1, 1.15, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
          <span className="hidden h-px w-20 bg-linear-to-r from-transparent via-accent to-transparent md:block" />
        </div>

        <motion.article
          className="card p-6 text-center md:text-right"
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <IconTile icon={Terminal} size="lg" className="mx-auto md:ml-auto" />
          <p className="mt-4 text-xs font-bold tracking-wider text-meta uppercase">To your stack</p>
          <p className="font-display mt-2 text-lg font-semibold text-fg">Copy-ready bbox</p>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            Paste into queries, notebooks, and configs without retyping corners.
          </p>
        </motion.article>
      </motion.div>
    </motion.div>
  </section>
)

export default ConnectionStrip
