import { memo, useRef, useState } from 'react'
import { Check, Copy, Move, RotateCcw, Scan } from 'lucide-react'
import './map-demo.css'

const City = memo(function City() {
  return (
    <svg className="city" viewBox="0 0 600 360" aria-hidden="true">
      <defs>
        <pattern id="blocks" width="57" height="36" patternUnits="userSpaceOnUse">
          <rect width="57" height="36" fill="var(--road)" />
          {[1, 13, 25].map(y => (
            <g key={y}>
              <rect x="2" y={y} width="25" height="10" rx="1" fill="var(--block)" />
              <rect x="30" y={y} width="25" height="10" rx="1" fill="var(--block)" />
              <path
                d={`M5 ${y + 5}h19m9 0h19`}
                stroke="var(--road)"
                strokeWidth="4"
                strokeDasharray="4 1 7 2"
                opacity=".48"
              />
            </g>
          ))}
        </pattern>
        <pattern id="shore" href="#blocks" patternTransform="rotate(-17)" />
      </defs>
      <rect width="600" height="360" fill="url(#shore)" />
      <g transform="translate(300 180) rotate(29)">
        <path fill="var(--water)" d="M-242 -400H235L215 -74L200 25L235 132L255 400H-253L-230 95Z" />
        <path
          fill="url(#blocks)"
          d="M-104 -400H148L116 -136L129 -51L154 51L146 93L185 255L192 400H-146L-151 172L-136 15Z"
        />
        <path
          d="M-94 -300L-130 61L-137 200L-122 340M100 -270L113 -37L141 62L140 121L177 320"
          stroke="var(--road)"
          fill="none"
          strokeWidth="6"
        />
        <path
          d="M-112 -300L-134 -110L-148 54L-158 167L-148 201L-139 30Z M156 -20Q184 28 180 70L170 66Z"
          fill="var(--park)"
        />
        <path
          d="M-65 -240L-85 -36L-76 100L-40 188L23 305M-268 180H283M-133 144H169M-140 0H121M-135 -72H125"
          fill="none"
          stroke="#f7bd66"
          strokeWidth="3"
        />
        <rect x="-34" y="-135" width="68" height="270" fill="var(--park)" stroke="var(--road)" strokeWidth="3" />
        <path
          d="M-29 -56Q-12 -76 16 -61T22 -32Q2 -24 -20 -32Z M-16 46Q16 58 8 66L-22 63Z M-22 -112L-13 -124L14 -115Z"
          fill="var(--water)"
        />
        <path
          d="M-17 126Q-35 89 -14 78T-13 45Q-42 19 -18 -10T-25 -71Q-3 -90 -27 -101L-8 -130M19 -125Q-14 -98 20 -76T17 -18Q34 15 6 35T20 80L9 122ZM-34 30L34 13M-34 -87L34 -74"
          stroke="#fff"
          opacity=".75"
          strokeWidth="2"
          fill="none"
        />
        <g fill="var(--map-label)" fontSize="12" letterSpacing="1.5" textAnchor="middle" fontWeight="700">
          <text x="-89" y="-84">
            WEST SIDE
          </text>
          <text x="87" y="104">
            EAST SIDE
          </text>
          <text y="165">MIDTOWN</text>
          <text transform="translate(-184 50) rotate(-90)" fill="var(--map-label)">
            HUDSON RIVER
          </text>
        </g>
      </g>
      <text
        x="300"
        y="154"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="var(--map-label)"
        stroke="var(--road)"
        strokeWidth="4"
        paintOrder="stroke"
      >
        Central Park
      </text>
    </svg>
  )
})

const origin = { x: 300, y: 180 }
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
export default function MapDemo() {
  const [center, setCenter] = useState(origin)
  const [notice, setNotice] = useState('')
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const { x, y } = center
  // Approximate local scale around Central Park, for demonstration only.
  const lon = (u: number) => (-73.9654 + (u - 300) * 0.00018).toFixed(4)
  const lat = (v: number) => (40.7829 - (v - 180) * 0.000136).toFixed(4)
  const bounds = `[${lon(x - 116)}, ${lat(y + 81)}, ${lon(x + 116)}, ${lat(y - 81)}]`
  function move(u: number, v: number) {
    setCenter({ x: clamp(u, 126, 474), y: clamp(v, 91, 269) })
    setNotice('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(bounds)
      setNotice('Copied')
    } catch {
      setNotice('Select the coordinates to copy manually')
    }
  }
  return (
    <div className="map-demo">
      <div className="demo-head">
        <Scan /> Bounding box <span>Interactive demo</span>
        <button aria-label="Reset bounding box" title="Reset bounding box" onClick={() => move(origin.x, origin.y)}>
          <RotateCcw />
        </button>
      </div>
      <div className="demo-map">
        <City />
        <button
          className="demo-selection"
          style={{ left: x / 6 + '%', top: y / 3.6 + '%' }}
          aria-label="Move bounding box by dragging or using arrow keys"
          onKeyDown={e => {
            const offsets: Record<string, number[]> = {
              ArrowLeft: [-10, 0],
              ArrowRight: [10, 0],
              ArrowDown: [0, 10],
              ArrowUp: [0, -10],
            }
            const offset = offsets[e.key]
            if (offset) {
              e.preventDefault()
              move(x + offset[0], y + offset[1])
            }
          }}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return
            const rect = e.currentTarget.getBoundingClientRect()
            drag.current = {
              id: e.pointerId,
              x: e.clientX - rect.left - rect.width / 2,
              y: e.clientY - rect.top - rect.height / 2,
            }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e => {
            const start = drag.current
            if (!start || start.id !== e.pointerId) return
            const rect = e.currentTarget.parentElement!.getBoundingClientRect()
            move(
              ((e.clientX - rect.left - start.x) * 600) / rect.width,
              ((e.clientY - rect.top - start.y) * 360) / rect.height,
            )
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          <i />
          <i />
          <i />
          <i />
          <Move />
        </button>
      </div>
      <div className="demo-output">
        <div>
          <span aria-live="polite">{notice || 'Drag the box · Sample coordinates'}</span>
          <code>{bounds}</code>
        </div>
        <button onClick={copy} title="Copy bounds" aria-label="Copy bounds">
          {notice === 'Copied' ? <Check /> : <Copy />}
        </button>
      </div>
    </div>
  )
}
