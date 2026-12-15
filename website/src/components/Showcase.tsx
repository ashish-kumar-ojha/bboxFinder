import { motion } from 'framer-motion'
import { Braces } from 'lucide-react'

import IconTile from './IconTile'
import SectionHeading from './SectionHeading'

const codeSample = `[
  -122.4194,  // minLon
  37.7749,    // minLat
  -122.4068,  // maxLon
  37.7858     // maxLat
]`

const Showcase = () => (
  <section className="py-24 md:py-28">
    <div className="mx-auto max-w-6xl px-5 md:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading
          eyebrow="Output you can trust"
          title="Coordinates that paste cleanly."
          description="Stop retyping corners from screenshot tools. GeoDock keeps your bbox tied to real map geometry."
        />

        <motion.div
          className="overflow-hidden rounded-2xl border border-line-strong shadow-2xl"
          style={{ background: 'var(--theme-code-bg)' }}
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
              <Braces size={14} strokeWidth={2} aria-hidden />
              bbox.json
            </span>
          </div>
          <pre
            className="overflow-x-auto p-6 font-mono text-sm leading-relaxed"
            style={{ color: 'var(--theme-code-fg)' }}
          >
            <code>{codeSample}</code>
          </pre>
        </motion.div>
      </div>

      <motion.div
        className="mt-10 flex justify-center lg:justify-end"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="card inline-flex items-center gap-3 rounded-2xl px-4 py-3">
          <IconTile icon={Braces} size="md" className="!size-10 rounded-xl" />
          <p className="text-sm text-fg-muted">
            <span className="font-semibold text-fg">Array format</span> — ready for APIs &amp; SQL
          </p>
        </div>
      </motion.div>
    </div>
  </section>
)

export default Showcase
