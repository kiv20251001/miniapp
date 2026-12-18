import { drawItem } from './sprites'
import { badgeAt, critters, critterAt, freshPal, gate, goal, goodsOf, hostAt, houseCap, jobOf, lookOf, menuAt, neighbors, nodes, palHome, palHungry, palMood, palStage, petSlots, placeBy, playOf, plotAt, plotCount, propOf, rankCost, rideAt, RIPE_MS, ripe, sceneOf, spots, yardHouse, yardPet, yardWater, W, H, WORLD_W, WORLD_H, type Block, type Crop, type Look, type Pal, type Point, type Visit } from './game'
import { stops } from './lessons'

type Pen = CanvasRenderingContext2D
const ink = '#51394a'
const sun = '#ffcf54'
const light = '#fff7d8'
const shade = '#33534444'
const palettes = [
  ['#acd963', '#82c761', '#38865c', '#f2704b', '#b34342'],
  ['#8ad6a0', '#58bc8e', '#287e74', '#348bae', '#38568c'],
  ['#f0c16a', '#e89e51', '#b85540', '#b06797', '#744475'],
  ['#92bdd1', '#6aa4bc', '#4b609b', '#745fbe', '#53447a'],
]

function brush(c: Pen) {
  return (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
}

function label(c: Pen, str: string, x: number, y: number, size: number, color: string) {
  c.fillStyle = color
  c.font = `bold ${size}px sans-serif`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(str, x, y)
}

function tree(c: Pen, x: number, y: number, colors: string[], pine: boolean) {
  const b = brush(c)
  const [, mid, dark] = colors
  b(shade, x - 16, y - 3, 34, 6)
  b('#72433a', x - 4, y - 18, 9, 18)
  b('#bc7544', x - 3, y - 17, 3, 16)
  for (let i = 0; i < 3; i++) {
    const r = (pine ? 20 : 23) - i * (pine ? 5 : 4)
    const t = y - 24 - 11 * i
    b(dark, x - r, t, r * 2, 12)
    b(dark, x - r + 5, t - 6, r * 2 - 10, 22)
    b(mid, x - r + 2, t, r * 2 - 8, 8)
    b(mid, x - r + 6, t - 5, r * 2 - 14, 14)
    b(colors[0], x - r + 6, t - 3, 6, 5)
  }
  if (!pine) {
    b('#ff8855', x + 7, y - 36, 5, 6)
    b('#ffde75', x - 12, y - 24, 5, 5)
  }
}

function building(c: Pen, x: number, colors: string[], variant: number) {
  const b = brush(c)
  const roof = colors[3]
  const tile = colors[4]
  b(shade, x - 45, 66, 94, 13)
  b(ink, x - 38, 34, 76, 39)
  b('#ffdf9e', x - 35, 37, 70, 31)
  b('#e7a36a', x - 35, 39, 70, 9)
  b(ink, x - 11, 49, 22, 24)
  b('#96523e', x - 8, 51, 16, 21)
  b(sun, x + 2, 60, 4, 4)
  for (const dx of [-25, 25]) {
    b(ink, x + dx - 7, 49, 14, 15)
    b('#9ce0f0', x + dx - 5, 51, 10, 11)
    b('#fff6be', x + dx - 1, 51, 2, 11)
    b('#fff6be', x + dx - 5, 55, 10, 2)
    b('#b25547', x + dx - 9, 63, 18, 4)
  }
  if (variant === 1) {
    for (let k = 0; k < 8; k++) {
      const dx = x - 44 + 11 * k
      b(ink, dx, 17, 11, 29)
      b(k % 2 ? roof : light, dx, 20, 11, 17)
      b(k % 2 ? tile : '#f9c970', dx + 1, 37, 9, 6)
    }
  } else {
    b(ink, x + 16, 3, 14, 21)
    b('#d58f66', x + 19, 6, 8, 18)
    for (let i = 0; i < 5; i++) {
      const w = (variant === 0 ? 23 : 9) + (variant === 0 ? 5 : 9) * i
      b(ink, x - w, 6 + i * 7, w * 2, 11)
      b(tile, x - w + 3, 8 + i * 7, w * 2 - 6, 7)
      b(roof, x - w + 3, 8 + i * 7, w * 2 - 9, 5)
      b('#ffdc8b', x - w + 4, 8 + i * 7, 5, 3)
    }
    b(ink, x - 14, 21, 28, 19)
    b(light, x - 11, 23, 22, 14)
    if (variant === 0) {
      for (let j = 0; j < 5; j++) {
        b(tile, x - 10 + 2 * j, 24 + j * 2, 4, 2)
        b(tile, x + 6 - 2 * j, 24 + j * 2, 4, 2)
      }
    } else {
      b('#f08254', x - 8, 28, 16, 4)
      b('#f08254', x - 2, 24, 4, 12)
    }
  }
}

function flowers(c: Pen, level: number, mid: string) {
  const b = brush(c)
  for (let i = 1; i <= 150; i++) {
    const x = (i * 157 + level * 79) % W
    const y = (i * i * 7 + i * 53) % H
    b(mid, x, y, 6, 3)
    b(mid, x + 4, y - 3, 3, 3)
    if (i % 3 === 0) {
      b(i % 2 ? light : '#ff8891', x, y - 6, 5, 5)
      b(sun, x + 2, y - 5, 2, 2)
    }
  }
}

// 邮局和车站：河把路分成两岸，只能从桥上过。
function village(c: Pen, level: number) {
  const b = brush(c)
  const colors = palettes[Math.floor(level / 4)]
  const [grass, mid, dark] = colors
  b(grass, 0, 0, W, H)
  flowers(c, level, mid)
  for (let i = 0; i < 12; i++) tree(c, i * 33, 47, colors, i % 2 === 0)
  const road = '#f8d991'
  b('#ddb070', 158, 54, 44, 254)
  b(road, 161, 54, 38, 254)
  for (const y of [115, 239]) {
    b('#deb36b', 50, y - 16, 262, 36)
    b(road, 50, y - 15, 262, 32)
    b(road, 43, y - 7, 275, 16)
    for (let i = 0; i < 15; i++) b('#efc279', 55 + i * 17, y - 12 + (i * 19) % 25, 6, 3)
  }
  for (const x of [72, 286]) {
    b(road, x - 13, 62, 26, 46)
    building(c, x, colors, (level + (x > 180 ? 1 : 0)) % 3)
  }
  b(dark, 0, 150, W, 42)
  b('#508db7', 0, 153, W, 36)
  b('#57bbd4', 0, 159, W, 29)
  b('#96eadc', 0, 185, W, 3)
  for (let i = 0; i < 12; i++) b('#71d4e7', i * 33, 160 + (7 * i) % 22, 18, 3)
  b(ink, 154, 144, 52, 54)
  for (let i = 0; i < 7; i++) {
    b('#b56b48', 157, 145 + i * 7, 46, 6)
    b('#f3b468', 159, 145 + i * 7, 42, 4)
  }
  for (const x of [151, 201]) {
    b('#833f39', x, 137, 8, 52)
    for (const y of [132, 154, 176]) {
      b(ink, x - 2, y, 12, 16)
      b('#d4834e', x, y + 3, 8, 11)
      b('#ffe495', x, y + 2, 8, 4)
    }
  }
  for (const x of [7, 352]) {
    for (const y of [91, 141, 233, 277, 328]) tree(c, x, y, colors, true)
  }
  for (const x of [30, 217]) {
    b('#9c5d42', x, 282, 115, 6)
    for (let i = 0; i < 8; i++) {
      b('#ad6e50', x + i * 15, 274, 9, 21)
      b('#ffe0a0', x + i * 15, 273, 7, 17)
    }
  }
  for (const x of [30, 62, 311, 336]) tree(c, x, 322, colors, false)
}

// 旅店、裁缝铺、厨房、车库、书屋和餐厅都在室内，家具不同。
function room(c: Pen, level: number) {
  const b = brush(c)
  const job = jobOf(level)
  const night = job === 'library'
  const wall = night ? '#3d4d78' : job === 'cook' || job === 'diner' ? '#f6c9a8' : job === 'garage' ? '#d7d2c8' : '#f4d7b5'
  const floor = night ? '#6b4a3a' : '#c48455'
  b(wall, 0, 0, W, 176)
  b(floor, 0, 176, W, H - 176)
  for (let i = 0; i < 9; i++) b(night ? '#5d4034' : '#b67445', 0, 186 + i * 14, W, 3)
  b('#9fd8ef', 28, 28, 78, 52)
  b(light, 32, 32, 70, 44)
  b(ink, 66, 32, 3, 44)
  b(ink, 32, 52, 70, 3)
  b(night ? '#24345f' : '#8fd0ea', 34, 34, 30, 16)
  if (job === 'cook') {
    b('#5c4038', 246, 22, 88, 12)
    b('#2d2a33', 248, 34, 84, 42)
    b('#4a5560', 258, 42, 24, 16)
    b('#4a5560', 294, 42, 24, 16)
    b('#ffb15a', 264, 46, 12, 6)
    b('#e15b45', 300, 44, 14, 10)
    b(light, 262, 66, 16, 6)
    b(light, 298, 66, 16, 6)
  } else if (job === 'diner') {
    b('#8d4034', 220, 34, 112, 14)
    for (const x of [228, 262, 296]) b('#f2d2b0', x, 52, 22, 30)
    b('#e25b45', 232, 18, 16, 12)
    b('#ffd25a', 266, 18, 16, 12)
    b('#8ec8e8', 300, 18, 16, 12)
  } else if (job === 'shop') {
    b('#f7efe2', 220, 28, 112, 78)
    b('#e7b07a', 228, 36, 28, 62)
    b('#d98b72', 262, 36, 28, 62)
    b('#8ec8e8', 296, 36, 28, 62)
    b('#c4554a', 228, 18, 96, 8)
  } else if (job === 'garage') {
    b('#8d939c', 236, 78, 108, 18)
    b('#5d646e', 248, 48, 84, 32)
    b('#ffd25a', 252, 56, 16, 10)
    b('#30343c', 286, 86, 28, 10)
  } else if (night) {
    for (const x of [150, 210, 270]) {
      b('#5b3b2e', x, 34, 46, 58)
      b('#f3e2c2', x + 4, 38, 38, 50)
      b('#c4554a', x + 8, 46, 30, 4)
      b('#355f86', x + 8, 56, 30, 4)
    }
  } else {
    b('#fff6e4', 228, 40, 96, 62)
    b('#e7b07a', 236, 48, 34, 46)
    b('#d98b72', 278, 48, 34, 46)
  }
  b('#8d4e34', 46, 188, 268, 16)
  b('#f0c48a', 52, 176, 256, 16)
  b(night ? '#24345c' : '#d9a06a', 0, 168, W, 10)
}

function field(c: Pen, level: number) {
  const b = brush(c)
  const colors = palettes[Math.floor(level / 4)]
  b('#8ec85d', 0, 0, W, H)
  flowers(c, level, '#b6e07a')
  b('#d8a15a', 0, 0, W, 34)
  building(c, 78, colors, 0)
  b('#c96b45', 250, 18, 46, 58)
  b('#f2d28a', 246, 8, 54, 16)
  b('#fff0c8', 262, 28, 14, 18)
  for (const x of spots(level)) b('#6e9a45', x.x - 34, x.y + 18, 68, 6)
  for (let i = 0; i < 8; i++) {
    b('#6e9a45', 18 + i * 42, 78, 28, 10)
    b('#6e9a45', 30 + i * 42, 250, 28, 10)
  }
  b('#9c5d42', 24, 286, 312, 6)
  for (let i = 0; i < 16; i++) b('#ad6e50', 24 + i * 20, 274, 8, 22)
  tree(c, 18, 150, colors, true)
  tree(c, 344, 150, colors, true)
}

function harbor(c: Pen, level: number) {
  const b = brush(c)
  const colors = palettes[Math.floor(level / 4)]
  const dusk = jobOf(level) === 'pier'
  b(dusk ? '#6e7faf' : '#b7e4f6', 0, 0, W, 108)
  b(dusk ? '#3d5a3a' : '#7ecf6e', 0, 108, W, 42)
  b(dusk ? '#31456f' : '#3f8f73', 0, 150, W, 50)
  b(dusk ? '#24365d' : '#57bbd4', 0, 156, W, 38)
  for (let i = 0; i < 10; i++) b('#c4f8ee', i * 36, 164 + (i % 3) * 8, 16, 3)
  b(dusk ? '#e7c98a' : colors[0], 0, 200, W, H - 200)
  b('#8a4a2f', 236, 84, 86, 10)
  b(dusk ? '#c4554a' : '#e25b45', 228, 74, 102, 14)
  b('#f3e2c2', 246, 88, 66, 30)
  b('#6aa4c8', 254, 94, 16, 12)
  b('#6aa4c8', 286, 94, 16, 12)
  b(ink, 270, 102, 16, 16)
  b('#e7c98a', 150, 146, 60, 62)
  for (let i = 0; i < 6; i++) b('#c48a52', 154, 150 + i * 9, 52, 6)
  b('#8a4a2f', 48, 214, 250, 14)
  b('#f3d7a2', 52, 210, 242, 10)
  tree(c, 28, 128, colors, true)
  tree(c, 346, 250, colors, true)
}

function hill(c: Pen, level: number) {
  const b = brush(c)
  const colors = palettes[(Math.floor(level / 4) + (jobOf(level) === 'camp' ? 1 : 0)) % 4]
  b(jobOf(level) === 'camp' ? '#24345c' : '#b9e3f8', 0, 0, W, 78)
  b(colors[0], 0, 78, W, H - 78)
  b(colors[1], 0, 150, W, 70)
  flowers(c, level, colors[1])
  b('#f0d39a', 168, 96, 28, 190)
  for (let i = 0; i < 8; i++) tree(c, 20 + i * 24, 70 + (i % 3) * 16, colors, true)
  for (const x of [24, 70, 300, 344]) tree(c, x, 250, colors, false)
  if (jobOf(level) === 'camp') {
    b('#e25b45', 300, 52, 50, 26)
    b(light, 308, 40, 32, 16)
    b('#5d4034', 322, 76, 6, 18)
  } else if (jobOf(level) === 'hill') {
    b('#f25b4a', 248, 26, 30, 16)
    b(ink, 278, 26, 4, 52)
  }
  b('#9c5d42', 20, 286, 140, 6)
  for (let i = 0; i < 8; i++) b('#ad6e50', 20 + i * 16, 274, 8, 20)
}

function market(c: Pen, level: number) {
  const b = brush(c)
  b('#f0b15a', 0, 0, W, 86)
  b('#7fbf63', 0, 86, W, H - 86)
  flowers(c, level, '#b6e07a')
  b('#e7c07a', 40, 120, 280, 150)
  for (const x of [54, 250]) {
    b('#a14c2c', x, 78, 78, 12)
    b(x === 54 ? '#f16d41' : '#ffd25a', x + 4, 82, 70, 8)
    for (let i = 0; i < 5; i++) b(i % 2 ? '#fff6df' : '#e25b45', 18 + i * 18, 58, 16, 10)
  }
  b('#8d4034', 24, 270, 312, 8)
  for (let i = 0; i < 14; i++) b(i % 2 ? '#f16d41' : '#ffd25a', 16 + i * 24, 34, 16, 18)
}

export function townWorld(c: Pen) {
  const b = brush(c)
  b('#8ec85d', 0, 0, WORLD_W, WORLD_H)
  b('#6f9a48', 0, 0, 360, 200)
  b('#9aa089', 0, 560, 280, 200)
  b('#243246', 780, 520, 260, 240)
  flowers(c, 2, '#b6e07a')
  b('#e7c98a', 40, 236, 400, 28)
  b('#f3d7a2', 46, 242, 388, 14)
  b('#e7c98a', 700, 236, 300, 28)
  b('#f3d7a2', 706, 242, 288, 14)
  b('#e7c98a', 168, 40, 28, 680)
  b('#f3d7a2', 174, 46, 16, 668)
  b('#e7c98a', 40, 620, 960, 22)
  b('#f3d7a2', 46, 626, 948, 10)
  b('#c4f8ee', 430, 360, 270, 150)
  b('#57bbd4', 440, 372, 260, 130)
  b('#8a4a2f', 470, 400, 210, 16)
  b('#f3d7a2', 476, 396, 198, 10)
  building(c, 150, palettes[0], 0)
  tree(c, 36, 170, palettes[0], true)
  tree(c, 330, 120, palettes[0], true)
  tree(c, 36, 500, palettes[0], false)
  tree(c, 680, 210, palettes[1], true)
  tree(c, 820, 90, palettes[2], true)
  for (let i = 1; i <= 70; i++) {
    const x = (i * 173) % (WORLD_W - 24)
    const y = (i * 97) % (WORLD_H - 24)
    if (y > 220 && y < 280) continue
    if (x > 150 && x < 210) continue
    b(i % 2 ? '#fff1a8' : '#ff9aa8', x, y, 4, 4)
  }
  b('#6e675e', 48, 660, 36, 18)
  b('#1b2836', 900, 560, 46, 22)
  b('#f7efe2', 470, 70, 200, 70)
  b('#e7b07a', 486, 82, 36, 48)
  b('#d98b72', 534, 82, 36, 48)
  b('#8ec8e8', 582, 82, 36, 48)
  b('#c4554a', 486, 58, 150, 10)
  b('#5c4038', 470, 210, 120, 12)
  b('#2d2a33', 478, 222, 104, 36)
  b('#ffb15a', 492, 230, 16, 8)
  b('#e15b45', 540, 228, 18, 10)
  for (const x of [120, 210]) {
    b('#6b4428', x, 400, 52, 16)
    b('#8a5a32', x + 4, 396, 44, 12)
  }
  b('#f0d39a', 70, 150, 18, 70)
}

export function scenery(c: Pen, level: number) {
  const scene = sceneOf(level)
  if (scene === 'room') room(c, level)
  else if (scene === 'field') field(c, level)
  else if (scene === 'harbor') harbor(c, level)
  else if (scene === 'hill') hill(c, level)
  else if (scene === 'market') market(c, level)
  else village(c, level)
}

function person(c: Pen, feet: Point, hat: string, step: number, look: Look | 'player' = 'player') {
  const b = brush(c)
  c.save()
  c.translate(Math.round(feet.x), Math.round(feet.y))
  b(shade, -15, -3, 30, 6)
  for (const x of [-9, 2]) b(ink, x, -10, 7, (x > 0 ? 9 + step : 9 - step))
  c.translate(0, -Math.abs(step))
  b(ink, -12, -23, 24, 17)
  b(hat, -10, -21, 20, 13)
  b(light, -5, -21, 10, 6)
  if (look === 'cook') b(light, -7, -20, 14, 12)
  if (look === 'sailor') b('#e25b45', -8, -16, 16, 4)
  b('#ffc692', -14, -15, 5, 6)
  b('#ffc692', 9, -15, 5, 6)
  if (look === 'player') {
    for (let i = 0; i < 5; i++) b('#854136', -9 + i * 3, -21 + i * 2, 5, 3)
    b('#fcaf36', 2, -15, 12, 8)
    b(light, 4, -14, 8, 3)
  }
  b(ink, -15, -41, 30, 22)
  b(ink, -11, -44, 22, 27)
  b(look === 'player' ? '#ffca8d' : look === 'cat' ? '#ffb15a' : '#ffddaf', -12, -37, 24, 16)
  for (const x of [-7, 5]) {
    b(ink, x, -32, 3, 5)
    b('#ff8e78', x < 0 ? -11 : 8, -26, 4, 3)
  }
  b(ink, -2, -24, 5, 2)
  b(ink, -4, -26, 2, 2)
  b(ink, 3, -26, 2, 2)
  if (look === 'cat') {
    b(ink, -14, -27, 6, 2)
    b(ink, 8, -27, 6, 2)
  }
  if (look !== 'player') {
    if (look === 'bunny') {
      for (const x of [-13, 5]) {
        b(ink, x, -51, 8, 14)
        b('#ffddaf', x + 2, -49, 4, 14)
        b('#fa967d', x + 3, -47, 2, 8)
      }
    } else if (look === 'cat') {
      b(ink, -16, -50, 12, 12)
      b('#ffb15a', -14, -48, 8, 10)
      b(ink, 4, -50, 12, 12)
      b('#ffb15a', 6, -48, 8, 10)
    } else if (look === 'cook') {
      b(light, -10, -64, 20, 24)
      b(ink, -12, -42, 24, 6)
      b(light, -10, -40, 20, 4)
    } else if (look === 'farmer') {
      b('#e7b14a', -18, -46, 36, 6)
      b('#f0c65a', -12, -54, 24, 10)
      b('#c47a28', -16, -44, 32, 4)
    } else if (look === 'sailor') {
      b('#2f6fad', -14, -50, 28, 10)
      b(light, -14, -42, 28, 4)
      b('#e25b45', -8, -30, 16, 5)
    } else if (look === 'ranger') {
      b('#3e7a45', -14, -50, 28, 10)
      b('#245833', -16, -42, 32, 4)
    } else {
      b('#4d5560', -14, -50, 28, 10)
      b('#ffce54', -16, -42, 32, 4)
    }
    if (look !== 'bunny' && look !== 'cat') b('#ffddaf', -10, -41, 20, 8)
  } else {
    b(ink, -12, -47, 24, 10)
    b(hat, -10, -45, 20, 7)
    b(hat, -14, -41, 27, 6)
    b(ink, -16, -38, 34, 4)
    b(sun, -14, -39, 30, 3)
    b(light, -3, -44, 6, 5)
  }
  c.restore()
}

export type Frame = {
  level: number
  visit: Visit
  feet: Point
  moving: boolean
  target?: Point
  selected: number
  time: number
  hints: boolean
  focus?: string
  helped?: string[]
  gone?: string[]
  calm?: string[]
  builds?: Block[]
  house?: number
  grown?: number
  crops?: Crop[]
  pond?: number
  pets?: string[]
  pal?: Pal
  mark?: Point
  targetId?: string
  seen?: string[]
  menu?: { x: number; y: number; words: string[] }
  pantry?: string[]
  picnic?: { word: string; at: number } | null
  riding?: boolean
  fishing?: number
  joy?: number
  album?: Record<string, string[]>
  ranks?: Record<string, number>
  leap?: { word: string; at: number } | null
}

function drawYard(c: Pen, f: Frame, beat: number, sign: (x: number, y: number, text: string) => void) {
  const b = brush(c)
  const house = f.house || 0
  const grown = f.grown || 0
  const crops = f.crops || []
  const open = plotCount(grown, f.ranks?.park || 0)
  const { x, y } = yardHouse
  const span = 36 + Math.max(house, 1) * 10
  const soilBottom = plotAt(Math.min(5, Math.max(open, 1) - 1)).y + 36
  const yardBottom = Math.max(soilBottom, yardWater.y + 28, (f.pets || []).length || petSlots(grown) ? yardPet.y + 24 : 0)
  b('#d8c48a', 214, 248, 210, Math.max(120, yardBottom - 248))
  for (let i = 0; i < house; i++) {
    b(i % 2 ? '#ff9aa8' : '#fff1a8', x - 28 + i * 14, y + 8, 6, 6)
  }
  if (house <= 0) {
    b('#8a5a32', x - 16, y - 6, 32, 8)
    b('#c4844e', x - 10, y - 18, 4, 14)
    b('#c4844e', x, y - 24, 4, 20)
    b('#c4844e', x + 8, y - 16, 4, 12)
    sign(x, y - 36, '!')
  } else if (house === 1) {
    b('#c4844e', x - 22, y - 28, 44, 28)
    b('#e7c07a', x - 28, y - 40, 56, 14)
    b('#6b4428', x - 6, y - 16, 12, 16)
  } else if (house === 2) {
    b('#d7b07a', x - 28, y - 36, 56, 36)
    b('#8a5a32', x - 32, y - 44, 64, 10)
    b('#6b4428', x - 6, y - 16, 12, 16)
    b('#9ce0f0', x + 12, y - 28, 8, 8)
  } else if (house === 3) {
    b('#c4554a', x - 32, y - 44, 64, 44)
    b('#8a3030', x - 32, y - 34, 64, 2)
    b('#8a3030', x - 32, y - 22, 64, 2)
    b('#6b4428', x - 6, y - 16, 12, 16)
    b('#ffd25a', x + 14, y - 34, 8, 8)
  } else {
    b('#d5d8df', x - span / 2, y - 62, span, 62)
    b('#8ec8e8', x - 16, y - 52, 10, 8)
    b('#8ec8e8', x + 4, y - 52, 10, 8)
    b('#8ec8e8', x - 16, y - 36, 10, 8)
    b('#34506a', x - 8, y - 18, 16, 18)
  }
  if (house > 0 && house < houseCap(grown)) sign(x + 36, y - 28, '!')
  ;(f.pantry || []).forEach((word, i) => drawItem(c, word, x + 36 + (i % 3) * 16, y - 46 - Math.floor(i / 3) * 16, 14))
  const picnic = f.picnic
  if (picnic && f.time - picnic.at < 28000) {
    b('#e7b07a', x + 8, y + 28, 40, 14)
    drawItem(c, picnic.word, x + 28, y + 22, 18)
  }
  const shown = Math.min(6, open + (open < 6 ? 1 : 0))
  for (let i = 0; i < shown; i++) {
    const plot = plotAt(i)
    const crop = crops.find(item => item.i === i)
    const locked = i >= open
    b(locked ? '#c4b48a' : '#6b4428', plot.x - 18, plot.y - 8, 36, 16)
    if (locked) {
      b('#8a5a32', plot.x - 2, plot.y - 16, 4, 10)
      continue
    }
    if (!crop) {
      b('#8a5a32', plot.x - 14, plot.y - 4, 28, 8)
      if (house > 0) sign(plot.x, plot.y - 28, '+')
      continue
    }
    const age = f.time - crop.at
    if (ripe(crop, f.time)) {
      drawItem(c, crop.word, plot.x, plot.y - 8 + beat, 26)
      sign(plot.x, plot.y - 36, `! ${crop.word}`)
    } else if (age > RIPE_MS * 0.62) {
      b('#2f7a3a', plot.x - 2, plot.y - 22, 4, 18)
      b('#7dce55', plot.x - 10, plot.y - 18, 8, 5)
      b('#7dce55', plot.x + 2, plot.y - 14, 8, 5)
      b('#ffd25a', plot.x - 3, plot.y - 26, 6, 6)
    } else if (age > RIPE_MS * 0.28) {
      b('#2f7a3a', plot.x - 2, plot.y - 18, 4, 14)
      b('#7dce55', plot.x - 8, plot.y - 14, 7, 4)
      b('#7dce55', plot.x + 1, plot.y - 10, 7, 4)
    } else {
      b('#2f7a3a', plot.x - 1, plot.y - 12, 3, 8)
      b('#7dce55', plot.x - 4, plot.y - 12, 5, 3)
    }
    if (age < 1600) {
      const spin = f.time / 90
      b('#ffd25a', plot.x + Math.cos(spin) * 16, plot.y - 22, 4, 4)
      b('#f15a6a', plot.x + Math.cos(spin + 2) * 16, plot.y - 14, 4, 4)
      b('#7dce55', plot.x + Math.cos(spin + 4) * 12, plot.y - 28, 4, 4)
    }
  }
  const pond = f.pond || 0
  if (pond > 0 || (house >= 2 && grown >= 4)) {
    const wide = pond >= 2 ? 54 : 36
    b(pond >= 2 ? '#9ad7f2' : '#b7ece4', yardWater.x - wide / 2 - 4, yardWater.y - 16, wide + 8, 28)
    b(pond >= 2 ? '#3aa0d8' : '#57bbd4', yardWater.x - wide / 2, yardWater.y - 12, wide, 20)
    if (pond === 0) sign(yardWater.x, yardWater.y - 28, '!')
    if (pond === 1 && house >= 4 && grown >= 8) sign(yardWater.x, yardWater.y - 28, '!')
    if (pond > 0) drawItem(c, 'fish', yardWater.x + (pond >= 2 ? 10 : 0), yardWater.y - 2 + beat, 18)
  }
  if (house > 0) {
    const pal = f.pal || freshPal()
    const stage = palStage(pal.care)
    const mood = palMood(pal, f.time)
    const hungry = palHungry(pal, f.time)
    const size = 16 + stage * 6
    const happy = mood >= 2 || (!!f.joy && f.time - f.joy < 2000)
    const py = palHome.y + (happy ? beat * 2 : hungry ? 2 : 0)
    b(shade, palHome.x - 12, palHome.y + 12, 24, 5)
    drawItem(c, pal.word, palHome.x, py, size)
    if (hungry) {
      b('#d7b07a', palHome.x + 14, palHome.y + 4, 12, 5)
      b('#8a5a32', palHome.x + 12, palHome.y + 8, 16, 3)
    }
    for (let i = 0; i < mood; i++) b('#f15a6a', palHome.x - 14 + i * 7, palHome.y - size / 2 - 8, 5, 5)
    if (stage >= 3) b('#ffd25a', palHome.x + size / 3, palHome.y - size / 2 - 4, 6, 6)
    if (hungry || mood === 0) sign(palHome.x, palHome.y - size / 2 - 18, '!')
  }
  const pets = f.pets || []
  if (pets.length || petSlots(grown) > 0) {
    pets.forEach((word, i) => drawItem(c, word, yardPet.x + i * 28, yardPet.y, 28))
    if (pets.length < petSlots(grown)) sign(yardPet.x + pets.length * 28, yardPet.y - 28, '!')
  }
}

function townActors(c: Pen, f: Frame) {
  const b = brush(c)
  const beat = Math.round(Math.sin(f.time / 260) * 3)
  const helped = f.helped || []
  const gone = new Set(f.gone || [])
  const calm = new Set(f.calm || [])
  const sign = (x: number, y: number, text: string) => {
    const w = Math.max(24, text.length * 9 + 10)
    b(ink, x - w / 2, y, w, 21)
    b(light, x - w / 2 + 2, y + 2, w - 4, 17)
    label(c, text, x, y + 11, 14, ink)
  }
  drawYard(c, f, beat, sign)
  const seen = f.seen || []
  const stall = (x: number, y: number, roof: string, name: string) => {
    b(shade, x - 30, y + 10, 60, 8)
    b('#fff6e8', x - 26, y - 26, 52, 36)
    b(roof, x - 32, y - 40, 64, 16)
    b('#6b4428', x - 6, y - 6, 12, 16)
    if (name) sign(x, y - 54, name)
  }
  const shop = placeBy('shop')
  const market = placeBy('market')
  const diner = placeBy('diner')
  const zoo = placeBy('zoo')
  const lake = placeBy('lake')
  stall(shop.x, shop.y, '#c4554a', seen.includes('shop') ? 'Shop' : '! Shop')
  stall(market.x, market.y, '#3aa06a', '')
  stall(diner.x, diner.y, '#e25b45', '')
  const school = placeBy('school')
  const clinic = placeBy('clinic')
  const park = placeBy('park')
  const trip = placeBy('trip')
  stall(school.x, school.y, '#4b609b', seen.includes('school') ? 'School' : '! School')
  drawItem(c, 'book', school.x, school.y - 8, 18)
  stall(clinic.x, clinic.y, '#f4f7fb', seen.includes('clinic') ? 'Clinic' : '! Clinic')
  b('#e15b45', clinic.x - 3, clinic.y - 22, 6, 14)
  b('#e15b45', clinic.x - 7, clinic.y - 18, 14, 6)
  stall(park.x, park.y, '#3aa06a', '')
  drawItem(c, 'tree', park.x, park.y - 6, 22)
  stall(trip.x, trip.y, '#e7b14a', seen.includes('trip') ? 'Trip' : '! Trip')
  drawItem(c, 'van', trip.x, trip.y - 4, 22)
  const album = f.album || {}
  const ranks = f.ranks || {}
  const mark = (key: string, x: number, y: number, name: string, known: boolean) => {
    const list = album[key] || []
    const rank = ranks[key] || 0
    sign(x, y, `${known ? name : '! ' + name} ${list.length}`)
    if (rank < 3) sign(badgeAt(key).x, badgeAt(key).y, `★${rankCost(rank)}`)
    return { list, rank }
  }
  const pitch = placeBy('pitch')
  const sport = mark('pitch', pitch.x, pitch.y - 42, 'Sport', seen.includes('pitch'))
  const fieldW = 92 + sport.rank * 14
  b('#2f7a3a', pitch.x - fieldW / 2, pitch.y - 18, fieldW, 40 + (sport.rank >= 3 ? 16 : 0))
  b('#7dce55', pitch.x - fieldW / 2 + 4, pitch.y - 14, fieldW - 8, 32)
  b('#fff6d8', pitch.x - 1, pitch.y - 14, 3, 32)
  b('#fff6d8', pitch.x - 12, pitch.y - 8, 24, 16)
  if (sport.rank >= 1) {
    b('#f4f7fb', pitch.x + fieldW / 2 - 8, pitch.y - 28, 4, 22)
    b('#e15b45', pitch.x + fieldW / 2 - 16, pitch.y - 22, 10, 8)
  }
  if (sport.rank >= 2) b('#fff6d8', pitch.x - 20, pitch.y - 4, 40, 2)
  if (sport.rank >= 3) b('#3aa0d8', pitch.x - fieldW / 2, pitch.y + 16, fieldW, 12)
  sport.list.slice(-(4 + sport.rank * 2)).forEach((word, i) => drawItem(c, word, pitch.x - 28 + (i % 5) * 14, pitch.y - 6 - Math.floor(i / 5) * 14, 14))
  const zooRank = ranks.zoo || 0
  const zooList = album.zoo || []
  const zooW = 68 + zooRank * 18
  b(zooRank >= 3 ? '#e7b14a' : '#8a5a32', zoo.x - zooW / 2, zoo.y - 8, zooW, 8)
  b('#c4844e', zoo.x - zooW / 2, zoo.y - 24 - zooRank * 4, 4, 26 + zooRank * 4)
  b('#c4844e', zoo.x + zooW / 2 - 4, zoo.y - 24 - zooRank * 4, 4, 26 + zooRank * 4)
  const cols = 3 + zooRank
  zooList.slice(-cols * 2).forEach((word, i) => drawItem(c, word, zoo.x - (cols - 1) * 8 + (i % cols) * 16, zoo.y - 18 - Math.floor(i / cols) * 16, 16))
  mark('zoo', zoo.x, zoo.y - 52 - zooRank * 4, 'Zoo', seen.includes('zoo'))
  const fishRank = ranks.fish || 0
  const fishList = album.fish || []
  b('#8ec8e8', lake.x - 30 - fishRank * 12, lake.y - 10, 60 + fishRank * 24, 24 + fishRank * 6)
  b('#3aa0d8', lake.x - 24 - fishRank * 10, lake.y - 6, 48 + fishRank * 20, 16 + fishRank * 4)
  b('#6b4428', lake.x - 28, lake.y - 8, 3, 26)
  b('#50343a', lake.x - 26, lake.y - 22, 28, 2)
  const leap = f.leap
  if (leap && f.time - leap.at < 1200) {
    const age = (f.time - leap.at) / 1200
    drawItem(c, leap.word, lake.x + age * 46, lake.y - Math.sin(age * Math.PI) * 46, 22)
  } else if (fishList.length) drawItem(c, fishList[fishList.length - 1], lake.x, lake.y + beat, 22)
  else drawItem(c, 'fish', lake.x, lake.y + beat, 22)
  const bucket = 20 + fishRank * 6
  b('#8a5a32', lake.x + 40, lake.y + 4, bucket, 16)
  b('#c4844e', lake.x + 42, lake.y + 2, bucket - 4, 6)
  fishList.slice(-(2 + fishRank)).forEach((word, i) => drawItem(c, word, lake.x + 48 + (i % 3) * 10, lake.y - 6 - Math.floor(i / 3) * 12, 12))
  mark('fish', lake.x + 48, lake.y - 28, 'Fish', seen.includes('fish'))
  const ride = rideAt(seen)
  const cars = album.drive || []
  const roadRank = ranks.drive || 0
  if (roadRank >= 1) {
    b('#34506a', ride.x + 8, ride.y - 34, 4, 28)
    b('#e15b45', ride.x + 6, ride.y - 36, 8, 4)
    b('#ffd25a', ride.x + 6, ride.y - 30, 8, 4)
    b('#7dce55', ride.x + 6, ride.y - 24, 8, 4)
  }
  if (roadRank >= 2) b('#4b609b', ride.x + 24, ride.y - 16, 28, 16)
  if (roadRank >= 3) b('#6b4428', ride.x - 20, ride.y + 16, 80, 4)
  cars.slice(-(3 + roadRank)).forEach((word, i) => drawItem(c, word, ride.x + 36 + i * 22, ride.y + beat, 20))
  if (!seen.includes('drive') && !cars.length) sign(ride.x, ride.y - 36, '!')
  else mark('drive', ride.x + 28, ride.y - 36, 'Road', seen.includes('drive'))
  const goods = album.market || []
  goods.slice(-(3 + (ranks.market || 0))).forEach((word, i) => drawItem(c, word, market.x - 16 + i * 12, market.y + 8, 12))
  mark('market', market.x, market.y - 70, 'Market', seen.includes('market'))
  const meals = album.diner || []
  meals.slice(-(2 + (ranks.diner || 0))).forEach((word, i) => drawItem(c, word, diner.x - 12 + i * 12, diner.y + 8, 12))
  mark('diner', diner.x, diner.y - 70, 'Diner', seen.includes('diner'))
  const plants = album.park || []
  plants.slice(-(3 + (ranks.park || 0))).forEach((word, i) => drawItem(c, word, park.x - 24 + (i % 4) * 14, park.y + 16 + Math.floor(i / 4) * 12, 12))
  mark('park', park.x, park.y - 70, 'Park', seen.includes('park'))
  if (f.menu) {
    menuAt(f.menu).forEach((p, i) => {
      b('#e25b45', p.x - 22, p.y - 22, 44, 44)
      b(light, p.x - 18, p.y - 18, 36, 36)
      drawItem(c, f.menu!.words[i] || 'jam', p.x, p.y + 4, 22)
      sign(p.x, p.y - 32, f.menu!.words[i] || '')
    })
  }
  for (const block of f.builds || []) {
    b(shade, block.x - 16, block.y + 14, 32, 6)
    drawItem(c, block.word, block.x, block.y, 32)
  }
  for (const node of nodes) {
    if (gone.has(node.id)) {
      b('#6b4428', node.x - 10, node.y + 8, 20, 8)
      continue
    }
    if (node.word === 'tree') tree(c, node.x, node.y, palettes[0], true)
    else {
      b('#8d8478', node.x - 16, node.y - 8, 32, 18)
      b('#c8beb0', node.x - 12, node.y - 12, 22, 12)
      drawItem(c, node.word, node.x, node.y - 2, 22)
    }
  }
  let home = 0
  for (const critter of critters) {
    if (calm.has(critter.id)) {
      const x = zoo.x - 36 + (home % 4) * 24
      const y = zoo.y + 24 + Math.floor(home / 4) * 22
      drawItem(c, critter.word, x, y + beat, 22)
      home += 1
      continue
    }
    const at = critterAt(critter, f.time)
    b(shade, at.x - 14, at.y + 12, 28, 6)
    drawItem(c, critter.word, at.x, at.y + beat, 30)
    sign(at.x, at.y - 28, '!')
  }
  const focus = neighbors.find(n => n.id === f.focus)
  if (focus && !helped.includes(focus.id) && focus.job === 'order') {
    const station = stops[f.level]
    goodsOf(focus).forEach((p, i) => {
      const dy = i === focus.word ? beat : 0
      b(i === focus.word ? '#ed712e' : '#a26034', p.x - 24, p.y - 24 + dy, 48, 49)
      b(sun, p.x - 22, p.y - 22 + dy, 44, 44)
      b(light, p.x - 20, p.y - 20 + dy, 40, 39)
      drawItem(c, station.words[i].text, p.x, p.y + dy, 36)
    })
    sign(goodsOf(focus)[focus.word].x, goodsOf(focus)[focus.word].y - 46, '?')
  } else if (focus && !helped.includes(focus.id) && focus.job !== 'cook') {
    const station = stops[f.level]
    const p = propOf(focus)
    const word = station.words[Math.max(0, focus.word)]
    if (focus.job === 'grow') {
      b('#5c4030', p.x - 26, p.y + 6, 52, 18)
      b('#8a5a32', p.x - 22, p.y + 8, 44, 12)
      b('#2f7a3a', p.x - 2, p.y - 8 + beat, 4, 14)
      b('#7dce55', p.x - 8, p.y - 6 + beat, 8, 4)
    } else if (focus.job === 'load') {
      b('#8a5a32', p.x - 22, p.y - 8 + beat, 44, 30)
      b('#c4844e', p.x - 20, p.y - 16 + beat, 40, 12)
      b('#e7c07a', p.x - 18, p.y - 6 + beat, 36, 22)
      drawItem(c, word.text, p.x, p.y - 4 + beat, 24)
    } else {
      b(shade, p.x - 24, p.y + 21, 48, 7)
      b('#ed712e', p.x - 24, p.y - 24 + beat, 48, 49)
      b(sun, p.x - 22, p.y - 22 + beat, 44, 44)
      b(light, p.x - 20, p.y - 20 + beat, 40, 39)
      drawItem(c, word.text, p.x, p.y + beat, 36)
    }
  }
  for (const n of neighbors) {
    person(c, n.at, palettes[n.stop % 4][3], 0, n.look)
    const side = n.at.x >= 400 ? -46 : 46
    const mark = helped.includes(n.id) ? '★' : n.id === f.targetId ? '!' : ''
    sign(n.at.x + side, n.at.y - 24, mark ? `${mark} ${n.name}` : n.name)
  }
  if (f.target) {
    b('#fff6d8', f.target.x - 7, f.target.y - 2, 14, 4)
    b('#ed712e', f.target.x - 3, f.target.y - 5, 6, 6)
  }
  if (f.riding) drawItem(c, 'bike', f.feet.x, f.feet.y + 8, 26)
  if (f.mark) {
    const y = f.mark.y - 48 + beat
    b('#ed712e', f.mark.x - 6, y, 12, 12)
    b('#fff6d8', f.mark.x - 3, y + 10, 6, 12)
  }
  if (f.joy && f.time - f.joy < 2000) {
    const age = f.time - f.joy
    for (let i = 0; i < 14; i++) {
      const spin = age / 80 + i
      const ring = 12 + age / 18 + (i % 3) * 6
      const x = f.feet.x + Math.cos(spin) * ring
      const y = f.feet.y - 30 + Math.sin(spin) * (ring * 0.45) - age / 36
      b(['#ffd25a', '#f15a6a', '#7dce55', '#8ec8e8', '#fff6d8'][i % 5], x, y, i % 2 ? 6 : 4, i % 2 ? 6 : 4)
    }
  }
  person(c, f.feet, '#f04b38', f.moving || (f.joy && f.time - f.joy < 2000) ? Math.round(3 * Math.sin(f.time / 50)) : 0)
}

export function actors(c: Pen, f: Frame) {
  if (f.focus !== undefined || f.helped) return townActors(c, f)
  const b = brush(c)
  const beat = Math.round(Math.sin(f.time / 260) * 3)
  const phase = goal(f.visit)
  const scene = sceneOf(f.level)
  const play = playOf(f.level)
  const job = jobOf(f.level)
  const sign = (x: number, y: number, text: string) => {
    const w = Math.max(24, text.length * 9 + 10)
    b(ink, x - w / 2, y, w, 21)
    b(light, x - w / 2 + 2, y + 2, w - 4, 17)
    label(c, text, x, y + 11, 14, ink)
  }
  if (scene === 'village' || scene === 'harbor') {
    for (let i = 0; i < 8; i++) {
      const x = ((Math.floor(f.time / 100) + i * 43) % 360)
      if (x < 135 || x > 211) b('#c4f8ee', x, 158 + (13 * i) % 23, 11, 2)
    }
  }
  if (job === 'pier') {
    for (let i = 0; i < 18; i++) b('#d5e7f8', (i * 47 + Math.floor(f.time / 28)) % W, (i * 31 + Math.floor(f.time / 12)) % H, 2, 8)
  }
  if (job === 'library' || job === 'fair') {
    for (let i = 0; i < 12; i++) b(sun, (i * 53 + Math.floor(f.time / 40)) % W, 20 + (i * 17) % 70, 3, 3)
  }
  // 出口随场景变化：木门、谷仓门、灯塔或集市牌楼。通关后灯亮。
  const open = phase === 'won'
  if (scene === 'harbor') {
    b('#8a4a2f', 154, 108, 52, 10)
    b(ink, 166, 28, 28, 82)
    for (let i = 0; i < 6; i++) b(i % 2 ? light : '#e25b45', 168, 36 + i * 12, 24, 10)
    b(open ? sun : '#ffd25a', 170, 40, 18, 10)
  } else if (scene === 'field') {
    for (const x of [154, 196]) b('#8a4a2f', x, 18, 10, 52)
    for (const y of [28, 44, 58]) b(open ? '#b7f2a0' : '#c4844e', 154, y, 52, 6)
  } else if (scene === 'market') {
    b('#a14c2c', 150, 18, 60, 8)
    b(open ? sun : '#f16d41', 156, 26, 48, 36)
    label(c, open ? '★' : 'IN', 180, 44, 16, ink)
  } else {
    b(ink, 151, 27, 58, 43)
    b(open ? '#fff9c4' : scene === 'room' ? '#8d5a3c' : '#754037', 156, 31, 48, 39)
    for (const x of [148, 202]) {
      b(ink, x, 22, 10, 52)
      b('#d58245', x + 2, 27, 6, 44)
      b(open ? sun : light, x, 17, 10, 9)
    }
    if (!open) {
      for (let i = 0; i < 6; i++) b(scene === 'room' ? '#f0d7b0' : '#af6642', 159 + 7 * i, 34, 6, 34)
      b(ink, 172, 43, 16, 16)
      b(sun, 170, 49, 20, 14)
      b(ink, 178, 53, 4, 6)
    }
  }
  if (open) {
    label(c, '★', 180, 48 + beat, 22, '#ed8930')
    for (let i = 0; i < 16; i++) b([light, sun, '#ff6583'][i % 3], (43 + i * 61) % W, (i * 41 + Math.floor(f.time / 16)) % H, 4, 6)
  }
  sign(gate.x, 6 + (phase === 'gate' ? beat : 0), phase === 'gate' ? '!' : `Nº ${f.level + 1}`)
  const station = stops[f.level]
  const points = spots(f.level)
  const wanted = [0, 1, 2].find(i => !f.visit.stamps.includes(i)) ?? -1
  station.words.forEach((word, i) => {
    const { x, y } = points[i]
    const got = f.visit.stamps.includes(i)
    const active = f.selected === i
    const dy = got ? 0 : beat
    if (play === 'grow') {
      b('#5c4030', x - 26, y + 6, 52, 18)
      b('#8a5a32', x - 22, y + 8, 44, 12)
      b('#3f2a1c', x - 18, y + 12, 36, 3)
      if (!got) {
        b('#2f7a3a', x - 2, y - 6 + dy, 4, 14)
        b('#7dce55', x - 8, y - 4 + dy, 8, 4)
        b('#7dce55', x + 2, y + dy, 8, 4)
      }
    } else if (play === 'load') {
      b('#8a5a32', x - 22, y - 8 + dy, 44, 30)
      b('#c4844e', x - 20, y - 16 + dy, 40, 12)
      b('#e7c07a', x - 18, y - 6 + dy, 36, 22)
    } else {
      b(shade, x - 24, y + 21, 48, 7)
      b(active || (play === 'order' && i === wanted) ? '#ed712e' : got ? '#39825d' : '#a26034', x - 24, y - 24 + dy, 48, 49)
      b(got ? '#b7f2a0' : sun, x - 22, y - 22 + dy, 44, 44)
      b(light, x - 20, y - 20 + dy, 40, 39)
    }
    if (play !== 'grow' || got) drawItem(c, word.text, x, y + dy - (play === 'load' && !got ? 4 : 0), play === 'load' && !got ? 24 : 36)
    if (got) {
      b('#198257', x + 11, y - 27, 17, 17)
      label(c, '✓', x + 20, y - 18, 14, light)
    } else if (play !== 'grow' && play !== 'load') {
      b(light, x - 30, y - 22 + dy, 12, 4)
      b(light, x - 26, y - 26 + dy, 4, 12)
    }
    if (phase === 'find' && (got || f.hints) && play !== 'order') sign(x, y + 22, word.text)
    if (play === 'order' && phase === 'find' && i === wanted) sign(x, y - 46, '?')
  })
  const npc = hostAt(f.level)
  person(c, npc, palettes[f.level % 4][3], 0, lookOf(f.level))
  const side = npc.x >= 180 ? -46 : 46
  sign(npc.x + side, npc.y - 24 + (phase === 'post' ? beat : 0), phase === 'post' ? `! ${station.host}` : station.host)
  if (f.target) {
    b('#fff6d8', f.target.x - 7, f.target.y - 2, 14, 4)
    b('#ed712e', f.target.x - 3, f.target.y - 5, 6, 6)
  }
  person(c, f.feet, '#f04b38', f.moving ? Math.round(2 * Math.sin(f.time / 50)) : 0)
  if (phase === 'gate') {
    const x = Math.round(f.feet.x) - 29
    const y = Math.round(f.feet.y) - 31 + beat
    b(ink, x - 6, y - 6, 14, 14)
    b(ink, x - 2, y + 6, 8, 15)
    b(ink, x + 4, y + 13, 7, 8)
    b(sun, x - 4, y - 4, 10, 10)
    b(sun, x, y + 5, 4, 14)
    b(sun, x + 4, y + 15, 5, 4)
    b(ink, x - 1, y - 1, 4, 4)
    b(light, x - 6, y - 6, 5, 4)
  }
}
