import type { Unit } from './books'
import { W, type Point } from './game'
import { brush, building, label, person, tree } from './town'
import { drawItem } from './sprites'

export type Trail = {
  unit: Unit
  cards: string[]
  hidden: boolean
  lights: number
  moving: number
  won: boolean
  buddy: string
  wings: boolean
  crown: boolean
  hint: number
  bad: number
  talking: boolean
}

const ink = '#493244'
const cream = '#fff4cf'
const gold = '#ffcf4d'
const grass = ['#a7d568', '#70b858', '#368360', '#f87945', '#ae4246']
const autumn = ['#ffd17b', '#ea974c', '#aa5145', '#539ca4', '#365979']
const coast = ['#ffdc93', '#58bc8e', '#287e74', '#58b2c8', '#386b96']
const night = ['#354c78', '#557db1', '#263456', '#bf88e6', '#6d538e']

// Card centres are shared by the painter and hit testing. The river grows with the screen.
export function cardAt(p: Point, height: number) {
  if (Math.abs(p.y - (height - 45)) > 37) return -1
  return [62, 180, 298].findIndex(x => Math.abs(p.x - x) <= 54)
}
export function drawTrail(c: CanvasRenderingContext2D, h: number, frame: Trail, time: number) {
  const { unit, lights, buddy, won, cards, moving } = frame
  const b = brush(c)
  const dark = unit.theme === 'space' || unit.spot === 'cave'
  const beach = unit.spot === 'beach' || unit.spot === 'trip'
  const market = ['diner', 'market', 'shop'].includes(unit.spot)
  const colors = dark ? night : beach ? coast : market || unit.theme === 'seasons' || unit.spot === 'barn' ? autumn : grass
  const bounce = Math.round(3 * Math.sin(time / 270))
  const upper = 136
  const lower = h - 104
  const river = Math.round((upper + lower) / 2)
  const depth = Math.max(16, Math.round((lower - upper) * .38))
  b(colors[0], 0, 0, W, h)
  for (let i = 0; i < h / 3; i++) {
    const x = (i * 137) % W
    const y = i * 3
    b(i % 4 ? colors[1] : cream, x, y, 4, 3)
    if (i % 4 === 0) b(dark ? gold : '#ff8890', x + 3, y - 2, 3, 3)
  }
  b(colors[2], 0, river - depth / 2 - 6, W, depth + 12)
  b('#b0ece1', 0, river - depth / 2 - 3, W, depth + 6)
  b(dark ? '#31518b' : '#55bcd4', 0, river - depth / 2, W, depth)
  for (let i = 0; i < 18; i++) b('#a8ebee', (i * 83 + Math.floor(time / 70)) % W, river - depth / 2 + (i * 23 % depth), 13, 2)
  if (depth > 46) drawItem(c, dark ? 'moon' : beach ? 'boat' : 'fish', 125 + Math.round(76 * Math.sin(time / 2700)), river + bounce, 28)
  for (let y = upper + 60; y < lower - 35; y += 67) {
    if (Math.abs(y - river) < depth / 2 + 20) continue
    for (const x of [19, 341]) tree(c, x, y, colors, true)
  }
  for (const y of [upper, lower]) {
    b('#bb8557', 30, y - 12, 300, 25)
    b('#f5d493', 30, y - 10, 300, 20)
    for (let i = 0; i < 16; i++) b('#e6ae69', 39 + 18 * i, y + (i % 3 - 1) * 6, 7, 3)
  }
  b(ink, 269, upper, 52, lower - upper)
  for (let y = upper; y < lower; y += 10) {
    b('#94573d', 272, y, 46, 10)
    b('#f4b664', 273, y, 44, 7)
  }
  for (const x of [20, 337]) tree(c, x, 92, colors, !market)
  // Each light also changes the scenery on the opposite bank.
  for (let i = 0; i < lights; i++) {
    const x = 35 + i * 39
    const y = Math.round(river - depth / 2 - 12)
    if (unit.theme === 'colors') {
      b(['#eb5851', '#4ca8fe', '#66d55a', gold, '#fa8927', '#ff97bb'][i], 0, river - depth / 2 + i * depth / 6, 268, depth / 6)
    } else if (unit.spot === 'park' || unit.spot === 'barn') {
      drawItem(c, unit.spot === 'park' ? 'flower' : 'corn', x, y, 21)
    } else if (unit.spot === 'zoo') {
      drawItem(c, unit.words[i], x, y + bounce, 23)
    } else if (market || unit.theme === 'festival') {
      b(ink, x - 17, y - 9, 39, 2)
      for (let k = 0; k < 5; k++) b(i % 2 ? '#e75857' : gold, x - 10 + 2 * k, y - 7 + k * 3, 20 - 4 * k, 3)
    } else if (dark) drawItem(c, 'star', x, y + bounce, 16)
    else {
      b('#8e5439', x - 2, y - 13, 4, 18)
      b(ink, x - 7, y - 18, 14, 13)
      b(gold, x - 5, y - 16, 10, 9)
      b(cream, x - 2, y - 14, 4, 6)
    }
  }
  building(c, 180, colors, market ? 1 : unit.spot === 'clinic' ? 2 : 0)
  if (unit.spot === 'school') drawItem(c, 'book', 180, 30, 22)
  if (unit.theme === 'space') drawItem(c, 'rocket', 180, won ? 14 + bounce : 42, 32)
  if (unit.spot === 'mill') {
    for (let i = 0; i < 4; i++) {
      const angle = i * Math.PI / 2 + time / (won ? 310 : 1400)
      for (let j = 4; j <= 22; j += 3) b(cream, 178 + Math.cos(angle) * j, 34 + Math.sin(angle) * j, 6, 6)
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = i < 3 ? 25 + 41 * i : 253 + 41 * (i - 3)
    const y = 26 + (i % 3 === 1 ? 6 : 0)
    b(ink, x - 18, y - 18, 36, 38)
    b(i < lights ? gold : '#81615b', x - 15, y - 15, 30, 32)
    if (i < lights) {
      b(cream, x - 13, y - 13, 26, 26)
      drawItem(c, unit.words[i], x, y, 22, true)
    } else label(c, String(i + 1), x, y, 13, cream)
  }
  const route = [[48, lower], [130, lower], [212, lower], [295, lower], [295, upper], [213, upper], [131, upper]]
  for (let i = 1; i < route.length; i++) {
    const [x, y] = route[i]
    b(ink, x - 13, y - 10, 26, 21)
    b(i <= lights ? gold : '#926558', x - 10, y - 7, 20, 15)
    label(c, i <= lights ? '★' : String(i), x, y, 12, i <= lights ? ink : cream)
    if (i === lights + 1 && !moving && !frame.talking) {
      b(ink, x - 3, y - 40 + bounce, 6, 15)
      b(gold, x - 9, y - 31 + bounce, 18, 5)
      b(gold, x - 5, y - 26 + bounce, 10, 5)
    }
  }
  const a = route[lights], z = route[Math.min(lights + 1, 6)]
  const x = Math.round(a[0] + (z[0] - a[0]) * moving)
  const y = Math.round(a[1] + (z[1] - a[1]) * moving)
  person(c, { x, y }, '#e94a38', moving || won ? bounce : 0)
  if (frame.crown) {
    b(ink, x - 12, y - 54, 24, 9)
    b(gold, x - 10, y - 54, 20, 7)
    for (const dx of [-10, -2, 6]) b(gold, x + dx, y - 58, 4, 6)
    b('#ed5646', x - 2, y - 52, 4, 4)
  }
  if (buddy) {
    const py = y - (frame.wings ? 25 : 7) + bounce
    if (frame.wings) {
      for (const dx of [-1, 1]) {
        b('#a1e4fb', x - 31 + dx * 12, py - 5, 10, 8)
        b(cream, x - 31 + dx * 15, py - 9 - bounce, 10, 6)
      }
    }
    drawItem(c, buddy, x - 26, py, 23)
  }
  if (frame.talking || won) {
    person(c, { x: 63, y: upper }, '#617ed0', bounce, 'bunny')
    person(c, { x: 248, y: upper - 14 }, '#41a878', -bounce, market ? 'cook' : 'cat')
  }
  if (won || moving) {
    for (let i = 0; i < 28; i++) {
      const k = (i * 17 + Math.floor(time / 16)) % 95
      b([cream, '#ff8e79', gold][i % 3], (won ? 180 : x) + Math.sin(i * 3) * k * (won ? 1.9 : .5), (won ? 116 : y) - k, 5, 5)
    }
  }
  // The waterfront is the only active target during a hunt or a bridge repair.
  b('#83513d', 0, h - 78, W, 78)
  for (let i = 0; i < 6; i++) b('#b57850', 0, h - 75 + i * 13, W, 11)
  if (!cards.length) {
    unit.words.forEach((word, i) => {
      const cx = 35 + i * 58
      b(ink, cx - 23, h - 62, 46, 46)
      b(i < lights ? '#fff0bc' : '#e8b575', cx - 20, h - 59, 40, 40)
      drawItem(c, word, cx, h - 44, 25, true)
      label(c, word, cx, h - 23, Math.min(11, 76 / word.length), ink)
    })
    return
  }
  cards.forEach((text, i) => {
    const cx = 62 + i * 118 + (i === frame.bad ? bounce * 2 : 0)
    const cy = h - 45 + (i === frame.hint ? bounce - 3 : 0)
    b(ink, cx - 54, cy - 31, 108, 68)
    b(i === frame.bad ? '#ff7656' : i === frame.hint ? '#ffb632' : '#eaa55d', cx - 51, cy - 28, 102, 61)
    b(i === frame.hint ? '#ffe483' : cream, cx - 48, cy - 25, 96, 53)
    if (frame.hidden) {
      b('#397c81', cx - 47, cy - 24, 94, 51)
      label(c, '?', cx, cy + 2, 28, cream)
      return
    }
    const whole = unit.words.includes(text)
    if (whole) drawItem(c, text, cx, cy - 8, 28, true)
    label(c, text, cx, cy + (whole ? 16 : 0), whole ? Math.min(16, 143 / text.length) : 25, ink)
  })
}
