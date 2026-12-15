import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

import { site } from '../config/site'
import './field-guide.css'

const guides = [
  {
    topic: 'Map bounds',
    status: 'Available',
    title: 'Frame a flood survey',
    body: 'Search for a river crossing, press R and click opposite corners of the survey area. Copy the four bounds into an imagery catalog to search just that region.',
    tip: 'The default order is west, south, east, north.',
    alt: 'A rectangle encloses a bridge and the river on either side.',
    href: '#formats',
    action: 'Compare outputs',
  },
  {
    topic: 'Study areas',
    status: 'Available',
    title: 'Return to the same field',
    body: 'Trace a field with P or paste known bounds. Check area and perimeter, then save locally or copy a project link for the next survey.',
    tip: 'Export the original polygon to keep the field’s irregular edges.',
    alt: 'A six-sided field boundary follows the crops, with its vertices marked.',
    href: site.appUrl,
    action: 'Draw a study area',
  },
  {
    topic: 'GIS data quality',
    status: 'Planned',
    title: 'Find misplaced survey points',
    body: 'A station appears offshore. A combined file preview and conversion tool would help you check coordinate order and projection, flag invalid geometry and review what an export would lose.',
    tip: 'Today, convert the file to GeoJSON and inspect it in Plot.',
    alt: 'A misplaced observation in the water is redirected to a station on land.',
    href: '/stations.csv',
    action: 'Download sample CSV',
  },
  {
    topic: 'Spatial analysis',
    status: 'Planned',
    title: 'Plan a forest sampling grid',
    body: 'Start with an administrative boundary, simplify it with a comparison preview and exclude a buffer around streams. Generate evenly spaced sample points inside the remaining area.',
    tip: 'Planned Earth Engine, Python and SQL examples would carry the selection into an analysis.',
    alt: 'A regular grid of sample points avoids the stream corridor.',
  },
  {
    topic: 'Teaching & research',
    status: 'Planned',
    title: 'Repeat a classroom exercise',
    body: 'An instructor could send a shared study area with an interactive lesson. Students would measure the same site and return a PDF showing the map and results for comparison.',
    tip: 'Today, use Save, open or share to send the starting area.',
    alt: 'A map assignment and a matching illustrated report show the same site.',
  },
  {
    topic: 'Remote sensing',
    status: 'Exploring',
    title: 'Size a mountain imagery job',
    body: 'Estimate pixel counts before choosing satellite scenes, then inspect terrain along a transect with an elevation profile.',
    tip: 'Other ideas include exploring map tiles and spatial indexes, and processing multiple areas in a batch.',
    alt: 'A satellite looks down on a ridge above a matching elevation profile.',
  },
] as const

