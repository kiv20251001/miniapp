import { getCurrentInstance, ref } from 'vue'
import { boat, chestsAt, crateHomes, fallingStar, flagAt, hazardsAt, lootAt, millWheel, nearest, pads, stones, switches, type Crate, type Mover, type Spark } from './arcade'
import { actors, townWorld, type Frame } from './town'
import { canBuild, stroll, start, W, H, WORLD_W, WORLD_H, type Point } from './game'

type Canvas = {
  width: number
  height: number
  getContext(type: '2d'): CanvasRenderingContext2D
}

type ArcadeEvent = { kind: 'hit' | 'loot' | 'swing' | 'chest' | 'combo' | 'pad' | 'push' | 'switch' | 'flag' | 'catch' | 'locked' | 'boat' | 'mill'; id: string; word: string }
type MapState = Omit<Frame, 'time' | 'feet' | 'moving' | 'target' | 'arcade'> & { roaming?: boolean }
type Finger = { x?: number; y?: number; clientX?: number; clientY?: number }
function local(p: Finger) {
  return { x: p.clientX ?? p.x ?? 0, y: p.clientY ?? p.y ?? 0 }
}

export function useMap(state: () => MapState, tap: (p: Point) => void) {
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
  let hear: ((event: ArcadeEvent) => void) | undefined
  let hopUntil = 0
  let shieldUntil = 0
  let paceUntil = 0
  let hurtUntil = 0
  let swingUntil = 0
  const stun: Record<string, { until: number; x: number; y: number }> = {}
  const taken: Record<string, number> = {}
  const opened: Record<string, number> = {}
  const bonus: { until: number; item: Mover }[] = []
  const sparks: Spark[] = []
  const crates: Crate[] = crateHomes.map(crate => ({ ...crate }))
  const lit: Record<string, boolean> = {}
  let road = 0
  let roadAt = 0
  let dashUntil = 0
  let dashReady = 0
  let calmUntil = 0
  let magnetUntil = 0
  let combo = 0
  let stepAt = 0
  let dodging = false
  let hasKey = false
  let caughtFall = 0
  let caughtFlag = 0
  let millReady = 0
  const padReady: Record<string, number> = {}
  let viewH = H
  let layoutWidth = W
  let canvas: Canvas | undefined
  let revision = 0
  let pan: Point | undefined
  let drag: { origin: Point; cam: Point; moved: boolean } | undefined
  const browsing = ref(false)
  const overview = ref(false)
  function atlasScale() { return Math.min(W / WORLD_W, viewH / WORLD_H) }
  function center() {
    pan = drag = undefined
    browsing.value = overview.value = false
  }
  function cancelWalk() {
    path = []
    boost = false
    arrival = undefined
  }

  function unlocked() {
    return hasKey || switches.every(item => lit[item.id])
  }

  function tick() {
    clearTimeout(timer)
    timer = undefined
    if (!ctx || paused || disposed) return
    const time = Date.now()
    const dt = Math.min(65, time - last)
    if (!roadAt) roadAt = time
    road += (time < calmUntil ? 0.35 : 1) * Math.min(80, time - roadAt)
    roadAt = time
    const quick = time < paceUntil || time < dashUntil
    const speed = dt * (boost ? 0.9 : time < dashUntil ? 0.72 : quick ? 0.55 : 0.34)
    last = time
    const hazards = hazardsAt(road, stun, time)
    const loot = [...lootAt(time, taken), ...bonus.filter(drop => drop.until > time).map(drop => drop.item)]
    const boxes = chestsAt(time, opened, unlocked())
    const fall = fallingStar(time)
    const flag = flagAt(time)
    const roaming = state().roaming !== false && !overview.value && !pan
    // 带路与交互行走不能被路障打断，否则已经选中的任务会无声取消。
    const safe = !!arrival || time < hopUntil || time < shieldUntil || time < hurtUntil || time < dashUntil
    const close = nearest(hazards.filter(item => !item.stunned), feet.x, feet.y, 42)
    if (roaming && close && (time < hopUntil || time < dashUntil)) dodging = true
    if (roaming && dodging && !close && time >= hurtUntil) {
      dodging = false
      combo += 1
      sparks.push({ x: feet.x, y: feet.y - 20, born: time, kind: 'spark' })
      hear?.({ kind: 'combo', id: String(combo), word: '' })
    }
    if (roaming && path.length && !safe) {
      const bump = nearest(hazards.filter(item => !item.stunned), feet.x, feet.y, 26)
      if (bump) {
        const away = Math.hypot(feet.x - bump.x, feet.y - bump.y) || 1
        feet = {
          x: Math.min(WORLD_W - 40, Math.max(40, feet.x + (feet.x - bump.x) / away * 36)),
          y: Math.min(WORLD_H - 36, Math.max(72, feet.y + (feet.y - bump.y) / away * 28)),
        }
        cancelWalk()
        hurtUntil = time + 1200
        combo = 0
        dodging = false
        sparks.push({ x: bump.x, y: bump.y, born: time, kind: 'burst' })
        hear?.({ kind: 'hit', id: bump.id, word: bump.word })
      }
    }
    if (roaming) {
      const reach = time < magnetUntil ? 78 : 24
      const gift = nearest(loot, feet.x, feet.y, reach)
      if (gift) {
        if (gift.id.startsWith('drop')) {
          const index = bonus.findIndex(drop => drop.item.id === gift.id)
          if (index >= 0) bonus.splice(index, 1)
        } else taken[gift.id] = time
        if (gift.id === 'shield') shieldUntil = time + 7000
        if (gift.id === 'boots') paceUntil = time + 8000
        if (gift.id === 'magnet') magnetUntil = time + 9000
        if (gift.id === 'key') hasKey = true
        sparks.push({ x: gift.x, y: gift.y, born: time, kind: 'spark' })
        hear?.({ kind: 'loot', id: gift.id, word: gift.word })
      }
      const pad = nearest([...pads, ...stones], feet.x, feet.y, 22)
      if (pad && time >= hopUntil && time >= (padReady[pad.id] || 0)) {
        padReady[pad.id] = time + 1400
        hopUntil = time + 700
        sparks.push({ x: pad.x, y: pad.y, born: time, kind: 'dust' })
        hear?.({ kind: 'pad', id: pad.id, word: '' })
      }
      if (fall && time - caughtFall > 9000 && Math.hypot(fall.x - feet.x, fall.y - feet.y) <= 28) {
        caughtFall = time
        sparks.push({ x: fall.x, y: fall.y, born: time, kind: 'spark' })
        hear?.({ kind: 'catch', id: 'fall', word: 'star' })
      }
      if (flag && time - caughtFlag > 22000 && Math.hypot(flag.x - feet.x, flag.y - feet.y) <= 28) {
        caughtFlag = time
        sparks.push({ x: flag.x, y: flag.y, born: time, kind: 'spark' })
        hear?.({ kind: 'flag', id: 'flag', word: 'flag' })
      }
      for (const item of switches) {
        const on = crates.some(crate => Math.hypot(crate.x - item.x, crate.y - item.y) <= 22)
        if (on && !lit[item.id]) {
          lit[item.id] = true
          bonus.push({
            until: time + 8000,
            item: { id: `drop-${item.id}-${time}`, word: 'star', x: item.x, y: Math.min(WORLD_H - 40, item.y + 24), stunned: false },
          })
          sparks.push({ x: item.x, y: item.y, born: time, kind: 'spark' })
          hear?.({ kind: 'switch', id: item.id, word: '' })
        }
        if (!on) lit[item.id] = false
      }
    }
    while (sparks.length && time - sparks[0].born > 520) sparks.shift()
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
        if (time - stepAt > 280) {
          stepAt = time
          sparks.push({ x: feet.x, y: feet.y + 6, born: time, kind: 'dust' })
        }
      }
    }
    const frame = state()
    const cam = camera()
    ctx.clearRect(0, 0, W, viewH)
    ctx.save()
    if (overview.value) {
      const scale = atlasScale()
      ctx.translate((W - WORLD_W * scale) / 2, (viewH - WORLD_H * scale) / 2)
      ctx.scale(scale, scale)
    } else ctx.translate(-cam.x, -cam.y)
    townWorld(ctx)
    if (frame.constructing) {
      const blocks = frame.builds || []
      ctx.fillStyle = '#fff7b699'
      for (let y = Math.ceil(cam.y / 48) * 48; y < cam.y + viewH; y += 48) {
        for (let x = Math.ceil(cam.x / 48) * 48; x < cam.x + W; x += 48) {
          if (canBuild({ x, y }, blocks)) ctx.fillRect(x - 12, y - 12, 24, 24)
        }
      }
    }
    actors(ctx, {
      ...frame,
      overview: overview.value,
      feet: { x: feet.x, y: feet.y - (time < hopUntil ? 16 : 0) },
      moving: !!path.length || time < hopUntil,
      target: path[path.length - 1],
      time,
      arcade: {
        hazards, loot, chests: boxes, fx: sparks.filter(spark => time - spark.born <= 520),
        swing: swingUntil, hop: hopUntil, shield: shieldUntil, dash: dashUntil, magnet: magnetUntil, combo,
        pads: [...pads, ...stones], crates, switches: switches.map(item => ({ ...item, lit: !!lit[item.id] })),
        boat, mill: millWheel,
        fall: fall && time - caughtFall > 9000 ? fall : null,
        flag: flag && time - caughtFlag > 22000 ? flag : null,
        key: hasKey,
        unlocked: unlocked(),
      },
    })
    ctx.restore()
    const field = frame.field
    if (field && !frame.mark && roaming && !frame.constructing) {
      const targets = field.spots.filter(s => !field.collected.includes(s.index))
      const nearestSpot = nearest(targets, feet.x, feet.y, WORLD_W + WORLD_H)
      const target = field.ready ? field.host : nearestSpot
      if (target) {
        const dx = target.x - cam.x - W / 2
        const dy = target.y - cam.y - viewH / 2
        const factor = Math.max(Math.abs(dx) / (W / 2 - 18), Math.abs(dy) / (viewH / 2 - 18))
        if (factor > 1) {
          ctx.save()
          ctx.translate(W / 2 + dx / factor, viewH / 2 + dy / factor)
          ctx.rotate(Math.atan2(dy, dx))
          for (let i = 0; i < 5; i++) {
            ctx.fillStyle = '#4a3341'
            ctx.fillRect(-10 + i * 4, -13 + i * 2, 7, 26 - 4 * i)
            ctx.fillStyle = '#ffd257'
            ctx.fillRect(-8 + i * 4, -10 + i * 2, 4, 20 - 4 * i)
          }
          ctx.restore()
        }
      }
    }
    timer = setTimeout(tick, path.length || roaming ? 40 : 155)
  }

  function bind() {
    const request = ++revision
    uni.createSelectorQuery().in(proxy).select('#town').fields({ node: true, size: true }, () => {}).exec(res => {
      if (disposed || request !== revision) return
      const node = res[0]?.node as Canvas | undefined
      failed.value = !node
      if (!node) return
      const { width, height } = res[0]
      if (!width || !height) return
      layoutWidth = width
      const nextH = W * height / width
      if (canvas === node && viewH === nextH) return
      canvas = node
      viewH = nextH
      const scale = Math.min(2, uni.getWindowInfo?.().pixelRatio || 2)
      node.width = Math.round(W * scale)
      node.height = Math.round(viewH * scale)
      ctx = node.getContext('2d')
      ctx.scale(node.width / W, node.height / viewH)
      tick()
    })
  }

  function startPan(e: { touches: ArrayLike<Finger> }) {
    const p = e.touches[0]
    drag = p && !overview.value && state().roaming ? { origin: local(p), cam: camera(), moved: false } : undefined
  }
  function movePan(e: { touches: ArrayLike<Finger> }) {
    if (!drag || !e.touches[0] || !state().roaming) return
    const p = local(e.touches[0])
    const dx = drag.origin.x - p.x
    const dy = drag.origin.y - p.y
    if (!drag.moved && Math.hypot(dx, dy) < 7) return
    if (!drag.moved) cancelWalk()
    drag.moved = browsing.value = true
    pan = { x: drag.cam.x + dx * W / layoutWidth, y: drag.cam.y + dy * W / layoutWidth }
  }
  // 微信 CanvasTouch 提供相对画布的 x/y；部分环境上报标准 Touch 的 clientX/Y。
  function touch(e: { changedTouches: ArrayLike<Finger> }) {
    const moved = drag?.moved
    drag = undefined
    if (moved) return
    const p = e.changedTouches[0]
    if (!p) return
    const level = state().level
    const cam = camera()
    const wide = overview.value
    uni.createSelectorQuery().in(proxy).select('#town').boundingClientRect(rect => {
      if (paused || disposed || !rect || Array.isArray(rect) || level !== state().level) return
      if (!rect.width || !rect.height) return
      const x = p.clientX != null ? p.clientX - (rect.left ?? 0) : p.x
      const y = p.clientY != null ? p.clientY - (rect.top ?? 0) : p.y
      if (x != null && y != null) {
        if (wide !== overview.value) return
        const u = x * W / rect.width, v = y * viewH / rect.height
        if (!wide) tap({ x: u + cam.x, y: v + cam.y })
        else {
          const at = { x: (u - W / 2) / atlasScale() + WORLD_W / 2, y: (v - viewH / 2) / atlasScale() + WORLD_H / 2 }
          if (at.x >= 0 && at.x <= WORLD_W && at.y >= 0 && at.y <= WORLD_H) walk(at)
        }
      }
    }).exec()
  }

  function camera() {
    return {
      x: Math.min(WORLD_W - W, Math.max(0, pan?.x ?? feet.x - W / 2)),
      y: Math.max(0, Math.min(WORLD_H - viewH, pan?.y ?? feet.y - viewH / 2)),
    }
  }
  function walk(to: Point, done?: () => void) {
    center()
    boost = false
    path = stroll(feet, to)
    arrival = done
    tick()
  }
  function ride(stops: Point[], done?: () => void) {
    center()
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
    center()
    feet = { ...start }
    path = []
    boost = false
    arrival = undefined
    tick()
  }
  function pause() { paused = true; clearTimeout(timer) }
  function resume() { paused = false; tick() }
  function hop() {
    const time = Date.now()
    hopUntil = time + 700
    sparks.push({ x: feet.x, y: feet.y, born: time, kind: 'dust' })
    tick()
  }
  function shield(ms: number) { shieldUntil = Date.now() + ms }
  function dash() {
    const time = Date.now()
    if (time < dashReady) return false
    dashUntil = time + 900
    dashReady = time + 2800
    sparks.push({ x: feet.x, y: feet.y, born: time, kind: 'dust' })
    tick()
    return true
  }
  function whistle() {
    calmUntil = Date.now() + 5000
    tick()
  }
  function swing() {
    const time = Date.now()
    swingUntil = time + 280
    const hazards = hazardsAt(road, stun, time)
    const hit = nearest(hazards.filter(item => !item.stunned), feet.x, feet.y, 78)
    if (hit) {
      stun[hit.id] = { until: time + 4200, x: hit.x, y: hit.y }
      bonus.push({
        until: time + 8000,
        item: { id: `drop-${hit.id}-${time}`, word: 'star', x: hit.x, y: Math.min(WORLD_H - 40, hit.y + 22), stunned: false },
      })
      sparks.push({ x: hit.x, y: hit.y, born: time, kind: 'burst' })
      hear?.({ kind: 'swing', id: hit.id, word: hit.word })
    }
    tick()
    return !!hit
  }
  function openChest(id: string) {
    const time = Date.now()
    if (id === 'chest-lock' && !unlocked()) {
      hear?.({ kind: 'locked', id, word: '' })
      return false
    }
    const box = chestsAt(time, opened, unlocked()).find(chest => chest.id === id)
    if (!box) return false
    opened[id] = time
    if (id === 'chest-lock') hasKey = false
    sparks.push({ x: box.x, y: box.y, born: time, kind: 'spark' })
    hear?.({ kind: 'chest', id, word: 'star' })
    tick()
    return true
  }
  function rideBoat() {
    if (Math.hypot(feet.x - boat.x, feet.y - boat.y) > 64) return false
    ride([{ x: 1360, y: 280 }, { x: 1360, y: 560 }, { x: 1320, y: 430 }])
    hear?.({ kind: 'boat', id: 'boat', word: 'boat' })
    return true
  }
  function spinMill() {
    const time = Date.now()
    if (Math.hypot(feet.x - millWheel.x, feet.y - millWheel.y) > 64) return false
    if (time < millReady) return false
    millReady = time + 12000
    bonus.push({
      until: time + 8000,
      item: { id: `drop-mill-${time}`, word: 'star', x: millWheel.x, y: Math.min(WORLD_H - 40, millWheel.y + 28), stunned: false },
    })
    sparks.push({ x: millWheel.x, y: millWheel.y, born: time, kind: 'spark' })
    hear?.({ kind: 'mill', id: 'mill', word: 'mill' })
    tick()
    return true
  }
  function pushCrate(id: string) {
    const crate = crates.find(item => item.id === id)
    if (!crate) return false
    if (Math.hypot(crate.x - feet.x, crate.y - feet.y) > 56) return false
    // 两个箱子与开关共用一条水平轨道；从下方接近时也能把箱子推上开关。
    const pad = switches[crates.indexOf(crate)]
    if (lit[pad.id]) return false
    crate.x += Math.sign(pad.x - crate.x) * Math.min(40, Math.abs(pad.x - crate.x))
    sparks.push({ x: crate.x, y: crate.y, born: Date.now(), kind: 'dust' })
    hear?.({ kind: 'push', id, word: '' })
    tick()
    return true
  }
  function listen(fn: (event: ArcadeEvent) => void) { hear = fn }
  function aim(p: Point) {
    const time = Date.now()
    const hazard = nearest(hazardsAt(road, stun, time).filter(item => !item.stunned), p.x, p.y, 28)
    if (hazard) return { kind: 'hazard' as const, id: hazard.id, x: hazard.x, y: hazard.y }
    const loot = [...lootAt(time, taken), ...bonus.filter(drop => drop.until > time).map(drop => drop.item)]
    const gift = nearest(loot, p.x, p.y, 28)
    if (gift) return { kind: 'loot' as const, id: gift.id, x: gift.x, y: gift.y }
    const box = nearest(chestsAt(time, opened, unlocked()), p.x, p.y, 28)
    if (box) return { kind: 'chest' as const, id: box.id, x: box.x, y: box.y }
    const crate = nearest(crates, p.x, p.y, 28)
    if (crate) return { kind: 'crate' as const, id: crate.id, x: crate.x, y: crate.y }
    if (Math.hypot(boat.x - p.x, boat.y - p.y) <= 28) return { kind: 'boat' as const, id: boat.id, x: boat.x, y: boat.y }
    if (Math.hypot(millWheel.x - p.x, millWheel.y - p.y) <= 32) return { kind: 'mill' as const, id: millWheel.id, x: millWheel.x, y: millWheel.y }
    const flag = flagAt(time)
    if (flag && time - caughtFlag > 22000 && Math.hypot(flag.x - p.x, flag.y - p.y) <= 28) {
      return { kind: 'flag' as const, id: flag.id, x: flag.x, y: flag.y }
    }
  }
  function dispose() { pause(); disposed = true; canvas = ctx = undefined; arrival = undefined }
  return { bind, touch, failed, walk, ride, reset, pause, resume, dispose, hop, swing, shield, dash, whistle, openChest, pushCrate, rideBoat, spinMill, listen, aim,
    startPan, movePan, center, browsing, overview, cancelWalk, position: () => ({ ...feet }) }
}
