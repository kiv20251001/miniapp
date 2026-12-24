// 路上的障碍和道具都是原创的。躲开、跳开或挥开，不做成对打。
export type Mover = { id: string; word: string; x: number; y: number; stunned: boolean }
export type Spark = { x: number; y: number; born: number; kind: 'spark' | 'dust' | 'burst' }
export type Crate = { id: string; x: number; y: number }
export type Pad = { id: string; x: number; y: number }
export type SwitchPad = { id: string; x: number; y: number; lit: boolean }

const lanes = [
  { id: 'bike', word: 'bike', y: 248, x0: 70, x1: 430, speed: 0.045 },
  { id: 'bus', word: 'bus', y: 632, x0: 160, x1: 920, speed: 0.028 },
  { id: 'bee', word: 'bee', y: 470, x0: 500, x1: 820, speed: 0.055 },
  { id: 'rain', word: 'rain', y: 150, x0: 700, x1: 990, speed: 0.032 },
  { id: 'car', word: 'car', y: 360, x0: 220, x1: 760, speed: 0.038 },
  { id: 'van', word: 'van', y: 248, x0: 1040, x1: 1320, speed: 0.034 },
  { id: 'cab', word: 'cab', y: 920, x0: 200, x1: 1100, speed: 0.03 },
]
const drops = [
  { id: 'star', word: 'star', x: 540, y: 210 },
  { id: 'shield', word: 'hat', x: 150, y: 510 },
  { id: 'boots', word: 'sock', x: 840, y: 340 },
  { id: 'heart', word: 'cup', x: 360, y: 560 },
  { id: 'magnet', word: 'pin', x: 680, y: 500 },
  { id: 'key', word: 'pin', x: 220, y: 430 },
  { id: 'star-east', word: 'star', x: 1240, y: 340 },
  { id: 'heart-south', word: 'cup', x: 640, y: 1000 },
]
export const chests = [
  { id: 'chest-a', x: 300, y: 190 },
  { id: 'chest-b', x: 760, y: 560 },
  { id: 'chest-c', x: 120, y: 640 },
  { id: 'chest-d', x: 900, y: 1040 },
]
export const lockedChest = { id: 'chest-lock', x: 500, y: 300 }
export const pads: Pad[] = [
  { id: 'pad-a', x: 180, y: 330 },
  { id: 'pad-b', x: 620, y: 250 },
  { id: 'pad-c', x: 860, y: 470 },
  { id: 'pad-d', x: 1180, y: 520 },
  { id: 'pad-e', x: 640, y: 960 },
]
export const crateHomes: Crate[] = [
  { id: 'crate-a', x: 250, y: 520 },
  { id: 'crate-b', x: 700, y: 180 },
]
export const switches = [
  { id: 'switch-a', x: 330, y: 520 },
  { id: 'switch-b', x: 780, y: 180 },
]
export const flags = [
  { x: 140, y: 200 },
  { x: 900, y: 220 },
  { x: 480, y: 640 },
  { x: 1260, y: 200 },
  { x: 300, y: 1000 },
]
export const stones = [
  { id: 'stone-a', x: 200, y: 844 },
  { id: 'stone-b', x: 280, y: 844 },
  { id: 'stone-c', x: 360, y: 844 },
  { id: 'stone-d', x: 620, y: 844 },
  { id: 'stone-e', x: 700, y: 844 },
]
export const boat = { id: 'boat', x: 1360, y: 430 }
export const millWheel = { id: 'mill', x: 1180, y: 860 }

export function hazardsAt(move: number, stun: Record<string, { until: number; x: number; y: number }>, now = move): Mover[] {
  return lanes.map(lane => {
    const held = stun[lane.id]
    if (held && held.until > now) return { id: lane.id, word: lane.word, x: held.x, y: held.y, stunned: true }
    const span = lane.x1 - lane.x0
    const travel = (move * lane.speed) % (span * 2)
    const x = travel < span ? lane.x0 + travel : lane.x1 - (travel - span)
    return { id: lane.id, word: lane.word, x, y: lane.y, stunned: false }
  })
}

export function lootAt(time: number, taken: Record<string, number>): Mover[] {
  return drops
    .filter(drop => time - (taken[drop.id] || 0) > 16000)
    .map(drop => ({ ...drop, stunned: false }))
}

export function chestsAt(time: number, opened: Record<string, number>, unlocked: boolean): Mover[] {
  const list = chests
    .filter(chest => time - (opened[chest.id] || 0) > 18000)
    .map(chest => ({ id: chest.id, word: 'box', x: chest.x, y: chest.y, stunned: false }))
  if (unlocked && time - (opened[lockedChest.id] || 0) > 22000) {
    list.push({ id: lockedChest.id, word: 'box', x: lockedChest.x, y: lockedChest.y, stunned: true })
  } else if (!unlocked) {
    list.push({ id: lockedChest.id, word: 'box', x: lockedChest.x, y: lockedChest.y, stunned: false })
  }
  return list
}

export function nearest<T extends { x: number; y: number }>(list: T[], x: number, y: number, reach: number) {
  let best: T | undefined
  let gap = reach
  for (const item of list) {
    const distance = Math.hypot(item.x - x, item.y - y)
    if (distance <= gap) {
      gap = distance
      best = item
    }
  }
  return best
}

export function fallingStar(time: number) {
  const cycle = 9000
  const age = time % cycle
  if (age > 4200) return null
  const lane = Math.floor(time / cycle) % 5
  const x = [260, 560, 820, 1180, 480][lane]
  return { id: 'fall', word: 'star', x, y: 90 + age * 0.08, stunned: false }
}

export function flagAt(time: number) {
  const cycle = 22000
  const age = time % cycle
  if (age > 12000) return null
  const spot = flags[Math.floor(time / cycle) % flags.length]
  return { id: 'flag', word: 'flag', x: spot.x, y: spot.y, stunned: false }
}
