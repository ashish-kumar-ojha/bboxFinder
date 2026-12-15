import { useAppStore, type DrawToolId } from '../store/useAppStore'

import { createTools } from './tools'
import { ToolManager } from './ToolManager'
import { mapController } from './MapController'

const toolManager = new ToolManager()
let tools: ReturnType<typeof createTools> | null = null
let initPromise: Promise<void> | null = null
let runtimeGeneration = 0

function waitForDraw(timeoutMs = 15000): Promise<void> {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const tick = () => {
      try {
        mapController.getDraw()
        resolve()
      } catch {
        if (Date.now() - start > timeoutMs) {
          reject(new Error('TerraDraw init timed out'))
          return
        }
        setTimeout(tick, 50)
      }
    }
    tick()
  })
}

/** Drop tool bindings — call whenever TerraDraw is destroyed/recreated. */
export function resetToolRuntime() {
  runtimeGeneration += 1
  // Do not call tool.disable(): it talks to a Terra Draw instance we are about to stop.
  toolManager.clearActive()
  tools = null
  initPromise = null
}

export async function ensureToolsReady() {
  if (tools) return

  const generation = runtimeGeneration
  if (!initPromise) {
    initPromise = waitForDraw()
      .then(() => {
        // A newer reset happened while we were waiting — don't bind stale tools.
        if (generation !== runtimeGeneration) return
        tools = createTools()
      })
      .catch(err => {
        if (generation === runtimeGeneration) initPromise = null
        throw err
      })
  }

  await initPromise

  // If reset won the race, retry against the new draw instance.
  if (!tools) {
    initPromise = null
    await ensureToolsReady()
  }
}

export function activateDrawTool(toolId: Exclude<DrawToolId, null>, { toggleOff = true } = {}) {
  if (!tools) return false

  const current = useAppStore.getState().activeTool
  if (toggleOff && current === toolId) {
    toolManager.deactivate()
    useAppStore.getState().setActiveTool(null)
    try {
      mapController.getDraw().setMode('select')
    } catch {
      // ignore
    }
    return true
  }

  try {
    toolManager.activate(tools[toolId])
    useAppStore.getState().setActiveTool(toolId)
    return true
  } catch (err) {
    console.error('Failed to activate draw tool', err)
    return false
  }
}

export function deactivateDrawTool() {
  toolManager.deactivate()
  useAppStore.getState().setActiveTool(null)
  try {
    mapController.getDraw().setMode('select')
  } catch {
    // draw not ready
  }
}

export function getToolManager() {
  return toolManager
}
