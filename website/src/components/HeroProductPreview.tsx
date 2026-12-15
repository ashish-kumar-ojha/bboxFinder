import { motion } from 'framer-motion'
import { Copy, Hexagon, Search, Square } from 'lucide-react'

import { site } from '../config/site'

/** Static product mock — map, bbox handles, and copy panel (what the app does). */
const HeroProductPreview = () => (
  <motion.div
    className="card-raised flex h-full w-full flex-col overflow-hidden shadow-xl"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
  >
    <motion.div
      className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.15 }}
    >
      <img src="/logo.webp" alt="" width={28} height={28} className="size-7 rounded-lg" />
      <span className="text-sm font-semibold text-fg">{site.name}</span>
      <span className="ml-auto rounded-md bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-meta uppercase">
        Preview
      </span>
    </motion.div>

    <motion.div
      className="flex min-h-0 flex-1 flex-col sm:flex-row"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <aside className="flex shrink-0 gap-1 border-b border-line bg-surface p-2 sm:w-14 sm:flex-col sm:border-r sm:border-b-0">
        <ToolChip icon={Search} label="Search" active={false} />
        <ToolChip icon={Square} label="Rectangle" active />
        <ToolChip icon={Hexagon} label="Polygon" active={false} />
      </aside>

      <div className="relative min-h-[200px] flex-1 sm:min-h-0">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 400 280"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          <defs>
            <linearGradient id="map-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--theme-accent-soft)" />
              <stop offset="100%" stopColor="var(--theme-bg-subtle)" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#map-sky)" />
          <g stroke="var(--theme-border-strong)" strokeWidth="1.2" opacity="0.55">
            <path d="M0 90 H400 M0 150 H400 M0 210 H400" />
            <path d="M70 0 V280 M160 0 V280 M250 0 V280 M330 0 V280" />
          </g>
          <path
            d="M40 200 Q120 120 200 160 T360 80"
            fill="none"
            stroke="var(--theme-accent)"
            strokeWidth="2"
            opacity="0.35"
          />
        </svg>

        <motion.div
          className="absolute border-2 border-dashed border-accent-bright"
          style={{ left: '18%', top: '22%', width: '52%', height: '48%' }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
        >
          {(
            [
              ['0%', '0%'],
              ['100%', '0%'],
              ['100%', '100%'],
              ['0%', '100%'],
            ] as const
          ).map(([left, top], i) => (
            <span
              key={i}
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-accent bg-surface shadow-sm"
              style={{ left, top }}
            />
          ))}
        </motion.div>

        <motion.div
          className="absolute right-3 bottom-3 left-3 sm:right-4 sm:left-auto sm:w-56"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.45 }}
        >
          <div className="card rounded-xl p-3 shadow-lg backdrop-blur-sm">
            <p className="text-[10px] font-semibold tracking-wide text-fg-subtle uppercase">Bounding box</p>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-fg-muted">
              [-122.4194, 37.7749,
              <br />
              -122.4068, 37.7858]
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[10px] text-accent">WGS84</span>
              <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-[10px] font-semibold text-accent-fg">
                <Copy size={10} strokeWidth={2.5} aria-hidden />
                Copied
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  </motion.div>
)

type ToolChipProps = {
  icon: typeof Square
  label: string
  active: boolean
}

const ToolChip = ({ icon: Icon, label, active }: ToolChipProps) => (
  <button
    type="button"
    tabIndex={-1}
    aria-hidden
    className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-[9px] font-medium sm:flex-none sm:py-2.5 ${
      active ? 'bg-accent text-accent-fg shadow-sm' : 'bg-surface text-fg-muted ring-1 ring-line'
    }`}
  >
    <Icon size={16} strokeWidth={2} />
    <span className="hidden sm:inline">{label}</span>
  </button>
)

export default HeroProductPreview
