/** 小程序 canvas 节点。分包之间不能互相引用，所以各 3D 分包各留一份。 */
export type CanvasNode = {
  width: number
  height: number
  getContext(type: string, attrs?: Record<string, unknown>): any
  requestAnimationFrame(callback: (time: number) => void): number
  cancelAnimationFrame(id: number): void
  [key: string]: any
}

export type TouchPoint = { x: number; y: number }
