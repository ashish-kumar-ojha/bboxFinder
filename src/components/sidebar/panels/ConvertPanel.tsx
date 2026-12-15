import { useRef, useState } from 'react'
import { Copy, Download, UploadCloud } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { convertGeoFile, detectGeoFormat, GEO_FORMATS, type GeoFormat } from '../../../utils/fileConvert'
import { onSuccessSound } from '../../../utils/feedback_sounds'

import PanelHeader from './PanelHeader'

const selectClass =
  'w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-sm text-text outline-none focus:border-primary/50'

const ConvertPanel = () => {
  const fileRef = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<GeoFormat>('geojson')
  const [target, setTarget] = useState<GeoFormat>('kml')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [filename, setFilename] = useState('converted')

  const runConvert = (text: string, from: GeoFormat, to: GeoFormat) => {
    try {
      setOutput(convertGeoFile(text, from, to))
    } catch (err) {
      setOutput('')
      toast.error(err instanceof Error ? err.message : 'Could not convert file')
    }
  }

  const onFile = async (file: File) => {
    const text = await file.text()
    const detected = detectGeoFormat(text, file.name) ?? source
    const base = file.name.replace(/\.[^.]+$/, '') || 'converted'
    setFilename(base)
    setSource(detected)
    setInput(text)
    const nextTarget = detected === target ? (detected === 'geojson' ? 'kml' : 'geojson') : target
    if (nextTarget !== target) setTarget(nextTarget)
    runConvert(text, detected, nextTarget)
  }

  const copyOutput = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      toast.success('Converted file copied')
      onSuccessSound()
    } catch {
      toast.error('Copy failed')
    }
  }

  const downloadOutput = () => {
    if (!output) return
    const ext = GEO_FORMATS.find(format => format.id === target)?.ext ?? 'txt'
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}.${ext}`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <PanelHeader title="File formats" />
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-text-muted">
            From
            <select
              value={source}
              onChange={event => setSource(event.target.value as GeoFormat)}
              className={`${selectClass} mt-1`}
            >
              {GEO_FORMATS.map(format => (
                <option key={format.id} value={format.id}>
                  {format.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-text-muted">
            To
            <select
              value={target}
              onChange={event => setTarget(event.target.value as GeoFormat)}
              className={`${selectClass} mt-1`}
            >
              {GEO_FORMATS.map(format => (
                <option key={format.id} value={format.id}>
                  {format.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".geojson,.json,.kml,.wkt,.txt,.gpx,.csv"
          className="hidden"
          onChange={event => {
            const file = event.target.files?.[0]
            if (file) void onFile(file)
            event.target.value = ''
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full rounded-lg border border-dashed border-border bg-surface/40 px-3 py-3 text-sm text-text-muted transition-colors hover:border-primary/40 hover:text-text"
        >
          <UploadCloud className="mx-auto mb-2 text-accent" size={24} />
          Choose a file
        </button>
        <textarea
          aria-label="Source data"
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="Or paste GeoJSON, KML, WKT, GPX, or CSV"
          rows={6}
          className="w-full resize-y rounded-lg border border-border bg-bg px-3 py-2 text-xs text-text outline-none placeholder:text-text-muted focus:border-primary/50"
        />
        <button
          type="button"
          onClick={() => runConvert(input, source, target)}
          className="w-full rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dim"
        >
          Convert
        </button>
      </section>

      {output && (
        <section className="space-y-2">
          <PanelHeader
            title="Result"
            action={
              <span className="flex gap-1">
                <button
                  type="button"
                  onClick={() => void copyOutput()}
                  className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-primary"
                  aria-label="Copy result"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={downloadOutput}
                  className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-primary"
                  aria-label="Download result"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </span>
            }
          />
          <textarea
            readOnly
            aria-label="Converted data"
            value={output}
            rows={8}
            className="w-full resize-y rounded-lg border border-border bg-bg px-3 py-2 text-xs text-text outline-none"
          />
        </section>
      )}
    </div>
  )
}

export default ConvertPanel
