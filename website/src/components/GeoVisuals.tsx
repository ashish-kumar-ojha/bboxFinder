import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  Code2,
  FileJson,
  Globe2,
  Layers,
  MapPinned,
  PenTool,
  RotateCcw,
  Route,
  Ruler,
  Share2,
  Table2,
} from 'lucide-react'
import { geoOrthographic, geoPath, geoGraticule } from 'd3-geo'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useMotionValueEvent,
  type MotionValue,
} from 'framer-motion'

import { site } from '../config/site'

// Natural Earth 1:110m land via world-atlas, orthographically projected at each viewing angle.
import earth from './earth.json'
import './geo-visuals.css'

const tour = [
  {
    id: 'draw',
    x: 89,
    y: 122,
    icon: PenTool,
    label: 'Draw',
    title: 'Trace the land you need.',
    body: 'Search for a site or paste its bounds. Drop a rectangle around a neighborhood, trace a field with a polygon or draw a circle around a landmark.',
    caption: 'Field boundary · 5 vertices',
  },
  {
    id: 'measure',
    x: 511,
    y: 122,
    icon: Ruler,
    label: 'Measure',
    title: 'How far is the next stop?',
    body: 'Mark a starting point and follow a route with the ruler. Check the distance between stops, or select a study area to see its area and perimeter.',
    caption: 'Route · 3 segments',
  },
  {
    id: 'layers',
    x: 89,
    y: 338,
    icon: Layers,
    label: 'Layers',
    title: 'See where your data lands.',
    body: 'Drop a station list onto the map and match the latitude and longitude columns. Inspect feature attributes and compare the points with another layer.',
    caption: 'Station locations · 6 points',
  },
  {
    id: 'convert',
    x: 300,
    y: 32,
    icon: ArrowLeftRight,
    label: 'Convert',
    title: 'Take your data between tools.',
    body: 'Turn a CSV of locations into GeoJSON for a web map or a GPX track into KML. Preview the result before downloading it, right in your browser.',
    caption: 'CSV → GeoJSON',
  },
  {
    id: 'export',
    x: 300,
    y: 428,
    icon: MapPinned,
    label: 'Export',
    title: 'Copy the box or keep the edges.',
    body: 'Copy rectangular bounds for a PostGIS query or Leaflet map. When the exact shape matters, export the original outline as GeoJSON, WKT or CSV vertices.',
    caption: 'Original polygon + bounding box',
  },
  {
    id: 'share',
    x: 511,
    y: 338,
    icon: Share2,
    label: 'Share',
    title: 'Reopen the same study area.',
    body: 'Save a project locally for your next visit. Copy a link so a colleague can preview the same geometry, or send a project file for larger areas.',
    caption: 'Project → Shared preview',
  },
] as const

const corners = [
  [339, 219],
  [285, 191],
  [238, 231],
  [260, 270],
  [311, 278],
]
const outline = 'M339 219L285 191L238 231L260 270L311 278Z'

const unit = (n: number) => Math.min(1, Math.max(0, n))
const grid = geoGraticule().step([20, 20]).precision(8)()
const land = { type: 'MultiPolygon' as const, coordinates: earth }
const project = geoOrthographic().scale(145).translate([300, 230])
const path = geoPath(project).digits(1)

function Geography({ angle, offset }: { angle: MotionValue<number>; offset: MotionValue<[number, number]> }) {
  // Manual movement is relative to the tour, so scrolling never snaps back.
  const [degrees, turn] = useState(angle.get())
  const [[dx, dy], pan] = useState(offset.get())
  useMotionValueEvent(angle, 'change', turn)
  useMotionValueEvent(offset, 'change', pan)
  project.rotate([dx - degrees, dy - 22, -12])
  const coastline = path(land) ?? ''
  return (
    <>
      <path d={path(grid) ?? ''} fill="none" stroke="white" strokeOpacity=".24" strokeWidth=".8" />
      <path id="coastline" d={coastline} fill="url(#continents)" />
      <use href="#coastline" mask="url(#halftone)" fill="#074e82" opacity=".26" />
    </>
  )
}