const blue = '#1557cd'
const ink = '#133465'
const green = '#22886b'
function Scene({ index }: { index: number }) {
  const reduce = useReducedMotion()
  const trace = reduce
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, amount: 0.5 },
        transition: { duration: 1.6, ease: 'easeInOut' as const },
      }
  return (
    <svg
      className="scene"
      viewBox="0 0 360 168"
      role="img"
      aria-label={guides[index].alt}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {index === 0 && (
        <>
          <rect width="360" height="168" fill="#d6efdc" />
          <path d="M0 0H90L54 80L0 70M360 90L280 128L300 168H360" fill="#a4d9ac" />
          <path d="M225 -20C250 57 93 78 145 190" stroke="#71c6f6" strokeWidth="46" fill="none" />
          <path
            d="M-10 134L104 80L269 87L370 26M47 -10L104 80L77 178M269 87L330 175"
            fill="none"
            stroke="white"
            strokeWidth="11"
          />
          <path d="M135 81L219 85" stroke={ink} strokeWidth="17" />
          <path d="M135 81L219 85" stroke="#fff" strokeWidth="9" />
          <motion.path {...trace} d="M76 30H283V137H76Z" stroke={blue} strokeWidth="3" fill="#1560ec13" />
          {[76, 283].map(x =>
            [30, 137].map(y => (
              <rect key={x + y} x={x - 5} y={y - 5} width="10" height="10" fill="white" stroke={blue} strokeWidth="3" />
            )),
          )}
        </>
      )}
      {index === 1 && (
        <>
          <rect width="360" height="168" fill="#fff0bf" />
          <path d="M-5 0H161L52 168H0M200 0H360V168H290Z" fill="#bade96" />
          <path d="M-10 42L367 134M45 175L161 -5M304 175L201 -8" stroke="white" strokeWidth="9" />
          <path d="M67 88L130 24L239 44L278 103L196 147L113 133Z" fill="#65cda5" stroke={ink} strokeWidth="3" />
          {[0, 1, 2, 3, 4].map(i => (
            <path key={i} d={`M${155 + i * 20} ${45 + i * 4}l-38 65`} stroke={green} strokeWidth="7" />
          ))}
          {[
            [67, 88],
            [130, 24],
            [239, 44],
            [278, 103],
            [196, 147],
            [113, 133],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6" fill="#fff" stroke={ink} strokeWidth="3" />
          ))}
        </>
      )}
      {index === 2 && (
        <>
          <rect width="360" height="168" fill="#a6ddff" />
          <path d="M0 0H160Q120 70 197 105T248 168H0Z" fill="#dcf3db" />
          <path d="M0 58H118V168M54 0V168M0 124H179" stroke="#fff" strokeWidth="11" fill="none" />
          {[54, 118].map(x => (
            <circle key={x} cx={x} cy="124" r="7" fill={green} stroke="white" strokeWidth="3" />
          ))}
          <path d="M260 94Q218 8 118 58" fill="none" stroke={ink} strokeDasharray="5 7" strokeWidth="3" />
          <circle cx="260" cy="94" r="16" fill="#c54131" />
          <path d="M254 88l12 12m0 -12l-12 12" stroke="white" strokeWidth="3" />
          <circle cx="118" cy="58" r="16" fill={green} />
          <path d="M110 58l6 6 11 -13" stroke="white" strokeWidth="3" fill="none" />
        </>
      )}
      {index === 3 && (
        <>
          <rect width="360" height="168" fill="#ddf3eb" />
          <path d="M0 20L185 0L290 110L252 168H48Z" fill="#a6dfbb" />
          <path d="M288 -10L191 81L152 178" stroke="white" strokeWidth="51" opacity=".65" fill="none" />
          <path d="M288 -10L191 81L152 178" stroke="#53b9ec" strokeWidth="15" fill="none" />
          {Array.from({ length: 36 }, (_, n) => {
            const x = 36 + (n % 9) * 36,
              y = 30 + Math.floor(n / 9) * 36
            return (
              <g key={n}>
                <path d={`M${x - 12} ${y}h24m-12 -12v24`} stroke="#51887a" opacity=".4" />
                {Math.abs(x - (y < 81 ? 277 - y : 224 - y * 0.4)) > 36 && (
                  <motion.circle
                    cx={x}
                    cy={y}
                    r="6"
                    fill={blue}
                    stroke="white"
                    strokeWidth="2"
                    initial={reduce ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: n * 0.033 }}
                  />
                )}
              </g>
            )
          })}
        </>
      )}
      {index === 4 && (
        <>
          <rect width="360" height="168" fill="#e3e6ff" />
          <g fill="#fff" stroke={ink} strokeWidth="3">
            <rect x="44" y="29" width="114" height="110" rx="8" />
            <rect x="208" y="15" width="108" height="138" rx="8" />
          </g>
          {[0, 1].map(i => (
            <g key={i} transform={i ? 'translate(216 26) scale(.7)' : 'translate(30 9)'}>
              <path d="M30 30H112V117H30Z" fill="#bce8cf" />
              <path d="M30 50L112 100" stroke="white" strokeWidth="10" />
              <path d="M41 74L70 43L98 71L85 107H53Z" fill="#6c9eff99" stroke={blue} strokeWidth="3" />
            </g>
          ))}
          <path d="M171 83h24l-9 -9m9 9l-9 9M225 121h72m-72 12h45" fill="none" stroke={ink} strokeWidth="4" />
        </>
      )}
      {index === 5 && (
        <>
          <rect width="360" height="168" fill="#d8eeff" />
          <circle cx="291" cy="40" r="22" fill="#ffca69" />
          <path d="M0 105L78 60L123 79L200 16L290 90L360 65V168H0Z" fill="#749bdb" />
          <path d="M158 51L200 16L243 51L214 43L201 55L182 44Z" fill="white" />
          <path d="M0 105L78 87L123 101L200 74L290 98L360 90V168H0Z" fill={ink} />
          <path d="M75 35L115 98H20Z" fill="#fff9" />
          <g transform="translate(75 30) rotate(20)" fill={blue}>
            <rect x="-44" y="-10" width="88" height="20" rx="3" />
            <rect x="-14" y="-15" width="28" height="30" rx="4" fill="white" stroke={ink} strokeWidth="3" />
            <path d="M-30 -10V10M30 -10V10" stroke="white" />
          </g>
          <motion.path
            {...trace}
            d="M14 150L78 127L123 139L200 106L290 146L346 133"
            fill="none"
            stroke="#65ebda"
            strokeWidth="4"
          />
        </>
      )}
    </svg>
  )
}

export default function FieldGuide() {
  return (
    <section id="roadmap" className="wrap">
      <small>Product roadmap</small>
      <h2>Six ways to work with a map</h2>
      <p>
        Try the available workflows today. Planned tools are on our roadmap, and we’re still evaluating the ideas marked
        Exploring.
      </p>
      <div className="guides">
        {guides.map((guide, index) => (
          <article key={guide.topic}>
            <Scene index={index} />
            <div className="guide-copy">
              <div>
                <strong>{guide.topic}</strong>
                <span data-status={guide.status}>{guide.status}</span>
              </div>
              <h3>{guide.title}</h3>
              <p>{guide.body}</p>
              <p>{guide.tip}</p>
              {'href' in guide && (
                <a href={guide.href} download={guide.href.endsWith('.csv')}>
                  {guide.action}
                  <ArrowRight />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
