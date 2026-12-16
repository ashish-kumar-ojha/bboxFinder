import {
  ArrowRight,
  ArrowRightLeft,
  Check,
  Clipboard,
  Copy,
  Download,
  FileCheck2,
  FileUp,
  Layers,
  UploadCloud,
  X,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'

import { convertGeoFile, detectGeoFormat, GEO_FORMATS, type GeoFormat } from '../../../utils/fileConvert'
import { download } from '../../../utils/study'
import { useLayers, addLayers, importFiles } from '../../../store/useLayers'
import { useSidebarStore } from '../../../store/useSidebarStore'
import { dataset, parseLayer, csvTable, csvPoints, type Mapping } from '../../../utils/layerData'

import { Columns } from './LayersPanel'

const accept = '.geojson,.json,.kml,.wkt,.txt,.gpx,.csv,.zip'
const tab =
  'flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-xs font-medium text-text-muted aria-pressed:bg-surface-raised aria-pressed:text-accent aria-pressed:shadow-sm'
const field = 'block w-full rounded-lg border border-border bg-bg p-2.5 text-xs text-text'
const button =
  'flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:enabled:bg-primary-dim'
const label = (id: GeoFormat) => GEO_FORMATS.find(f => f.id === id)!.label

export default function ConvertPanel() {
  const picker = useRef<HTMLInputElement>(null)
  const result = useRef<HTMLElement>(null)
  const [selectedId, setSelectedId] = useState(() => useLayers.getState().convertId)
  const selected = useLayers(s => s.layers.find(layer => layer.id === selectedId))
  const [mapping, setMapping] = useState<Mapping>()
  const [paste, setPaste] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [fileText, setFileText] = useState('')
  const [draft, setDraft] = useState('')
  const [source, setSource] = useState<GeoFormat>('geojson')
  const [target, setTarget] = useState<GeoFormat>(selected ? 'geojson' : 'kml')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  const [output, setOutput] = useState('')
  const input = paste ? draft : fileText
  const base = (selected?.name ?? (!paste ? file?.name : null) ?? 'converted').replace(/\.\w+$/, '')
  const name = base + '.' + target
  const csv = useMemo(() => {
    if (selected || source !== 'csv' || !input.trim()) return null
    try {
      return csvTable(input)
    } catch {
      return null
    }
  }, [source, selected, input])
  const disabled = busy || (!selected && !input.trim())
  function collection() {
    if (selected) return selected.data
    if (csv) return csvPoints(csv, mapping)
    if (source === 'wkt') return parseLayer(convertGeoFile(input, 'wkt', 'geojson'), 'geojson')
    return parseLayer(input, source)
  }
  function preview() {
    try {
      const data = dataset((!paste && file?.name) || 'Pasted ' + label(source), collection())
      useSidebarStore.getState().selectSection('layers')
      addLayers([data])
    } catch (e) {
      setError((e as Error).message)
    }
  }

  function reset() {
    setError('')
    setOutput('')
  }
  function chooseSource(next: GeoFormat) {
    reset()
    setMapping(undefined)
    if (next === target) setTarget(next === 'geojson' ? 'kml' : 'geojson')
    setSource(next)
  }
  function changeMode(next: boolean) {
    if (!selected && paste === next) return
    setSelectedId(null)
    useLayers.setState({ convertId: null })
    setPaste(next)
    chooseSource((next ? detectGeoFormat(draft) : detectGeoFormat(fileText, file?.name)) ?? 'geojson')
  }
  async function read(f: File) {
    if (busy) return
    reset()
    if (f.name.toLowerCase().endsWith('.zip')) {
      void importFiles([f])
      return
    }
    if (!accept.split(',').some(ext => f.name.toLowerCase().endsWith(ext))) {
      setError('Choose a GeoJSON, KML, WKT, GPX or CSV file.')
      return
    }
    setBusy(true)
    try {
      const text = await f.text()
      if (!text.trim()) throw new Error()
      setFile(f)
      setFileText(text)
      chooseSource(detectGeoFormat(text, f.name) ?? source)
    } catch {
      setError('Could not read the file. Check that it contains text and try again.')
    } finally {
      setBusy(false)
    }
  }
  function convert() {
    reset()
    try {
      const geojson = JSON.stringify(dataset(base, collection()).data)
      const data = target === 'geojson' ? geojson : convertGeoFile(geojson, 'geojson', target)
      if (!data.trim()) throw new Error('No output for this format.')
      setOutput(data)
      requestAnimationFrame(() => result.current?.scrollIntoView({ block: 'nearest' }))
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? 'Invalid JSON. Check the source format and syntax.'
          : err instanceof Error
            ? err.message
            : 'Conversion failed.',
      )
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      toast.success('Result copied')
    } catch {
      toast.error('Select the preview and copy it manually.')
    }
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3" aria-label="Conversion input">
        <div className="flex gap-1 rounded-lg border border-border bg-surface p-1">
          <button className={tab} aria-pressed={!paste && !selected} disabled={busy} onClick={() => changeMode(false)}>
            <FileUp size={15} />
            File
          </button>
          <button className={tab} aria-pressed={paste} disabled={busy} onClick={() => changeMode(true)}>
            <Clipboard size={15} />
            Paste text
          </button>
        </div>
        {selected ? (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface p-3 text-sm">
            <Layers size={16} />
            <span className="truncate">{selected.name}</span>
          </div>
        ) : paste ? (
          <textarea
            className={field + ' resize-y'}
            rows={6}
            spellCheck={false}
            value={draft}
            aria-label="Source data"
            placeholder="Paste GeoJSON, KML, WKT, GPX or CSV"
            onChange={e => {
              const text = e.target.value
              if (
                !draft.trim() ||
                (e.nativeEvent instanceof InputEvent && e.nativeEvent.inputType === 'insertFromPaste')
              )
                chooseSource(detectGeoFormat(text) ?? source)
              else reset()
              setMapping(undefined)
              setDraft(text)
            }}
          />
        ) : (
          <div
            onDragOver={e => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={e => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false)
            }}
            onDrop={e => {
              e.preventDefault()
              setDrag(false)
              if (e.dataTransfer.files.length === 1) void read(e.dataTransfer.files[0])
              else {
                reset()
                setError('Drop one file at a time.')
              }
            }}
          >
            <input
              ref={picker}
              hidden
              type="file"
              accept={accept}
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) void read(f)
                e.target.value = ''
              }}
            />
            <div
              className={`relative rounded-xl border border-dashed transition-colors ${drag ? 'border-accent bg-light-accent' : 'border-border bg-surface hover:border-accent'}`}
            >
              <button
                disabled={busy}
                className="flex w-full flex-col items-center gap-2 rounded-xl px-3 py-5 text-sm"
                onClick={() => picker.current?.click()}
              >
                {file ? (
                  <FileCheck2 className="text-secondary" size={24} />
                ) : (
                  <UploadCloud className="text-accent" size={26} />
                )}
                <span className="max-w-full truncate px-5 font-medium">
                  {busy ? 'Reading…' : file ? file.name : 'Drop a file here'}
                </span>
                <span className="text-xs text-accent">{file ? 'Choose another file' : 'Browse files'}</span>
                <span className="text-[11px] text-text-muted">
                  {file ? Math.ceil(file.size / 1024) + ' KB' : 'GeoJSON · KML · WKT · GPX · CSV · ZIP'}
                </span>
              </button>
              {file && (
                <button
                  className="absolute right-1 top-1 rounded-md p-2 text-text-muted hover:text-danger"
                  disabled={busy}
                  aria-label="Remove file"
                  onClick={() => {
                    setFile(null)
                    setFileText('')
                    reset()
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </section>
      <section className="space-y-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-1.5">
          {selected ? (
            <div className="text-xs text-text-muted">
              From<span className={field + ' mt-1.5 h-10 truncate'}>Map layer</span>
            </div>
          ) : (
            <label className="text-xs text-text-muted">
              From
              <select
                className={field + ' mt-1.5 h-10 px-1'}
                disabled={busy}
                value={source}
                onChange={e => chooseSource(e.target.value as GeoFormat)}
              >
                {GEO_FORMATS.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="grid h-10 place-items-center text-text-muted">
            <ArrowRight size={16} />
          </span>
          <label className="text-xs text-text-muted">
            To
            <select
              className={field + ' mt-1.5 h-10 px-1'}
              disabled={busy}
              value={target}
              onChange={e => {
                reset()
                setTarget(e.target.value as GeoFormat)
              }}
            >
              {GEO_FORMATS.map(f => (
                <option key={f.id} value={f.id} disabled={!selected && source === f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {csv && (
          <Columns
            table={csv}
            value={mapping ?? csv.mapping}
            onChange={v => {
              reset()
              setMapping(v)
            }}
          />
        )}
        <p className="text-xs leading-5 text-text-muted">
          Check the result before use. Some attributes and geometry types may be lost.
        </p>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
        <button className={button + ' w-full'} disabled={disabled} onClick={convert}>
          <ArrowRightLeft size={16} />
          Convert to {label(target)}
        </button>
        {!selected && (
          <button
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2 text-sm text-accent"
            onClick={preview}
          >
            <Layers size={15} />
            Preview in Layers
          </button>
        )}
      </section>
      {output && (
        <section ref={result} className="space-y-3 border-t border-border pt-4">
          <div role="status" className="flex items-center gap-2 text-sm font-medium">
            <Check className="text-secondary" size={16} />
            <span className="truncate">{name}</span>
          </div>
          <textarea aria-label="Converted data" className={field + ' resize-y'} readOnly rows={5} value={output} />
          <div className="flex gap-2">
            <button
              onClick={copy}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border text-xs hover:bg-surface"
            >
              <Copy size={14} />
              Copy
            </button>
            <button className={button + ' flex-[1.5]'} onClick={() => download(output, name)}>
              <Download size={15} />
              Download
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