function Scene({ id, progress }: { id: (typeof tour)[number]['id']; progress: MotionValue<number> }) {
  const [t, draw] = useState(progress.get())
  useMotionValueEvent(progress, 'change', draw)
  const line = (d: string, delay = 0) => (
    <path
      d={d}
      stroke="white"
      strokeWidth="2.5"
      strokeLinejoin="round"
      fill="none"
      pathLength="1"
      strokeDasharray="1"
      strokeDashoffset={1 - unit((t - delay) / (1 - delay))}
    />
  )
  const points = (coords: number[][]) =>
    coords.map(([x, y], i) => (
      <circle key={x} cx={x} cy={y} r={5 * unit((t - i * 0.13) * 6)} fill="#ff754f" stroke="white" strokeWidth="2" />
    ))
  switch (id) {
    case 'draw':
    case 'export':
      return (
        <>
          <path d={outline} fill="#123faf88" opacity={t} />
          {line(outline)}
          {points(corners)}
          {id === 'export' && (
            <rect
              x="238"
              y="191"
              width="101"
              height="87"
              stroke="#ffdd65"
              strokeWidth="2"
              strokeDasharray="5 3"
              fill="none"
              opacity={unit((t - 0.5) * 2)}
              transform={`translate(289 235) scale(${1.45 - t * 0.45}) translate(-289 -235)`}
            />
          )}
        </>
      )
    case 'measure':
      return (
        <>
          <path d="M212 258L259 217L315 244L387 182" stroke="#11366c" strokeWidth="5" fill="none" />
          {line('M212 258L259 217L315 244L387 182')}
          {points([
            [212, 258],
            [259, 217],
            [315, 244],
            [387, 182],
          ])}
        </>
      )
    case 'layers':
      return (
        <>
          {[0, 1].map(i => (
            <path
              key={i}
              d="M210 230L300 184L390 230L300 276Z"
              stroke="white"
              strokeWidth="1.5"
              fill={i ? '#123faf99' : '#00a98fb0'}
              transform={`translate(0 ${i ? 16 - t * 31 : 16})`}
              opacity={unit(t * 3)}
            />
          ))}
          {points([
            [244, 214],
            [268, 226],
            [293, 202],
            [314, 227],
            [330, 207],
            [352, 216],
          ])}
        </>
      )
    case 'convert':
      return (
        <>
          {line('M223 226H376')}
          {[0, 1, 2].map(i => (
            <circle key={i} cy="226" r="4" fill="#ffc654" cx={248 + unit(t * 1.4 - i * 0.2) * 110} />
          ))}
          {['CSV', 'GeoJSON'].map((label, i) => (
            <g key={label} opacity={i ? 0.3 + 0.7 * unit(t * 2 - 1) : 1} transform={`translate(0 ${i * (1 - t) * 10})`}>
              <rect x={196 + i * 133} y="201" width="75" height="50" rx="9" fill="#102855" stroke="white" />
              <text x={233 + i * 133} y="231" fill="white" fontWeight="bold" textAnchor="middle" fontSize="13">
                {label}
              </text>
            </g>
          ))}
        </>
      )
    case 'share':
      return (
        <>
          {line('M224 235Q293 116 383 229')}
          {line('M224 235Q315 192 338 281', 0.3)}
          {points([
            [224, 235],
            [383, 229],
            [338, 281],
          ])}
          {[
            [383, 229],
            [338, 281],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} stroke="white" fill="none" r={6 + 15 * t} opacity={t * 0.9} />
          ))}
        </>
      )
  }
}

