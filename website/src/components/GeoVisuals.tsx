import { useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  Code2,
  FileJson,
  Globe2,
  Layers,
  MapPinned,
  PenTool,
  Route,
  Ruler,
  Share2,
  Table2,
} from 'lucide-react'
import { motion } from 'framer-motion'

import { site } from '../config/site'

// Natural Earth 1:110m land via world-atlas, projected once with d3-geo.
import earth from './earth.json'
import './geo-visuals.css'

const satellites = [
  [300, 32, ArrowLeftRight, 'Convert', '#conversion'],
  [89, 122, PenTool, 'Draw', '#toolkit'],
  [511, 122, Ruler, 'Measure', '#toolkit'],
  [89, 338, Layers, 'Plot data', '#use-cases'],
  [511, 338, Share2, 'Share', '#roadmap'],
  [300, 428, MapPinned, 'Export', '#formats'],
] as const

export function ToolGlobe() {
  return (
    <div className="tool-globe" role="group" aria-label="Explore GeoDock tools">
      <svg className="planet" viewBox="0 0 600 460" aria-hidden="true">
        <defs>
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
        <g fill="none" stroke="currentColor">
          <circle cx="300" cy="230" r="164" opacity=".28" strokeDasharray="2 5" />
          <ellipse cx="300" cy="230" rx="245" ry="191" opacity=".22" />
          <ellipse cx="300" cy="230" rx="272" ry="114" transform="rotate(-20 300 230)" opacity=".28" />
          <g className="orbit">
            <circle cx="300" cy="66" r="5" fill="currentColor" />
            <circle cx="300" cy="394" r="4" fill="#22c4bc" stroke="none" />
          </g>
          {satellites.map(([x, y, , label]) => (
            <path key={label} className="connection" d={`M${x} ${y}L300 230`} strokeWidth="2" strokeDasharray="5 6" />
          ))}
        </g>
        <circle cx="300" cy="230" r="151" fill="none" stroke="currentColor" opacity=".2" />
        <circle cx="300" cy="230" r="145" fill="url(#ocean)" />
        <path d={earth.grid} fill="none" stroke="white" strokeOpacity=".24" strokeWidth=".8" />
        <path d={earth.land} fill="url(#continents)" />
        <path d={earth.land} mask="url(#halftone)" fill="#074e82" opacity=".26" />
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
      </svg>
      {satellites.map(([x, y, Icon, label, href]) => (
        <a className="tool-node" key={label} href={href} style={{ left: x / 6 + '%', top: y / 4.6 + '%' }}>
          <Icon />
          {label}
        </a>
      ))}
    </div>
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
