import { useState } from 'react'
import { motion, MotionConfig, useReducedMotion, useScroll } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  BoxSelect,
  Check,
  ChevronDown,
  Copy,
  Database,
  FileJson,
  Globe2,
  Layers,
  MapPinned,
  Menu,
  Moon,
  Ruler,
  Satellite,
  Sun,
  Trees,
  Truck,
  Building2,
  X,
  Route,
  Table2,
  Code2,
  Map,
} from 'lucide-react'

import { PolicyPage, PolicyLinks } from './components/PolicyPage'
import { policies } from './policies'
import AnimatedPinLogo from './components/AnimatedPinLogo'
import FieldGuide from './components/FieldGuide'
import { site } from './config/site'
import { useTheme } from './hooks/useTheme'
import { softwareApplicationLd, faqLd, organizationLd } from './seo/structuredData'

const links = ['Toolkit', 'Use cases', 'Roadmap', 'Formats', 'FAQ']
const anchor = (name: string) => '#' + name.toLowerCase().replace(' ', '-')
const tools = [
  [
    BoxSelect,
    'Draw boundaries',
    'Draw rectangles (R), polygons (P) or circles (O). Measure the outline, then export its envelope or original geometry.',
  ],
  [
    ArrowLeftRight,
    'Convert files',
    'Upload a file or paste its contents. Choose a target format, then copy or download the result.',
  ],
  [Layers, 'Plot GeoJSON', 'Drop a GeoJSON file into Plot to see points, lines and polygons against a basemap.'],
  [Ruler, 'Measure distances', 'Find a place, mark locations and use the ruler to check distances between points.'],
] as const
const cases = [
  [
    Satellite,
    'Earth observation',
    'Narrow a satellite imagery search',
    'Find your study area and draw a rectangle around it.',
    'Copy the longitude-first array into a catalog that accepts a bbox filter.',
    'Review matching imagery in your catalog before downloading scenes.',
  ],
  [
    Truck,
    'Logistics',
    'Check delivery locations',
    'Prepare a CSV with name, longitude and latitude columns.',
    'Convert it to GeoJSON and download the result.',
    'Open the file in Plot and look for stops outside your service area.',
  ],
  [
    Building2,
    'Urban planning',
    'Frame a development site',
    'Plot the proposed site boundary from a GeoJSON file.',
    'Switch basemaps to review nearby roads and mark access points.',
    'Draw a rectangle around the site and copy Leaflet bounds for a project map.',
  ],
  [
    Trees,
    'Environmental research',
    'Review field observations',
    'Convert GPS waypoints from GPX to GeoJSON.',
    'Plot the downloaded file and check the observations against landscape features.',
    'Use the ruler to estimate the distance between sampling sites.',
  ],
  [
    Database,
    'Spatial databases',
    'Limit a PostGIS query',
    'Draw a box around the region you want to query.',
    'Choose PostGIS in the bounds output and copy ST_MakeEnvelope.',
    'Use it with ST_Intersects on a geometry column in the same coordinate system.',
  ],
  [
    Route,
    'Web mapping',
    'Set the opening map view',
    'Search for the destination you want visitors to see.',
    'Draw a rectangle including the full route and nearby landmarks.',
    'Copy Leaflet bounds into map.fitBounds to frame the route on load.',
  ],
] as const
const faq = [
  [
    'How do I check the sample stations?',
    'Download the sample CSV in Roadmap. In Convert, choose CSV as the source and GeoJSON as the output. Download the result and open it in Plot. Look for the easternmost of the three points. It sits in San Francisco Bay instead of at the Ferry Building. CSV conversion keeps coordinates but drops station names.',
  ],
  [
    'How do I keep a study area?',
    'Under Save, open or share, save locally to reopen it in the same browser. Download a project file for a backup or copy a link to send a preview. Share links only with people who should see those locations.',
  ],
  [
    'What is a bounding box?',
    'It’s the smallest rectangle aligned with latitude and longitude that encloses a shape. For a polygon, the box can include land outside the original boundary.',
  ],
  [
    'Which files can I plot directly?',
    'Plot reads GeoJSON files with a .geojson or .json extension. For CSV, KML, WKT or GPX, use Convert first and download a GeoJSON file.',
  ],
  [
    'Will conversion preserve every attribute?',
    'Conversion focuses on geometry and names. Formats support different geometry types and properties. Keep your source file and check the output before using it downstream.',
  ],
  [
    'Which coordinate order should I use?',
    'The default order is west, south, east, north. GeoJSON uses longitude first. Leaflet bounds use latitude first. Check the receiving tool’s requirements and select the matching output in BBox.',
  ],
  [
    'Do I need an account?',
    'You can draw, convert and plot in a browser for free without signing up. Map tiles and place search need a network connection.',
  ],
].map(([question, answer]) => ({ question, answer }))
const examples = {
  BBox: '[-122.4194, 37.7749, -122.4068, 37.7858]',
  Leaflet: '[[37.7749, -122.4194], [37.7858, -122.4068]]',
  PostGIS: 'ST_MakeEnvelope(-122.4194, 37.7749, -122.4068, 37.7858, 4326)',
  CSV: '-122.4194,37.7749,-122.4068,37.7858',
}
function reveal(delay = 0) {
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.45, delay, ease: 'easeOut' as const },
  }
}

