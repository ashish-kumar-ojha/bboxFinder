import { create } from 'zustand'

import { dataset, csvTable, parseLayer, shapefiles, type Dataset, type Table } from '../utils/layerData'
import { detectGeoFormat } from '../utils/fileConvert'

import { useSidebarStore } from './useSidebarStore'

export type Layer = Dataset & { id: string; visible: boolean; color: string }
type Pending = { id: string; name: string; table: Table }
interface Layers {
  layers: Layer[]
  pending: Pending[]
  errors: string[]
  loading: number
  convertId: string | null
  focus: string[]
}
export const useLayers = create<Layers>(() => ({
  layers: [],
  pending: [],
  errors: [],
  loading: 0,
  convertId: null,
  focus: [],
}))
const colors = ['#579dff', '#1ab9a6', '#f1944b', '#ae8bfd', '#de6088']
let sequence = 0
export function addLayers(items: Dataset[]) {
  if (!items.length) return
  const added = items.map(item => ({
    ...item,
    id: 'import-' + ++sequence,
    visible: true,
    color: colors[(sequence - 1) % colors.length],
  }))
  useLayers.setState(state => ({ layers: [...added, ...state.layers], focus: added.map(l => l.id) }))
}
export function zoomLayer(id: string) {
  useLayers.setState(s => ({ focus: [id], layers: s.layers.map(l => (l.id === id ? { ...l, visible: true } : l)) }))
}
export function importFiles(files: File[]) {
  useSidebarStore.getState().selectSection('layers')
  useLayers.setState(s => ({ loading: s.loading + 1, errors: [] }))
  return readFiles(files).finally(() => useLayers.setState(s => ({ loading: s.loading - 1 })))
}
async function readFiles(files: File[]) {
  const loaded: Dataset[] = []
  for (const file of files) {
    try {
      if (file.size > 32 * 1024 * 1024) throw new Error('File exceeds 32 MB.')
      if (/\.zip$/i.test(file.name)) {
        loaded.push(...(await shapefiles(file)))
        continue
      }
      const text = await file.text()
      const format = detectGeoFormat(text, file.name)
      if (!format || format === 'wkt') throw new Error('Choose GeoJSON, CSV, KML, GPX or a zipped shapefile.')
      if (format === 'csv') {
        const table = csvTable(text)
        useLayers.setState(s => ({ pending: [...s.pending, { id: crypto.randomUUID(), name: file.name, table }] }))
      } else loaded.push(dataset(file.name, parseLayer(text, format)))
    } catch (err) {
      useLayers.setState(s => ({
        errors: [...s.errors, file.name + ' · ' + (err instanceof Error ? err.message : 'Import failed')],
      }))
    }
  }
  addLayers(loaded)
}
