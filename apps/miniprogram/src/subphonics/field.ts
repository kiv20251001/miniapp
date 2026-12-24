import { spotAt, type Spot, type Unit } from './books'
import type { Point } from './game'
import type { Run } from './campaign'

// 地图坐标按可走的空地布点，避开原有居民、房门、宝箱和菜地。
const sites = {
  green: [86, 319], gate: [268, 145], lane: [383, 190], porch: [397, 548],
  desk: [639, 171], shop: [481, 179], class: [778, 57], grove: [824, 236],
  coast: [1250, 176], shells: [1116, 356], pier: [1233, 453], isle: [1287, 550],
  garden: [1017, 405], orchard: [798, 525], bank: [531, 520], lily: [475, 441],
  nest: [413, 601], den: [588, 735], field: [318, 772], hill: [77, 762],
  barn: [320, 1010], pen: [531, 1033], ford: [494, 791], spring: [704, 768],
  tunnel: [797, 1026], mine: [1005, 988], pine: [979, 786], wheel: [1102, 983],
  stall: [996, 298], sand: [1057, 152], stop: [777, 699], beach: [1083, 557],
  gardenGate: [402, 354], meadow: [145, 585], trail: [342, 614],
} as const
type Site = keyof typeof sites
const districts: Record<Spot, Site[]> = {
  school: ['desk', 'class', 'shop', 'lane', 'gate', 'green'],
  yard: ['green', 'gardenGate', 'porch', 'meadow', 'lane', 'gate'],
  clinic: ['green', 'meadow', 'porch', 'hill', 'gardenGate', 'trail'],
  park: ['garden', 'orchard', 'grove', 'stall', 'bank', 'spring'],
  zoo: ['nest', 'den', 'bank', 'spring', 'field', 'meadow'],
  drive: ['green', 'gate', 'lane', 'desk', 'grove', 'stall'],
  pitch: ['field', 'hill', 'meadow', 'trail', 'nest', 'ford'],
  barn: ['barn', 'pen', 'ford', 'hill', 'field', 'den'],
  shop: ['shop', 'lane', 'gate', 'desk', 'class', 'grove'],
  market: ['grove', 'class', 'desk', 'shop', 'stall', 'sand'],
  diner: ['stall', 'garden', 'orchard', 'grove', 'bank', 'shells'],
  trip: ['stop', 'spring', 'pine', 'beach', 'pier', 'coast'],
  fish: ['lily', 'bank', 'nest', 'orchard', 'garden', 'pier'],
  beach: ['shells', 'coast', 'pier', 'isle', 'beach', 'sand'],
  mill: ['wheel', 'pine', 'mine', 'isle', 'tunnel', 'spring'],
  cave: ['tunnel', 'mine', 'pine', 'spring', 'pen', 'wheel'],
}
const activities = {
  wildlife: ['catch', 'catch', 'find', 'catch', 'find', 'catch'],
  family: ['find', 'find', 'parcel', 'parcel', 'catch', 'catch'],
  party: ['find', 'parcel', 'catch', 'grow', 'parcel', 'find'],
  weather: ['find', 'fish', 'catch', 'catch', 'grow', 'find'],
  sport: ['catch', 'find', 'catch', 'parcel', 'catch', 'find'],
  classroom: ['find', 'catch', 'parcel', 'find', 'parcel', 'find'],
  farm: ['grow', 'catch', 'grow', 'catch', 'grow', 'parcel'],
  orchard: ['grow', 'grow', 'dig', 'grow', 'fish', 'grow'],
  expedition: ['dig', 'parcel', 'dig', 'catch', 'dig', 'find'],
  voyage: ['fish', 'dig', 'fish', 'parcel', 'catch', 'find'],
  market: ['find', 'parcel', 'grow', 'parcel', 'find', 'parcel'],
  town: ['find', 'catch', 'parcel', 'find', 'catch', 'find'],
} as const
export type Action = typeof activities[keyof typeof activities][number]
export type Discovery = Point & { index: number; word: string; action: Action }
export type Field = {
  host: Point
  name: string
  theme: Unit['theme']
  spots: Discovery[]
  collected: number[]
  pending: Record<number, number>
  parcel: number
  buddy: string
  wings: boolean
  crown: boolean
  ready: boolean
  flags: Point[]
}
export const GROW_MS = 6000
export const BITE_MS = 1600
const themed: Partial<Record<Unit['theme'], keyof typeof activities>> = {
  family: 'family', festival: 'party', weekend: 'party', play: 'sport', colors: 'sport',
  weather: 'weather', seasons: 'weather', greet: 'classroom', friends: 'classroom',
  home: 'family', community: 'market', rules: 'classroom', time: 'sport',
}
export function fieldSpots(unit: Unit): Discovery[] {
  const group = themed[unit.theme] ?? (unit.theme === 'animals' ? 'wildlife' : unit.spot === 'barn' ? 'farm'
    : unit.spot === 'park' || unit.spot === 'yard' ? 'orchard'
    : ['cave', 'mill'].includes(unit.spot) || unit.theme === 'space' ? 'expedition'
    : ['trip', 'beach', 'fish'].includes(unit.spot) ? 'voyage'
    : ['market', 'shop', 'diner'].includes(unit.spot) ? 'market' : 'town')
  const region = districts[unit.spot]
  const offset = unit.words.join('').length % 5
  return unit.words.map((word, index) => {
    // 保留首个发现点在任务发起地附近。同一区域的其他单元会改变寻找路线。
    const site = region[index === 0 ? 0 : 1 + ((index - 1 + offset) % 5)]
    const [x, y] = sites[site]
    let action: Action = activities[group][index]
    const waterside = ['bank', 'lily', 'pier', 'shells', 'isle', 'ford'].includes(site)
    if (action === 'fish' && !waterside) action = group === 'voyage' ? 'dig' : 'find'
    if (waterside && ['voyage', 'orchard', 'weather'].includes(group)) action = 'fish'
    return { x, y, word, index, action }
  })
}
export function hostAtUnit(unit: Unit): Point {
  const at = spotAt(unit.spot)
  if (unit.spot === 'yard') return { x: 153, y: 380 }
  if (unit.spot === 'school') return { x: 698, y: 106 }
  if (unit.spot === 'drive') return { x: 139, y: 316 }
  if (unit.spot === 'clinic') return { x: 83, y: 460 }
  if (unit.spot === 'market') return { x: 846, y: 106 }
  if (unit.spot === 'cave') return { x: 819, y: 929 }
  return { x: at.x + (unit.spot === 'mill' ? -65 : 64), y: at.y + 32 }
}
export function positionOf(spot: Discovery, now: number): Point {
  return spot.action === 'catch' ? {
    x: spot.x + Math.round(Math.sin(now / 950 + spot.index) * 18),
    y: spot.y + Math.round(Math.cos(now / 760 + spot.index) * 10),
  } : spot
}
export function fieldHit(field: Field, p: Point, now: number) {
  if (Math.abs(field.host.x - p.x) <= 24 && p.y >= field.host.y - 76 && p.y <= field.host.y + 8) return -1
  return field.spots.find(s => {
    if (field.collected.includes(s.index) || field.parcel === s.index) return false
    const at = positionOf(s, now)
    return Math.abs(p.x - at.x) <= 24 && p.y >= at.y - 34 && p.y <= at.y + 20
  })?.index
}
export function actionFor(spot: Discovery) {
  if (spot.action === 'fish' || spot.action === 'catch') return 'listen'
  if (spot.action === 'dig' || spot.action === 'grow') return 'repair'
  if (spot.action === 'parcel') return 'build'
  return 'hunt'
}
export function interact(spot: Discovery, run: Run, now: number, delivered = false) {
  const i = spot.index
  if (run.collected.includes(i)) return 'done'
  const at = run.pending[i]
  if (spot.action === 'parcel') {
    if (delivered && run.parcel === i) return 'play'
    if (run.parcel >= 0) return 'full'
    run.parcel = i
    return 'carry'
  }
  if (spot.action === 'grow' || spot.action === 'dig' || spot.action === 'fish') {
    const wait = spot.action === 'grow' ? GROW_MS : spot.action === 'fish' ? BITE_MS : 0
    if (!at) {
      run.pending[i] = now
      return spot.action
    }
    if (now - at < wait) return 'wait'
  }
  return 'play'
}
