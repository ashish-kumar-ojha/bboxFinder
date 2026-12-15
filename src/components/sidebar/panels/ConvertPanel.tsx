import {
  ArrowRight,
  ArrowRightLeft,
  Check,
  Clipboard,
  Copy,
  Download,
  FileCheck2,
  FileUp,
  UploadCloud,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'react-hot-toast'

import { convertGeoFile, detectGeoFormat, GEO_FORMATS, type GeoFormat } from '../../../utils/fileConvert'
import { download } from '../../../utils/study'

const accept = '.geojson,.json,.kml,.wkt,.txt,.gpx,.csv'
const tab =
  'flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-xs font-medium text-text-muted aria-pressed:bg-surface-raised aria-pressed:text-accent aria-pressed:shadow-sm'
const field = 'block w-full rounded-lg border border-border bg-bg p-2.5 text-xs text-text'
const button =
  'flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:enabled:bg-primary-dim'
const label = (id: GeoFormat) => GEO_FORMATS.find(f => f.id === id)!.label

export default function ConvertPanel() {
  const picker = useRef<HTMLInputElement>(null)
  const result = useRef<HTMLElement>(null)
  const [paste, setPaste] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [fileText, setFileText] = useState('')
  const [draft, setDraft] = useState('')
  const [source, setSource] = useState<GeoFormat>('geojson')
  const [target, setTarget] = useState<GeoFormat>('kml')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  const [output, setOutput] = useState('')
  const input = paste ? draft : fileText
  const name = ((!paste && file?.name.replace(/\.[^.]+$/, '')) || 'converted') + '.' + target

  function reset() {
    setError('')
    setOutput('')
  }
  function chooseSource(next: GeoFormat) {
    reset()
    if (next === target) setTarget(next === 'geojson' ? 'kml' : 'geojson')
    setSource(next)
  }
  function changeMode(next: boolean) {
    if (paste === next) return
    setPaste(next)
    chooseSource((next ? detectGeoFormat(draft) : detectGeoFormat(fileText, file?.name)) ?? 'geojson')
  }
  async function read(f: File) {
    if (busy) return
    reset()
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
      const data = convertGeoFile(input, source, target)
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
          <button className={tab} aria-pressed={!paste} disabled={busy} onClick={() => changeMode(false)}>
            <FileUp size={15} />
            File
          </button>
          <button className={tab} aria-pressed={paste} disabled={busy} onClick={() => changeMode(true)}>
            <Clipboard size={15} />
            Paste text
          </button>
        </div>
        {paste ? (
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
                  {file ? Math.ceil(file.size / 1024) + ' KB' : 'GeoJSON · KML · WKT · GPX · CSV'}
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
                <option key={f.id} value={f.id} disabled={source === f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-xs leading-5 text-text-muted">
          Check the result before use. Some attributes and geometry types may be lost.
        </p>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
        <button className={button + ' w-full'} disabled={!input.trim() || busy} onClick={convert}>
          <ArrowRightLeft size={16} />
          Convert to {label(target)}
        </button>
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
