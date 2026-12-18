import { FileCode2 } from 'lucide-react'

import { useAppStore } from '../store/useAppStore'
import { BBOX_FORMATS, type BBoxFormatId } from '../utils/bbox'
import type { OriginalFormat } from '../utils/study'

import { field } from './sidebar/panels/StudyEditor'
export default function ShapeFormat({ geometry }: { geometry: boolean }) {
  const format = useAppStore(s => s.format)
  const originalFormat = useAppStore(s => s.originalFormat)
  const setFormat = useAppStore(s => s.setFormat)
  const setOriginalFormat = useAppStore(s => s.setOriginalFormat)
  return (
    <label className="block text-xs text-text-muted">
      <FileCode2 size={14} className="mr-1 inline" />
      Format
      {geometry ? (
        <select
          aria-label="Format"
          className={field + ' mt-1'}
          value={originalFormat}
          onChange={e => setOriginalFormat(e.target.value as OriginalFormat)}
        >
          <option value="geojson">GeoJSON</option>
          <option value="wkt">WKT</option>
          <option value="csv">CSV vertices</option>
        </select>
      ) : (
        <select
          aria-label="Format"
          className={field + ' mt-1'}
          value={format}
          onChange={e => setFormat(e.target.value as BBoxFormatId)}
        >
          {BBOX_FORMATS.map(f => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      )}
    </label>
  )
}
