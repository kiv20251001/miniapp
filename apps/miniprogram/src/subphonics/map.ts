import { getCurrentInstance, ref } from 'vue'
import { actors, townWorld, type Frame } from './town'
import { stroll, start, W, H, WORLD_W, WORLD_H, type Point } from './game'

type Canvas = {
  width: number
  height: number
  getContext(type: '2d'): CanvasRenderingContext2D
}

export function useMap(state: () => Pick<Frame, 'level' | 'visit' | 'selected' | 'hints' | 'focus' | 'helped' | 'gone' | 'calm' | 'builds' | 'house' | 'grown' | 'crops' | 'pond' | 'pets' | 'pal' | 'mark' | 'targetId' | 'seen' | 'menu' | 'pantry' | 'picnic' | 'riding' | 'fishing' | 'joy' | 'album' | 'ranks' | 'leap'>, tap: (p: Point) => void) {
  const proxy = getCurrentInstance()!.proxy!
  const failed = ref(false)
  let ctx: CanvasRenderingContext2D | undefined
  let feet = { ...start }
  let path: Point[] = []
  let arrival: (() => void) | undefined
  let boost = false
  let paused = false
  let disposed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let last = 0

  function tick() {
    clearTimeout(timer)
    timer = undefined
    if (!ctx || paused || disposed) return
    const time = Date.now()
    const speed = Math.min(65, time - last) * (boost ? 0.9 : 0.34)
    last = time
    if (path.length) {
      const dx = path[0].x - feet.x
      const dy = path[0].y - feet.y
      const distance = Math.hypot(dx, dy)
      if (distance <= speed) {
        feet = path.shift()!
        if (!path.length) {
          const done = arrival
          arrival = undefined
          done?.()
          if (timer) return // 到门口时可能已经切到下一站并重启绘制
        }
      } else {
        feet.x += dx * speed / distance
        feet.y += dy * speed / distance
      }
    }
    const frame = state()
    const cam = camera()
    ctx.clearRect(0, 0, W, H)
    ctx.save()
    ctx.translate(-cam.x, -cam.y)
    townWorld(ctx)
    actors(ctx, { ...frame, feet, moving: !!path.length, target: path[path.length - 1], time })
    ctx.restore()
    timer = setTimeout(tick, path.length ? 33 : 155)
  }

  function bind() {
    uni.createSelectorQuery().in(proxy).select('#town').fields({ node: true, size: true }, () => {}).exec(res => {
      if (disposed) return
      const node = res[0]?.node as Canvas | undefined
      failed.value = !node
      if (!node) return
      const scale = Math.min(2, uni.getWindowInfo?.().pixelRatio || 2)
      node.width = W * scale
      node.height = H * scale
      ctx = node.getContext('2d')
      ctx.scale(scale, scale)
      tick()
    })
  }

  // 微信 CanvasTouch 提供相对画布的 x/y；部分环境上报标准 Touch 的 clientX/Y。
  function touch(e: { changedTouches: ArrayLike<{ x?: number; y?: number; clientX?: number; clientY?: number }> }) {
    const p = e.changedTouches[0]
    if (!p) return
    const level = state().level
    uni.createSelectorQuery().in(proxy).select('#town').boundingClientRect(rect => {
      if (paused || disposed || !rect || Array.isArray(rect) || level !== state().level) return
      if (!rect.width || !rect.height) return
      const x = p.clientX != null ? p.clientX - (rect.left ?? 0) : p.x
      const y = p.clientY != null ? p.clientY - (rect.top ?? 0) : p.y
      if (x != null && y != null) {
        const cam = camera()
        tap({ x: x * W / rect.width + cam.x, y: y * H / rect.height + cam.y })
      }
    }).exec()
  }

  function camera() {
    return {
      x: Math.min(WORLD_W - W, Math.max(0, feet.x - W / 2)),
      y: Math.min(WORLD_H - H, Math.max(0, feet.y - H / 2)),
    }
  }
  function walk(to: Point, done?: () => void) {
    boost = false
    path = stroll(feet, to)
    arrival = done
    tick()
  }
  function ride(stops: Point[], done?: () => void) {
    boost = true
    let cursor = { ...feet }
    path = stops.map(stop => {
      const next = stroll(cursor, stop)[0]
      cursor = next
      return next
    })
    arrival = () => { boost = false; done?.() }
    tick()
  }
  function reset() {
    feet = { ...start }
    path = []
    boost = false
    arrival = undefined
    tick()
  }
  function pause() { paused = true; clearTimeout(timer) }
  function resume() { paused = false; tick() }
  function dispose() { pause(); disposed = true; ctx = undefined; arrival = undefined }
  return { bind, touch, failed, walk, ride, reset, pause, resume, dispose }
}
