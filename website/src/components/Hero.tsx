import { motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles } from 'lucide-react'

import { site } from '../config/site'

import HeroProductPreview from './HeroProductPreview'

const perks = ['Free in the browser', 'No account required', 'Copy-ready coordinates']

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const Hero = () => (
  <section className="relative overflow-hidden pt-28 pb-20 md:pt-32 md:pb-28">
    <div
      className="pointer-events-none absolute inset-0 grid-bg mask-[radial-gradient(ellipse_75%_55%_at_50%_-10%,#000_25%,transparent_72%)]"
      aria-hidden
    />
    <motion.div
      className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[640px] -translate-x-1/2 rounded-full blur-[90px]"
      style={{ background: 'var(--theme-hero-glow)' }}
      animate={{ opacity: [0.55, 0.9, 0.55], scale: [1, 1.04, 1] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden
    />

    <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2 md:gap-12 md:px-8">
      <div className="order-2 md:order-1">
        <motion.p
          {...fadeUp(0)}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-line-strong bg-accent-soft px-3.5 py-1.5 text-xs font-semibold tracking-wide text-meta uppercase"
        >
          <Sparkles size={14} strokeWidth={2} aria-hidden />
          Map-first bounding boxes
        </motion.p>

        <motion.h1
          {...fadeUp(0.06)}
          className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-fg sm:text-5xl lg:text-[3.1rem]"
        >
          Your map.
          <br />
          <span className="text-gradient">Your envelope.</span>
          <br />
          Every coordinate.
        </motion.h1>

        <motion.p {...fadeUp(0.12)} className="mt-6 max-w-lg text-lg leading-relaxed text-fg-muted">
          {site.description}
        </motion.p>

        <motion.ul {...fadeUp(0.18)} className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6">
          {perks.map(p => (
            <li key={p} className="flex items-center gap-2 text-sm font-medium text-fg-muted">
              <span className="flex size-5 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Check size={12} strokeWidth={3} aria-hidden />
              </span>
              {p}
            </li>
          ))}
        </motion.ul>

        <motion.div {...fadeUp(0.24)} className="mt-10 flex flex-wrap items-center gap-3">
          <a href={site.appUrl} className="btn-primary group">
            Open {site.name}
            <ArrowRight size={18} strokeWidth={2} className="transition group-hover:translate-x-0.5" aria-hidden />
          </a>
          <a href="#workflow" className="btn-secondary">
            See how it works
          </a>
        </motion.div>
      </div>

      <motion.div {...fadeUp(0.1)} className="order-1 md:order-2">
        <div className="relative aspect-[4/3] min-h-[280px] md:min-h-[360px]">
          <HeroProductPreview />
        </div>
      </motion.div>
    </div>
  </section>
)

export default Hero