function Formats() {
  const [format, select] = useState<keyof typeof examples>('BBox')
  const [message, status] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(examples[format])
      status('Copied')
    } catch {
      status('Select text to copy')
    }
  }
  return (
    <section id="formats" className="wrap split">
      <div>
        <small>Output formats</small>
        <h2>One area, nine ways to share its bounds.</h2>
        <p>
          Compare four common outputs for the same San Francisco area. The app also offers latitude-first arrays, named
          fields, WKT, a JSON bbox member and GeoJSON. Choose Original for the drawn outline as GeoJSON, WKT or CSV
          vertices.
        </p>
      </div>
      <div className="code">
        <div>
          {(Object.keys(examples) as (keyof typeof examples)[]).map(key => (
            <button
              key={key}
              aria-pressed={format === key}
              onClick={() => {
                select(key)
                status('')
              }}
            >
              {key}
            </button>
          ))}
        </div>
        <pre>
          <motion.code
            key={format}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22 }}
          >
            {examples[format]}
          </motion.code>
        </pre>
        <button onClick={copy} aria-live="polite">
          {message === 'Copied' ? <Check /> : <Copy />}
          {message || 'Copy example'}
        </button>
      </div>
    </section>
  )
}
function Terrain() {
  return (
    <motion.figure {...reveal(0.12)} aria-label="Illustration of a map selection around a river valley">
      <img
        src="/geodock-alpine-valley-terrain-map.png"
        width="1448"
        height="1086"
        fetchPriority="high"
        alt="Alpine valley above contour and coordinate layers"
      />
      <svg className="overlay" viewBox="0 0 600 450" aria-hidden="true">
        <defs>
          <clipPath id="survey">
            <path d="M166 174L333 106L481 176L312 255Z" />
          </clipPath>
          <linearGradient id="beam">
            <stop stopColor="#33eaff" stopOpacity="0" />
            <stop offset="1" stopColor="#74faff" stopOpacity=".65" />
          </linearGradient>
        </defs>
        <g clipPath="url(#survey)">
          <g className="scan">
            <rect x="80" y="100" width="80" height="160" fill="url(#beam)" />
            <path d="M160 100V260" stroke="white" strokeWidth="2" />
          </g>
        </g>
        <path
          className="trace"
          d="M166 174L333 106L481 176L312 255Z"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="8 5"
          fill="#006afa44"
        />
        {[
          [166, 174],
          [333, 106],
          [481, 176],
          [312, 255],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" fill="white" stroke="#1464f6" strokeWidth="3" />
        ))}
        <g transform="translate(355 182)">
          <ellipse className="signal" rx="20" ry="8" stroke="white" strokeWidth="2" fill="none" />
          <ellipse rx="20" ry="8" fill="#fff9" />
          <g className="pin">
            <path
              d="M0 0 Q-23 -24 -23 -38 A23 23 0 1 1 23 -38 Q23 -24 0 0"
              fill="#1262f6"
              stroke="white"
              strokeWidth="3"
            />
            <circle cy="-38" r="8" fill="white" />
          </g>
        </g>
      </svg>
      <span className="tag">
        <MapPinned />
        46.5197° N &nbsp; 8.0522° E
      </span>
    </motion.figure>
  )
}
function Cases() {
  const [i, set] = useState(0)
  const [Icon, , title, ...steps] = cases[i]
  return (
    <div className="band">
      <section id="use-cases" className="wrap">
        <small>Use cases</small>
        <h2>What are you mapping?</h2>
        <div className="cases">
          <div>
            {cases.map(([Symbol, label], j) => (
              <button key={label} aria-pressed={i === j} onClick={() => set(j)}>
                <Symbol />
                {label}
                <ArrowRight />
              </button>
            ))}
          </div>
          <article aria-live="polite">
            <motion.div
              key={title}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24 }}
            >
              <Icon />
              <h3>{title}</h3>
              <ol>
                {steps.map((step, index) => (
                  <motion.li key={step} {...reveal(index * 0.07)}>
                    {step}
                  </motion.li>
                ))}
              </ol>
              <a href={site.appUrl}>
                Open workspace <ArrowUpRight />
              </a>
            </motion.div>
          </article>
        </div>
      </section>
    </div>
  )
}
const page = policies.find(p => location.pathname.replace(/\/index\.html$|\/$/, '') === '/' + p.slug)
function App() {
  const { scrollYProgress } = useScroll()
  const reduced = useReducedMotion()
  const { theme, toggleTheme } = useTheme()
  const [open, toggle] = useState(false)
  const brand = (
    <a className="brand" href={page ? '/' : '#'} onClick={() => toggle(false)}>
      <AnimatedPinLogo />
      {site.name}
    </a>
  )
  const launch = (
    <a href={site.appUrl} className="primary">
      Launch app <ArrowUpRight />
    </a>
  )
  const navigation = links.map(l => (
    <a key={l} href={page ? '/' + anchor(l) : anchor(l)} onClick={() => toggle(false)}>
      {l}
    </a>
  ))
  return (
    <MotionConfig reducedMotion="user">
      <script type="application/ld+json">
        {JSON.stringify(page ? organizationLd : [softwareApplicationLd, organizationLd, faqLd(faq)])}
      </script>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header
        onKeyDown={e => {
          if (e.key === 'Escape') toggle(false)
        }}
      >
        {!reduced && <motion.div aria-hidden="true" className="progress" style={{ scaleX: scrollYProgress }} />}
        <div className="wrap">
          {brand}
          <nav className={open ? 'open' : ''}>{navigation}</nav>
          <button aria-label="Toggle theme" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
          {launch}
          <button className="menu" aria-label="Navigation" aria-expanded={open} onClick={() => toggle(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        {page ? (
          <PolicyPage page={page} />
        ) : (
          <>
            <div className="sky">
              <div className="wrap hero">
                <motion.div {...reveal()}>
                  <small>
                    <span /> Browser-based GIS toolkit
                  </small>
                  <h1>
                    Geospatial tools,
                    <br />
                    <em>all in one place.</em>
                  </h1>
                  <p>
                    Draw and measure study areas, convert files, plot data and share your map. Free to use, with no
                    account required.
                  </p>
                  <div className="actions">
                    {launch}
                    <a className="secondary" href="#use-cases">
                      Explore use cases <ArrowRight />
                    </a>
                  </div>
                </motion.div>
                <Terrain />
              </div>
            </div>
            <div className="strip">
              <div className="wrap">
                <small>Supported formats</small>
                {(
                  [
                    [FileJson, 'GeoJSON'],
                    [Globe2, 'KML'],
                    [Code2, 'WKT'],
                    [Route, 'GPX'],
                    [Table2, 'CSV'],
                  ] as const
                ).map(([Icon, label]) => (
                  <span key={label}>
                    <Icon />
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <section id="toolkit" className="wrap">
              <small>Toolkit</small>
              <h2>From raw data to a map.</h2>
              <div className="grid">
                {tools.map(([Icon, title, body], index) => (
                  <motion.article
                    key={title}
                    {...reveal(index * 0.08)}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  >
                    <Icon />
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </motion.article>
                ))}
              </div>
            </section>
            <Cases />
            <FieldGuide />
            <Formats />
            <div className="band">
              <section id="faq" className="wrap split">
                <div>
                  <small>FAQ</small>
                  <h2>Common questions</h2>
                </div>
                <div>
                  {faq.map(f => (
                    <details key={f.question}>
                      <summary>
                        {f.question}
                        <ChevronDown />
                      </summary>
                      <p>{f.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            </div>
            <motion.section {...reveal()} className="wrap end">
              <Map />
              <h2>Start with your map.</h2>
              {launch}
            </motion.section>
          </>
        )}
      </main>
      <footer>
        {!reduced && <motion.div aria-hidden="true" className="progress" style={{ scaleX: scrollYProgress }} />}
        <div className="wrap">
          {brand}
          {navigation}
        </div>
        <div className="wrap policy-footer">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <PolicyLinks current={page} />
        </div>
      </footer>
    </MotionConfig>
  )
}
export default App
