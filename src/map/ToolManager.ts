import type { MapTool } from './tools/BaseTool'

export class ToolManager {
  private activeTool: MapTool | null = null

  activate(tool: MapTool) {
    if (this.activeTool?.id === tool.id) return

    this.activeTool?.disable()
    this.activeTool = tool
    tool.enable()
  }

  deactivate() {
    this.activeTool?.disable()
    this.activeTool = null
  }

  /** Drop the active tool without calling into Terra Draw (used when the draw instance is being destroyed). */
  clearActive() {
    this.activeTool = null
  }

  getActiveTool() {
    return this.activeTool
  }
}
