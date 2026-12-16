import { ArrowRightLeft, Eye, EyeOff, Focus, Trash2, UploadCloud } from 'lucide-react'
import { useRef, useState } from 'react'

import { useLayers, addLayers, zoomLayer, importFiles, type Layer } from '../../../store/useLayers'
import { useSidebarStore } from '../../../store/useSidebarStore'
import { csvPoints, dataset, type Mapping, type Table } from '../../../utils/layerData'

import PanelHeader from './PanelHeader'

const icon = 'grid size-9 place-items-center rounded-lg text-text-muted hover:bg-light-accent hover:text-accent'
const action = 'rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white'

export function Columns({ table, value, onChange }: { table: Table; value: Mapping; onChange: (v: Mapping) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(['x', 'y'] as const).map(axis => (
        <label className="min-w-0 text-xs" key={axis}>
          {axis === 'x' ? 'Longitude (X)' : 'Latitude (Y)'}
          <select
            className="mt-1 block h-10 w-full rounded-lg border border-border bg-bg px-1"
            value={value[axis]}
            onChange={e => onChange({ ...value, [axis]: Number(e.target.value) })}
          >
            <option value={-1}>Choose…</option>
            {table.headers.map((h, i) => (
              <option key={h} value={i}>
                {h}
              </option>
            ))}
          </select>
          <span className="mt-1 block truncate text-text-muted">{table.rows[0][value[axis]]}</span>
        </label>
      ))}
    </div>
  )
}

function CsvImport({ name, table }: { name: string; table: Table }) {
  const [mapping, setMapping] = useState(table.mapping)
  const [error, setError] = useState('')
  const dismiss = () => useLayers.setState(s => ({ pending: s.pending.filter(p => p.table !== table) }))
  return (
    <section className="space-y-3 rounded-xl border border-border bg-surface p-3">
      <h3 className="truncate text-sm font-medium">{name}</h3>
      <p className="text-xs text-text-muted">{table.rows.length} rows · First row preview</p>
      <Columns
        table={table}
        value={mapping}
        onChange={v => {
          setError('')
          setMapping(v)
        }}
      />
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <button
        className={action}
        onClick={() => {
          try {
            const data = dataset(name, csvPoints(table, mapping))
            dismiss()
            addLayers([data])
          } catch (e) {
            setError((e as Error).message)
          }
        }}
      >
        Add points
      </button>
      <button className="ml-3 text-xs" onClick={dismiss}>
        Cancel
      </button>
    </section>
  )
}

function LayerCard({ layer }: { layer: Layer }) {
  const {
    name,
    id,
    visible,
    bounds,
    types,
    data: { features },
  } = layer
  const [row, setRow] = useState(0)
  const attrs = Object.entries(features[row].properties ?? {})
  return (
    <article className="rounded-xl border border-border bg-surface p-3 text-xs">
      <div className="flex items-center gap-2">
        <span className="size-3 shrink-0 rounded-full" style={{ background: layer.color }} />
        <h3 className="min-w-0 flex-1 break-all text-sm font-semibold">{name}</h3>
        <button
          className={icon}
          aria-label={(visible ? 'Hide ' : 'Show ') + name}
          onClick={() =>
            useLayers.setState(s => ({ layers: s.layers.map(l => (l === layer ? { ...l, visible: !visible } : l)) }))
          }
        >
          {visible ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>
      <p className="text-text-muted">
        {features.length} {features.length === 1 ? 'feature' : 'features'} · {types.join(', ')}
      </p>
      <div className="my-2 flex items-center gap-2">
        <button className="flex items-center gap-1 py-2 text-accent" onClick={() => zoomLayer(id)}>
          <Focus size={15} />
          Zoom
        </button>
        <button
          className="flex items-center gap-1 py-2 text-accent"
          onClick={() => {
            useLayers.setState({ convertId: id })
            useSidebarStore.getState().selectSection('convert')
          }}
        >
          <ArrowRightLeft size={15} />
          Convert
        </button>
        <button
          aria-label={'Remove ' + name}
          className={icon + ' ml-auto hover:text-danger'}
          onClick={() =>
            useLayers.setState(s => ({
              layers: s.layers.filter(l => l.id !== id),
              convertId: s.convertId === id ? null : s.convertId,
            }))
          }
        >
          <Trash2 size={15} />
        </button>
      </div>
      <details className="border-t border-border pt-2">
        <summary className="cursor-pointer font-medium">Bounds &amp; attributes</summary>
        <dl className="my-3 grid grid-cols-2 gap-2 text-text-muted">
          {bounds.map((n, i) => (
            <div key={i}>
              <dt>{['West', 'South', 'East', 'North'][i]}</dt>
              <dd className="break-all font-mono text-text">{n}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between border-y border-border py-2">
          <button disabled={!row} onClick={() => setRow(row - 1)}>
            Previous
          </button>
          <span>
            {row + 1} / {features.length}
          </span>
          <button disabled={row === features.length - 1} onClick={() => setRow(row + 1)}>
            Next
          </button>
        </div>
        <dl className="mt-2 space-y-2">
          {attrs.map(([key, v]) => (
            <div key={key} className="grid grid-cols-[2fr_3fr] gap-2 break-all">
              <dt className="text-text-muted">{key}</dt>
              <dd>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd>
            </div>
          ))}
        </dl>
        {!attrs.length && <p>No attributes</p>}
      </details>
    </article>
  )
}

export default function LayersPanel() {
  const picker = useRef<HTMLInputElement>(null)
  const { layers, pending, errors, loading } = useLayers()
  const [drag, setDrag] = useState(false)
  return (
    <div className="space-y-3">
      <input
        hidden
        multiple
        ref={picker}
        type="file"
        accept=".geojson,.json,.csv,.kml,.gpx,.zip"
        onChange={e => {
          if (e.target.files?.length) void importFiles(Array.from(e.target.files))
          e.target.value = ''
        }}
      />
      <button
        onClick={() => picker.current?.click()}
        onDragOver={e => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => {
          e.preventDefault()
          setDrag(false)
          void importFiles(Array.from(e.dataTransfer.files))
        }}
        className={
          'flex w-full flex-col items-center gap-2 rounded-xl border border-dashed py-5 text-sm ' +
          (drag ? 'border-accent bg-light-accent' : 'border-border bg-surface hover:border-accent')
        }
      >
        <UploadCloud size={24} className="text-accent" />
        {loading ? 'Reading files…' : 'Drop files or browse'}
        <span className="text-xs text-text-muted">GeoJSON · CSV · KML · GPX · SHP.zip</span>
      </button>
      {errors.map((e, i) => (
        <p role="alert" key={i} className="break-all text-xs text-danger">
          {e}
        </p>
      ))}
      {pending.map(p => (
        <CsvImport key={p.id} {...p} />
      ))}
      <PanelHeader title="Map layers" count={layers.length} />
      {layers.map(layer => (
        <LayerCard key={layer.id} layer={layer} />
      ))}
      {!layers.length && (
        <p className="text-xs leading-5 text-text-muted">
          You can also drop files directly onto the map. Include the DBF and PRJ with zipped shapefiles. Without a PRJ,
          coordinates must be WGS 84.
        </p>
      )}
    </div>
  )
}