function MagneticField({ scale }: { scale: number }) {
  return (
    <motion.g
      className="magnetic-field"
      animate={{ scale }}
      initial={false}
      style={{ transformOrigin: '300px 230px' }}
      transition={{ duration: 0.55 }}
    >
      <circle cx="300" cy="230" r="217" fill="url(#atmosphere)" />
      <g transform="rotate(-12 300 230)">
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(300 230) scale(${side} 1)`}>
            {[175, 211, 248].map((radius, i) => {
              const d = `M10 -132 C${radius * 0.25} ${-212 - i * 23} ${radius} ${-164 - i * 15} ${radius} 0 S${radius * 0.25} ${212 + i * 23} 10 132`
              return (
                <g key={radius}>
                  <path d={d} stroke="currentColor" strokeOpacity={0.44 - i * 0.09} strokeWidth="1.25" />
                  <path
                    className="flux"
                    d={d}
                    pathLength="100"
                    strokeDasharray="3 97"
                    strokeWidth="2.4"
                    style={{ animationDelay: `${-i * 1.35 - side}s` }}
                  />
                </g>
              )
            })}
          </g>
        ))}
      </g>
    </motion.g>
  )
}

function GlobeControls({ offset, scale }: { offset: MotionValue<[number, number]>; scale: number }) {
  const drag = useRef<{ id: number; x: number; y: number; unit: number; lon: number; lat: number } | null>(null)
  const [changed, setChanged] = useState(false)
  const control = useRef<HTMLButtonElement>(null)
  function rotate(lon: number, lat: number) {
    offset.set([lon % 360, Math.max(-68, Math.min(112, lat))])
    setChanged(true)
  }
  function reset() {
    drag.current = null
    offset.set([0, 0])
    setChanged(false)
    control.current?.focus({ preventScroll: true })
  }
  return (
    <>
      <button
        ref={control}
        type="button"
        className="globe-drag"
        style={{ width: (290 / 6) * scale + '%' }}
        title="Drag to rotate · Arrow keys to move · Home to reset"
        aria-label="Rotate globe. Drag or use arrow keys. Press Home to reset."
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return
          const [lon, lat] = offset.get()
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            unit: 150 / e.currentTarget.getBoundingClientRect().width,
            lon,
            lat,
          }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={e => {
          const start = drag.current
          if (!start || e.pointerId !== start.id) return
          rotate(start.lon + (e.clientX - start.x) * start.unit, start.lat - (e.clientY - start.y) * start.unit)
        }}
        onLostPointerCapture={e => {
          if (drag.current?.id === e.pointerId) drag.current = null
        }}
        onKeyDown={e => {
          if (e.key === 'Home' || e.key === 'Escape') {
            e.preventDefault()
            reset()
            return
          }
          const directions: Record<string, number[]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, 1],
            ArrowDown: [0, -1],
          }
          const direction = directions[e.key]
          if (!direction) return
          e.preventDefault()
          const [lon, lat] = offset.get()
          const step = e.shiftKey ? 30 : 10
          rotate(lon + direction[0] * step, lat + direction[1] * step)
        }}
        onClick={e => {
          if (e.detail === 0) {
            const [lon, lat] = offset.get()
            rotate(lon + 30, lat)
          }
        }}
      />
      {changed && (
        <button
          type="button"
          className="globe-reset"
          aria-label="Reset globe rotation"
          title="Reset globe rotation"
          onClick={reset}
        >
          <RotateCcw />
        </button>
      )}
    </>
  )
}

export function ToolGlobe() {
  const offset = useMotionValue<[number, number]>([0, 0])
  const reduced = useReducedMotion()
  const angle = useSpring(61, { stiffness: 240, damping: 31, restDelta: 0.15 })
  const progress = useSpring(0, { stiffness: 350, damping: 36, restDelta: 0.002 })
  const previous = useRef(-1)
  const steps = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(-1)
  const [stacked, setStacked] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const portrait = matchMedia('(max-width: 850px) and (min-height: 501px), (max-width: 599px)')
    let frame = 0
    const update = () => {
      frame = 0
      const items = steps.current!.children
      const panel = track.current!
      const top = parseFloat(getComputedStyle(panel).top)
      const pinned = Math.abs(panel.getBoundingClientRect().top - top) < 1
      panel.classList.toggle('pinned', portrait.matches && pinned)
      setStacked(portrait.matches)
      // Trigger at the middle of the readable area below the sticky globe.
      const start = portrait.matches ? top + panel.offsetHeight : 76
      const focus = (start + window.innerHeight) / 2
      let active = -1
      for (let i = 0; i < items.length; i++) {
        if (items[i].getBoundingClientRect().top > focus) break
        active = i
      }
      const rect = items[Math.max(active, 0)].getBoundingClientRect()
      const fraction = active < 0 ? 0 : unit((focus - rect.top) / rect.height)
      // Keep turning gently through each chapter, then settle on its key frame.
      const phase = unit(fraction / 0.59)
      const longitude = active < 0 ? 61 : 61 + active * 52 + 52 * phase
      if (reduced) {
        angle.jump(61)
        progress.jump(1)
      } else {
        angle.set(longitude)
        if (active !== previous.current) progress.jump(active > previous.current ? 0 : 1)
        progress.set(active < 0 ? 0 : unit(0.16 + phase * 1.15))
      }
      previous.current = active
      setIndex(active)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [angle, progress, reduced])
  const current = tour[index]
  const scale = current ? (stacked ? 1.34 : 1.59) : 1
  return (
    <>
      <div className="globe-track" ref={track}>
        <div className="tool-globe" role="group" aria-label="Explore GeoDock tools">
          <svg className="planet" viewBox="0 0 600 460" aria-hidden="true">
            <defs>
              <radialGradient id="atmosphere">
                <stop offset=".57" stopColor="#158aff" stopOpacity="0" />
                <stop offset=".67" stopColor="#28dafa" stopOpacity=".76" />
                <stop offset=".76" stopColor="#1687ff" stopOpacity=".24" />
                <stop offset="1" stopColor="#1687ff" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="ocean" cx=".32" cy=".22" r=".82">
                <stop stopColor="#378ffe" />
                <stop offset=".62" stopColor="#1253dd" />
                <stop offset="1" stopColor="#082775" />
              </radialGradient>
              <linearGradient id="continents" x2=".85" y2="1">
                <stop stopColor="#dcfffc" />
                <stop offset=".54" stopColor="#7ceadd" />
                <stop offset="1" stopColor="#27adb9" />
              </linearGradient>
              <pattern id="land-dots" width="4" height="4" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.35" fill="white" />
              </pattern>
              <mask id="halftone">
                <rect width="600" height="460" fill="url(#land-dots)" />
              </mask>
            </defs>
            <MagneticField scale={current ? (stacked ? 1.04 : 1.22) : 1} />
            <motion.g animate={{ opacity: current ? 0 : 1 }} fill="none" stroke="currentColor">
              <circle cx="300" cy="230" r="164" opacity=".28" strokeDasharray="2 5" />

              <g className="orbit">
                <circle cx="300" cy="66" r="5" fill="currentColor" />
                <circle cx="300" cy="394" r="4" fill="#22c4bc" stroke="none" />
              </g>
              {tour.map(({ x, y, label }) => (
                <path
                  key={label}
                  className="connection"
                  d={`M${x} ${y}L300 230`}
                  strokeWidth="2"
                  strokeDasharray="5 6"
                />
              ))}
            </motion.g>
            <motion.g style={{ transformOrigin: '50% 50%' }} animate={{ scale }} transition={{ duration: 0.55 }}>
              <circle cx="300" cy="230" r="151" fill="none" stroke="currentColor" opacity=".2" />
              <circle cx="300" cy="230" r="145" fill="url(#ocean)" />
              <Geography angle={angle} offset={offset} />
              <circle cx="300" cy="230" r="144" fill="none" stroke="#8dfbff" strokeWidth="2" opacity=".7" />
              {current ? (
                <g key={current.id}>
                  <Scene id={current.id} progress={progress} />
                </g>
              ) : (
                <g transform="translate(339 219)">
                  <circle className="beacon" r="17" fill="none" stroke="white" strokeWidth="2" />
                  <circle r="6" fill="#084ec9" stroke="white" strokeWidth="3" />
                  <path
                    d="M0 -5Q-19 -24 -19 -36A19 19 0 1 1 19 -36Q19 -24 0 -5"
                    fill="#ff754f"
                    stroke="white"
                    strokeWidth="3"
                  />
                  <circle cy="-36" r="7" fill="white" />
                </g>
              )}
            </motion.g>
          </svg>
          <GlobeControls scale={scale} offset={offset} />
          {current ? (
            <motion.span className="tour-caption" key={current.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <current.icon />
              {current.caption}
            </motion.span>
          ) : (
            tour.map(({ x, y, icon: Icon, label, id }) => (
              <a className="tool-node" key={id} href={'#tour-' + id} style={{ left: x / 6 + '%', top: y / 4.6 + '%' }}>
                <Icon />
                {label}
              </a>
            ))
          )}
        </div>
      </div>
      <div id="toolkit" ref={steps}>
        {tour.map(({ id, icon: Icon, label, title, body }, i) => (
          <div key={id} className="tool-story" id={'tour-' + id} data-active={i === index}>
            <div>
              <small>
                <Icon /> 0{i + 1} / 06 · {label}
              </small>
              <h2>{title}</h2>
              <p>{body}</p>
              <a href={i === tour.length - 1 ? '#conversion' : '#tour-' + tour[i + 1].id}>
                {i === tour.length - 1 ? 'Try the format explorer' : 'Next · ' + tour[i + 1].label}
                <ArrowRight />
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

const formats = [
  [Table2, 'CSV'],
  [Globe2, 'KML'],
  [Route, 'GPX'],
  [Code2, 'WKT'],
  [FileJson, 'GeoJSON'],
] as const
const descriptions = [
  'Create a table of coordinates for a spreadsheet. Lines and polygons become rows of vertices.',
  'Open the converted placemarks in a KML viewer such as Google Earth.',
  'Take waypoints and tracks into a GPS app. Polygon boundaries become tracks.',
  'Copy geometry as text for a spatial database. WKT does not store feature attributes.',
  'Preview points, lines and polygons in GeoDock’s Plot tool or use them in a web map.',
]
function Streams({ selected, reverse }: { selected: number; reverse: boolean }) {
  return (
    <svg className="streams" viewBox="0 0 180 250" preserveAspectRatio="none" aria-hidden="true">
      {formats.map(([, name], i) => {
        const y = 25 + i * 50
        const d = reverse ? `M0 125C90 125 85 ${y} 180 ${y}` : `M0 ${y}C90 ${y} 85 125 180 125`
        return (
          <g key={name}>
            <path d={d} stroke={i === selected ? 'var(--blue)' : 'var(--line)'} />
            {i === selected && (
              <path className="particles" d={d} stroke="#4de8da" strokeWidth="4" strokeDasharray="8 34" />
            )}
          </g>
        )
      })}
    </svg>
  )
}
export function ConversionFlow() {
  const [source, from] = useState(0)
  const [target, to] = useState(4)
  function choices(input: boolean) {
    return (
      <div className="choices" role="group" aria-label={input ? 'Input format' : 'Output format'}>
        <small>{input ? 'Input' : 'Output'}</small>
        {formats.map(([Icon, label], index) => (
          <button
            key={label}
            aria-pressed={index === (input ? source : target)}
            onClick={() => {
              if (input) {
                if (index === target) to(source)
                from(index)
              } else {
                if (index === source) from(target)
                to(index)
              }
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
    )
  }
  return (
    <section id="conversion" className="wrap conversion">
      <div>
        <small>File conversion</small>
        <h2>One file, five formats.</h2>
        <p>
          Pick an input and output to explore a conversion. Open Convert in GeoDock to process your file locally in your
          browser.
        </p>
        <motion.div
          className="conversion-note"
          key={source + '-' + target}
          initial={{ opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <strong>
            {formats[source][1]} <ArrowRight /> {formats[target][1]}
          </strong>
          <p>{descriptions[target]}</p>
        </motion.div>
        <a href={site.appUrl}>
          Open GeoDock <ArrowRight />
        </a>
      </div>
      <div className="flow">
        {choices(true)}
        <Streams selected={source} reverse={false} />
        <div className="hub">
          <ArrowLeftRight />
          GeoDock
        </div>
        <Streams selected={target} reverse />
        {choices(false)}
      </div>
    </section>
  )
}
