import { getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { W } from './game'
import { cardAt, drawTrail, type Trail } from './trail'

type Canvas = { width: number; height: number; getContext(type: '2d'): CanvasRenderingContext2D }
type Touch = { x?: number; y?: number; clientX?: number; clientY?: number }

export function useTrail(active: () => boolean, frame: () => Trail, pick: (index: number) => void) {
  const proxy = getCurrentInstance()!.proxy!
  const failed = ref(false)
  let canvas: Canvas | undefined
  let ctx: CanvasRenderingContext2D | undefined
  let height = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending: ReturnType<typeof setTimeout> | undefined
  let revision = 0

  function draw() {
    clearTimeout(timer)
    if (!ctx || !active()) return
    const state = frame()
    drawTrail(ctx, height, state, Date.now())
    timer = setTimeout(draw, state.moving ? 32 : 95)
  }
  function measure() {
    if (!active()) return
    const id = ++revision
    uni.createSelectorQuery().in(proxy).select('#album').fields({ node: true, size: true }, () => {}).exec(res => {
      if (id !== revision || !active()) return
      const node = res[0]?.node as Canvas | undefined
      const { width: w, height: h } = res[0] || {}
      failed.value = !node || !w || !h
      if (!node || !w || !h) return
      // Keep pixels square even when the dialogue wraps or an extra row of tiles appears.
      const scale = Math.min(2, uni.getWindowInfo().pixelRatio || 1)
      const next = W * h / w
      if (node !== canvas || next !== height) {
        canvas = node
        height = next
        node.width = Math.round(W * scale)
        node.height = Math.round(height * scale)
        ctx = node.getContext('2d')
        ctx.scale(node.width / W, node.height / height)
      }
      draw()
    })
  }
  function resize() {
    clearTimeout(pending)
    nextTick(() => {
      if (!active()) return
      measure()
      // WeChat may still have the previous native canvas size on the first setData.
      clearTimeout(pending)
      pending = setTimeout(measure, 120)
    })
  }
  function stop() {
    revision++
    clearTimeout(timer)
    clearTimeout(pending)
    canvas = ctx = undefined
  }
  function touch(e: { changedTouches: ArrayLike<Touch> }) {
    const p = e.changedTouches[0]
    if (!p || !active() || !ctx) return
    const cards = frame().cards
    uni.createSelectorQuery().in(proxy).select('#album').boundingClientRect(rect => {
      if (!active() || !ctx || !rect || Array.isArray(rect) || !rect.width || !rect.height) return
      const current = frame().cards
      if (cards.length !== current.length || (cards.length && cards !== current)) return
      const x = p.clientX == null ? p.x : p.clientX - (rect.left ?? 0)
      const y = p.clientY == null ? p.y : p.clientY - (rect.top ?? 0)
      if (x == null || y == null) return
      const at = { x: x * W / rect.width, y: y * height / rect.height }
      if (cards.length) pick(cardAt(at, height))
      else if (at.y >= height - 78) pick(Math.min(5, Math.floor(at.x / 60)))
    }).exec()
  }
  watch(active, enabled => enabled ? resize() : stop())
  onMounted(() => { uni.onWindowResize(resize); resize() })
  onBeforeUnmount(() => { uni.offWindowResize(resize); stop() })
  return { failed, resize, touch, draw }
}
