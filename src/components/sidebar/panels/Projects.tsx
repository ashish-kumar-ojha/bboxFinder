import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

import { useSidebarStore } from '../../../store/useSidebarStore'
import { useAppStore } from '../../../store/useAppStore'
import { mapController } from '../../../map/MapController'
import { loadAreas } from '../../../map/drawStoreSync'
import { readProject, download, projectLink, type Project } from '../../../utils/study'

import { action, field, primary } from './StudyEditor'

const key = 'geoenvelope-project:'
function names() {
  try {
    return Object.keys(localStorage)
      .filter(k => k.startsWith(key))
      .map(k => k.slice(key.length))
      .sort()
  } catch {
    return []
  }
}
function shared() {
  if (!location.hash.startsWith('#study=')) return null
  try {
    return readProject(decodeURIComponent(location.hash.slice(7)))
  } catch {
    return 'invalid' as const
  }
}

function Preview({ project, onClose, ready }: { ready: boolean; project: Project; onClose: () => void }) {
  const [west, south, east, north] = project.areas.reduce<number[]>(
    ([w, s, e, n], a) =>
      a.ring.reduce(
        ([x, y, z, t], [lng, lat]) => [Math.min(x, lng), Math.min(y, lat), Math.max(z, lng), Math.max(t, lat)],
        [w, s, e, n],
      ),
    [180, 90, -180, -90],
  )
  return (
    <div className="space-y-2 rounded-lg bg-surface p-3">
      <p className="break-all">
        Preview · {project.name} · {project.areas.length} areas
      </p>
      <svg
        className="h-24 w-full text-accent"
        viewBox={[west, -north, east - west, north - south].join(' ')}
        aria-label="Study area outlines"
        role="img"
      >
        {project.areas.map((a, i) => (
          <polygon
            key={i}
            points={a.ring.map(([x, y]) => x + ',' + -y).join(' ')}
            fill="currentColor"
            fillOpacity=".2"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <p>
        West {west}, south {south}, east {east}, north {north}
      </p>
      <p>Opening replaces current drawings. Use Undo to restore them.</p>
      <button
        disabled={!ready}
        title={ready ? undefined : 'Waiting for map'}
        className={primary + ' disabled:opacity-50'}
        onClick={() => {
          try {
            loadAreas(project.areas)
            mapController.getMap()?.fitBounds(
              [
                [west, south],
                [east, north],
              ],
              { maxZoom: 20, padding: 50 },
            )
            onClose()
            useSidebarStore.getState().selectSection('draw')
          } catch {
            toast.error('Could not open project. Check geometry or wait for the map.')
          }
        }}
      >
        Open project
      </button>{' '}
      <button className={action} onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}

export default function Projects({ ready }: { ready: boolean }) {
  const [name, setName] = useState('')
  const [saved, setSaved] = useState(names)
  const [preview, setPreview] = useState(shared)
  useEffect(() => {
    const read = () => setPreview(shared())
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  const shapes = useAppStore(s => s.shapes)
  function close() {
    setPreview(null)
    if (location.hash.startsWith('#study=')) history.replaceState(null, '', location.pathname + location.search)
  }
  async function perform(fn: () => void | Promise<void>) {
    try {
      await fn()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Project unavailable')
    }
  }
  function current() {
    if (!shapes.length) throw new Error('Draw an area first')
    return readProject(
      JSON.stringify({
        version: 1,
        name: name.trim() || 'Study area',
        areas: shapes.map(({ mode, ring, name }) => ({ mode, ring, name })),
      }),
    )
  }
  return (
    <div className="space-y-2 text-xs">
      {preview === 'invalid' ? (
        <p role="alert">
          Invalid share link. <button onClick={close}>Dismiss</button>
        </p>
      ) : (
        preview && <Preview ready={ready} project={preview} onClose={close} />
      )}
      <section>
        <p className="mb-3 font-medium">
          {shapes.length
            ? `${shapes.length} drawn area${shapes.length === 1 ? '' : 's'} · includes hidden areas`
            : 'Draw an area in BBox to save a project.'}
        </p>
        <div className="space-y-2">
          <input
            className={field}
            placeholder="Project name"
            aria-label="Project name"
            maxLength={80}
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <fieldset disabled={!shapes.length} className="flex flex-wrap gap-1 disabled:opacity-50">
            <button
              className={primary}
              onClick={() =>
                perform(() => {
                  const p = current()
                  if (localStorage.getItem(key + p.name) && !confirm('Replace saved project ' + p.name + '?')) return
                  localStorage.setItem(key + p.name, JSON.stringify(p))
                  setSaved(names())
                  toast.success('Saved on this device')
                })
              }
            >
              Save locally
            </button>
            <button
              className={action}
              onClick={() =>
                perform(async () => {
                  await navigator.clipboard.writeText(projectLink(current(), location.href))
                  toast.success('Project link copied')
                })
              }
            >
              Copy link
            </button>
            <button
              className={action}
              onClick={() =>
                perform(() => {
                  const p = current()
                  download(JSON.stringify(p), p.name + '.geodock.json')
                })
              }
            >
              Download project
            </button>
          </fieldset>
          <p className="text-text-muted">Links include coordinates. Use files for large projects (up to 5 MB).</p>
          <label className="block">
            Preview project file
            <input
              className="mt-1 w-full"
              type="file"
              accept=".json"
              onChange={e => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (f)
                  void perform(async () => {
                    if (f.size > 5000000) throw new Error('File exceeds 5 MB')
                    setPreview(readProject(await f.text()))
                  })
              }}
            />
          </label>
          {saved.map(n => (
            <div className="flex items-center justify-between gap-2" key={n}>
              <button
                className="truncate text-accent"
                onClick={() =>
                  perform(() => {
                    setPreview(readProject(localStorage.getItem(key + n) || ''))
                  })
                }
              >
                Preview {n}
              </button>
              <button
                aria-label={'Delete project ' + n}
                className="text-danger"
                onClick={() =>
                  perform(() => {
                    if (confirm('Delete saved project ' + n + '?')) {
                      localStorage.removeItem(key + n)
                      setSaved(names())
                    }
                  })
                }
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
