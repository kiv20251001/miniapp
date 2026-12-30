import { stops } from './lessons'

export type Point = { x: number; y: number }
export const gate = { x: 180, y: 48 }
export const start = { x: 180, y: 264 }
export const W = 360
export const H = 308
export const WORLD_W = 1480
export const WORLD_H = 1120

// 关卡顺序不能打乱：单词仍按拼读进度走，每一站换成不同的生活差事和地图。
const jobs = [
  'mail', 'inn', 'shop', 'woods',
  'cook', 'platform', 'harbor', 'farm',
  'camp', 'hill', 'garage', 'pier',
  'library', 'diner', 'ranch', 'fair',
] as const
export type Job = typeof jobs[number]
export type Scene = 'village' | 'room' | 'field' | 'harbor' | 'hill' | 'market'
export type Play = 'seek' | 'order' | 'grow' | 'load'
export type Look = 'bunny' | 'cook' | 'farmer' | 'sailor' | 'ranger' | 'cat' | 'mechanic'

export function jobOf(level: number): Job {
  return jobs[level] || 'mail'
}

export function sceneOf(level: number): Scene {
  const job = jobOf(level)
  if (job === 'mail' || job === 'platform') return 'village'
  if (job === 'farm' || job === 'ranch') return 'field'
  if (job === 'harbor' || job === 'pier') return 'harbor'
  if (job === 'woods' || job === 'camp' || job === 'hill') return 'hill'
  if (job === 'fair') return 'market'
  return 'room'
}

export function playOf(level: number): Play {
  const job = jobOf(level)
  if (job === 'shop' || job === 'cook' || job === 'diner' || job === 'fair') return 'order'
  if (job === 'farm' || job === 'ranch') return 'grow'
  if (job === 'harbor' || job === 'pier' || job === 'garage' || job === 'camp') return 'load'
  return 'seek'
}

export function lookOf(level: number): Look {
  const job = jobOf(level)
  if (job === 'cook' || job === 'diner') return 'cook'
  if (job === 'farm' || job === 'ranch') return 'farmer'
  if (job === 'harbor' || job === 'pier') return 'sailor'
  if (job === 'woods' || job === 'hill') return 'ranger'
  if (job === 'camp') return 'bunny'
  if (job === 'shop' || job === 'fair') return 'cat'
  if (job === 'garage') return 'mechanic'
  return 'bunny'
}

const layouts: Record<Scene, { spots: Point[]; host: Point; water: boolean }> = {
  village: { spots: [{ x: 78, y: 110 }, { x: 287, y: 110 }, { x: 76, y: 232 }], host: { x: 277, y: 234 }, water: true },
  room: { spots: [{ x: 90, y: 148 }, { x: 180, y: 148 }, { x: 270, y: 148 }], host: { x: 300, y: 220 }, water: false },
  field: { spots: [{ x: 72, y: 210 }, { x: 288, y: 210 }, { x: 96, y: 252 }], host: { x: 200, y: 158 }, water: false },
  harbor: { spots: [{ x: 78, y: 236 }, { x: 282, y: 236 }, { x: 78, y: 268 }], host: { x: 78, y: 136 }, water: true },
  hill: { spots: [{ x: 78, y: 118 }, { x: 286, y: 128 }, { x: 86, y: 228 }], host: { x: 286, y: 228 }, water: false },
  market: { spots: [{ x: 72, y: 168 }, { x: 180, y: 168 }, { x: 292, y: 168 }], host: { x: 332, y: 236 }, water: false },
}

export function spots(level: number) {
  const places = layouts[sceneOf(level)].spots
  return places.map((_, i) => places[(i + level) % places.length])
}

export function hostAt(level: number) {
  return layouts[sceneOf(level)].host
}

const buildings = ['post office', 'shop', 'clinic'] as const
export function landmark(p: Point, level: number) {
  const scene = sceneOf(level)
  if (p.y < 72 && Math.abs(p.x - gate.x) < 42) return 'gate' as const
  if (scene === 'room') return null
  if (scene === 'market') return p.y < 130 && Math.abs(p.x - 180) > 50 ? 'shop' as const : null
  if (scene === 'field' || scene === 'hill') {
    if (p.x < 28 || p.x > 332) return 'tree' as const
    if (p.y > 274) return 'fence' as const
    return null
  }
  if (p.y < 74) {
    if (Math.abs(p.x - 72) <= 44) return buildings[level % 3]
    if (Math.abs(p.x - 286) <= 44) return buildings[(level + 1) % 3]
  }
  if (layouts[scene].water && p.y >= 150 && p.y <= 191) return Math.abs(p.x - 180) < 29 ? 'bridge' as const : 'river' as const
  if (p.x < 30 || p.x > 330 || (p.y > 285 && (p.x < 82 || p.x > 288))) return 'tree' as const
  if (scene === 'village' && p.y > 273 && (p.x < 146 || p.x > 216)) return 'fence' as const
  return null
}

// 有河的地图必须从桥上过；房间、集市、田地和山坡可以直接走过去。
export function route(from: Point, dest: Point, level = 0) {
  const to = {
    x: Math.min(324, Math.max(36, dest.x)),
    y: Math.min(282, Math.max(84, dest.y)),
  }
  const path = []
  if (layouts[sceneOf(level)].water) {
    const north = 142
    const south = 199
    if (to.y > north && to.y < south) to.x = 180
    if (from.y <= north && to.y > north) path.push({ x: 180, y: north })
    if (from.y >= south && to.y < south) path.push({ x: 180, y: south })
    if (to.y <= north && from.y > north) path.push({ x: 180, y: north })
    if (to.y >= south && from.y < south) path.push({ x: 180, y: south })
  }
  path.push(to)
  return path
}

export type Neighbor = {
  id: string
  name: string
  look: Look
  at: Point
  job: 'mail' | 'order' | 'grow' | 'load' | 'cook' | 'seek'
  word: number
  stop: number
}

// 六位居民一直待在镇上。差事各不相同，单词随当前课文更换。
export const neighbors: Neighbor[] = [
  { id: 'pip', name: 'Pip', look: 'bunny', at: { x: 200, y: 200 }, job: 'mail', word: 0, stop: 0 },
  { id: 'finn', name: 'Finn', look: 'ranger', at: { x: 96, y: 108 }, job: 'seek', word: 1, stop: 3 },
  { id: 'kit', name: 'Kit', look: 'cat', at: { x: 560, y: 150 }, job: 'order', word: 2, stop: 2 },
  { id: 'may', name: 'May', look: 'cook', at: { x: 520, y: 300 }, job: 'cook', word: -1, stop: 4 },
  { id: 'lou', name: 'Lou', look: 'farmer', at: { x: 150, y: 430 }, job: 'grow', word: 0, stop: 7 },
  { id: 'sam', name: 'Sam', look: 'sailor', at: { x: 620, y: 330 }, job: 'load', word: 1, stop: 6 },
]

export function stroll(_from: Point, dest: Point) {
  let x = Math.min(WORLD_W - 40, Math.max(40, dest.x))
  const y = Math.min(WORLD_H - 36, Math.max(72, dest.y))
  if (x > 1348 && (y < 400 || y > 470)) x = 1348
  return [{ x, y }]
}

export type Node = { id: string; word: string; x: number; y: number }
export type Critter = { id: string; word: string; x: number; y: number }
export type Block = { x: number; y: number; word: string }
export const plans = [
  { word: 'fence', materials: ['tree'] },
  { word: 'lamp', materials: ['coin'] },
  { word: 'hut', materials: ['tree', 'box'] },
  { word: 'mill', materials: ['tree', 'coin'] },
]
export function craftBlock(bag: string[], word: string) {
  const plan = plans.find(p => p.word === word)
  if (!plan) return null
  const next = [...bag]
  for (const material of plan.materials) {
    const i = next.indexOf(material)
    if (i < 0) return null
    next.splice(i, 1)
  }
  return [...next, word]
}

// 能砍、能挖、能劝走的东西都用课里已有的单词，点一下就有读音。
export const nodes: Node[] = [
  { id: 'oak1', word: 'tree', x: 48, y: 48 },
  { id: 'oak2', word: 'tree', x: 300, y: 96 },
  { id: 'oak3', word: 'tree', x: 900, y: 120 },
  { id: 'oak4', word: 'tree', x: 980, y: 220 },
  { id: 'rock1', word: 'box', x: 70, y: 690 },
  { id: 'rock2', word: 'pot', x: 250, y: 690 },
  { id: 'ore1', word: 'coin', x: 860, y: 680 },
  { id: 'ore2', word: 'star', x: 980, y: 700 },
  { id: 'oak5', word: 'tree', x: 1120, y: 160 },
  { id: 'oak6', word: 'tree', x: 360, y: 900 },
  { id: 'rock3', word: 'box', x: 900, y: 1000 },
  { id: 'ore3', word: 'coin', x: 1280, y: 620 },
]
export const critters: Critter[] = [
  { id: 'fox', word: 'fox', x: 40, y: 168 },
  { id: 'frog', word: 'frog', x: 90, y: 560 },
  { id: 'bird', word: 'bird', x: 860, y: 180 },
  { id: 'sheep', word: 'sheep', x: 560, y: 560 },
  { id: 'cow', word: 'cow', x: 760, y: 480 },
  { id: 'chick', word: 'chick', x: 460, y: 960 },
  { id: 'pig', word: 'pig', x: 1180, y: 980 },
]
// 菜地用蔬菜、水果和植物，轮换出现，不再每次都是 jam。
// 这些词用课里已有的音来拼，整词没有单独录音，所以不放进语音包。
export type GardenWord = { zh: string; text: string; kind: string; kindEn: string; parts: { letters: string; sound: string }[] }
export function spell(zh: string, text: string, kind: string, kindEn: string, pattern: string): GardenWord {
  const parts = pattern.split(' ').map(part => {
    const [letters, sound = letters] = part.split(':')
    return { letters, sound }
  })
  return { zh, text, kind, kindEn, parts }
}
export function fromLesson(text: string, kind: string, kindEn: string): GardenWord {
  const word = stops.flatMap(stop => stop.words).find(item => item.text === text)
  return { zh: word?.zh || text, text, kind, kindEn, parts: (word?.parts || []).map(part => ({ letters: part.letters, sound: part.sound })) }
}
export const garden: GardenWord[] = [
  spell('豌豆', 'pea', '蔬菜', 'a vegetable', 'p ea:ee'),
  spell('豆角', 'bean', '蔬菜', 'a vegetable', 'b ea:ee n'),
  spell('甜菜', 'beet', '蔬菜', 'a vegetable', 'b ee t'),
  spell('山药', 'yam', '蔬菜', 'a vegetable', 'y a m'),
  spell('豆荚', 'pod', '蔬菜', 'a vegetable', 'p o d'),
  spell('玉米', 'corn', '蔬菜', 'a vegetable', 'c or n'),
  spell('梨', 'pear', '水果', 'a fruit', 'p ear:air'),
  spell('李子', 'plum', '水果', 'a fruit', 'p l u m'),
  spell('无花果', 'fig', '水果', 'a fruit', 'f i g'),
  spell('桃子', 'peach', '水果', 'a fruit', 'p ea:ee ch'),
  spell('葡萄', 'grape', '水果', 'a fruit', 'g r a:ay p e:'),
  spell('坚果', 'nut', '水果', 'a fruit', 'n u t'),
  fromLesson('tree', '植物', 'a plant'),
  spell('叶子', 'leaf', '植物', 'a plant', 'l ea:ee f'),
  spell('种子', 'seed', '植物', 'a plant', 's ee d'),
  spell('花苞', 'bud', '植物', 'a plant', 'b u d'),
  spell('根', 'root', '植物', 'a plant', 'r oo t'),
  spell('玫瑰', 'rose', '植物', 'a plant', 'r o:oh se:z'),
  spell('藤', 'vine', '植物', 'a plant', 'v i:eye n e:'),
  spell('干草', 'hay', '植物', 'a plant', 'h ay'),
]
export function nextCrop(used: string[]) {
  const pool = garden.filter(item => !used.includes(item.text))
  const list = pool.length ? pool : garden
  return list[Math.floor(Math.random() * list.length)]
}
export const topics: Record<string, GardenWord[]> = {
  school: ['pen', 'bag', 'book', 'map'].map(text => fromLesson(text, '文具', 'a school thing')),
  clinic: [
    spell('药丸', 'pill', '健康', 'a health word', 'p i ll:l'),
    spell('休息', 'rest', '健康', 'a health word', 'r e s t'),
    spell('伤口', 'cut', '健康', 'a health word', 'c u t'),
  ],
  park: [
    ...garden.filter(item => item.kind === '植物'),
    fromLesson('bird', '公园', 'a park word'),
    spell('长椅', 'bench', '公园', 'a park word', 'b e n ch'),
    spell('小路', 'path', '公园', 'a park word', 'p a th'),
    spell('鸟巢', 'nest', '公园', 'a park word', 'n e s t'),
    spell('花朵', 'bloom', '公园', 'a park word', 'b l oo m'),
  ],
  trip: ['van', 'bike', 'boat', 'ship'].map(text => fromLesson(text, '出行', 'a trip word')),
  drive: [
    ...['van', 'bike', 'boat', 'ship', 'wheel'].map(text => fromLesson(text, '出行', 'a trip word')),
    spell('汽车', 'car', '出行', 'a trip word', 'c ar'),
    spell('公交', 'bus', '出行', 'a trip word', 'b u s'),
    spell('出租', 'cab', '出行', 'a trip word', 'c a b'),
    spell('地铁', 'rail', '出行', 'a trip word', 'r ai:ay l'),
    spell('路灯', 'lamp', '出行', 'a trip word', 'l a m p'),
  ],
  fish: [
    fromLesson('fish', '水生动物', 'a water animal'),
    fromLesson('frog', '水生动物', 'a water animal'),
    spell('螃蟹', 'crab', '水生动物', 'a water animal', 'c r a b'),
    spell('鳗鱼', 'eel', '水生动物', 'a water animal', 'ee l'),
    spell('蛤蜊', 'clam', '水生动物', 'a water animal', 'c l a m'),
    spell('鲨鱼', 'shark', '水生动物', 'a water animal', 'sh ar k'),
    spell('贝壳', 'shell', '水生动物', 'a water animal', 'sh e ll:l'),
    spell('鱼鳍', 'fin', '水生动物', 'a water animal', 'f i n'),
    spell('海豹', 'seal', '水生动物', 'a water animal', 's ea:ee l'),
    spell('鲸鱼', 'whale', '水生动物', 'a water animal', 'wh:w a:ay l e:'),
    spell('鳐鱼', 'ray', '水生动物', 'a water animal', 'r ay'),
    spell('鳕鱼', 'cod', '水生动物', 'a water animal', 'c o d'),
    spell('虾', 'shrimp', '水生动物', 'a water animal', 'sh r i m p'),
    spell('鱿鱼', 'squid', '水生动物', 'a water animal', 's qu:q i d'),
    spell('鸭子', 'duck', '水生动物', 'a water animal', 'd u ck:k'),
  ],
  diner: [
    fromLesson('jam', '食物', 'a food'),
    fromLesson('cake', '食物', 'a food'),
    fromLesson('milk', '食物', 'a food'),
    spell('汉堡', 'burger', '食物', 'a food', 'b ur:ir g er:ir'),
    spell('薯条', 'fries', '食物', 'a food', 'f r ie:eye s:z'),
    spell('米饭', 'rice', '食物', 'a food', 'r i:eye ce:s'),
    spell('火腿', 'ham', '食物', 'a food', 'h a m'),
    spell('汤', 'soup', '食物', 'a food', 's ou:oo p'),
    spell('馅饼', 'pie', '食物', 'a food', 'p ie:eye'),
    spell('茶', 'tea', '食物', 'a food', 't ea:ee'),
    spell('鸡蛋', 'egg', '食物', 'a food', 'e gg:g'),
    spell('吐司', 'toast', '食物', 'a food', 't oa:oh s t'),
    spell('面条', 'noodle', '食物', 'a food', 'n oo d le:l'),
    spell('薯片', 'chip', '食物', 'a food', 'ch i p'),
  ],
  market: [
    fromLesson('pot', '餐具', 'tableware'),
    fromLesson('spoon', '餐具', 'tableware'),
    fromLesson('fork', '餐具', 'tableware'),
    fromLesson('cup', '餐具', 'tableware'),
    fromLesson('toy', '玩具', 'a toy'),
    fromLesson('hat', '物品', 'a thing'),
    fromLesson('bag', '物品', 'a thing'),
    fromLesson('sock', '物品', 'a thing'),
    fromLesson('book', '物品', 'a thing'),
    fromLesson('kite', '玩具', 'a toy'),
    fromLesson('box', '物品', 'a thing'),
    spell('娃娃', 'doll', '玩具', 'a toy', 'd o ll:l'),
    spell('鼓', 'drum', '玩具', 'a toy', 'd r u m'),
    spell('铃铛', 'bell', '玩具', 'a toy', 'b e ll:l'),
    spell('卡片', 'card', '物品', 'a thing', 'c ar d'),
    spell('盘子', 'dish', '餐具', 'tableware', 'd i sh'),
    spell('碗', 'bowl', '餐具', 'tableware', 'b ow:oh l'),
    spell('碟子', 'plate', '餐具', 'tableware', 'p l a:ay t e:'),
    spell('杯子', 'mug', '餐具', 'tableware', 'm u g'),
    spell('锅', 'pan', '餐具', 'tableware', 'p a n'),
    spell('盖子', 'lid', '餐具', 'tableware', 'l i d'),
    spell('肥皂', 'soap', '物品', 'a thing', 's oa:oh p'),
  ],
  shop: ['hat', 'bag', 'pen', 'sock', 'book', 'toy', 'map', 'kite'].map(text => fromLesson(text, '物品', 'a thing')),
  zoo: [
    ...['cat', 'pig', 'fox', 'yak', 'chick', 'frog', 'bird', 'cow', 'sheep'].map(text => fromLesson(text, '动物', 'an animal')),
    spell('幼崽', 'cub', '动物', 'an animal', 'c u b'),
    spell('小狗', 'pup', '动物', 'an animal', 'p u p'),
    spell('母鸡', 'hen', '动物', 'an animal', 'h e n'),
    spell('蜜蜂', 'bee', '动物', 'an animal', 'b ee'),
    spell('蚂蚁', 'ant', '动物', 'an animal', 'a n t'),
    spell('飞蛾', 'moth', '动物', 'an animal', 'm o th'),
  ],
  pitch: [
    spell('球', 'ball', '运动', 'a sport', 'b a:aw ll:l'),
    spell('踢', 'kick', '运动', 'a sport', 'k i ck:k'),
    spell('球门', 'goal', '运动', 'a sport', 'g oa:oh l'),
    spell('队伍', 'team', '运动', 'a sport', 't ea:ee m'),
    spell('比赛', 'game', '运动', 'a sport', 'g a:ay m e:'),
    spell('跑', 'run', '运动', 'a sport', 'r u n'),
    spell('跳', 'jump', '运动', 'a sport', 'j u m p'),
    spell('游泳', 'swim', '运动', 'a sport', 's w i m'),
    spell('球棒', 'bat', '运动', 'a sport', 'b a t'),
    spell('球网', 'net', '运动', 'a sport', 'n e t'),
    spell('赛跑', 'race', '运动', 'a sport', 'r a:ay ce:s'),
    spell('单脚跳', 'hop', '运动', 'a sport', 'h o p'),
    spell('脚', 'foot', '运动', 'a sport', 'f oo:shortoo t'),
    spell('传球', 'pass', '运动', 'a sport', 'p a ss:s'),
    spell('篮筐', 'hoop', '运动', 'a sport', 'h oo p'),
    spell('泳池', 'pool', '运动', 'a sport', 'p oo l'),
  ],
  beach: [
    spell('沙子', 'sand', '海边', 'a beach word', 's a n d'),
    spell('海浪', 'wave', '海边', 'a beach word', 'w a:ay v e:'),
    spell('贝壳', 'shell', '海边', 'a beach word', 'sh e ll:l'),
    fromLesson('boat', '海边', 'a beach word'),
    fromLesson('sun', '海边', 'a beach word'),
  ],
  pier: [
    fromLesson('boat', '码头', 'a pier word'),
    fromLesson('ship', '码头', 'a pier word'),
    spell('码头', 'dock', '码头', 'a pier word', 'd o ck:k'),
    spell('绳子', 'rope', '码头', 'a pier word', 'r o:oh p e:'),
    fromLesson('wheel', '码头', 'a pier word'),
  ],
  mill: [
    spell('风车', 'mill', '田野', 'a mill word', 'm i ll:l'),
    spell('风', 'wind', '田野', 'a mill word', 'w i n d'),
    spell('玉米', 'corn', '田野', 'a mill word', 'c or n'),
    spell('干草', 'hay', '田野', 'a mill word', 'h ay'),
    fromLesson('wheel', '田野', 'a mill word'),
  ],
  barn: [
    spell('谷仓', 'barn', '农场', 'a barn word', 'b ar n'),
    spell('干草', 'hay', '农场', 'a barn word', 'h ay'),
    spell('母鸡', 'hen', '农场', 'a barn word', 'h e n'),
    fromLesson('cow', '农场', 'a barn word'),
    fromLesson('pig', '农场', 'a barn word'),
    fromLesson('sheep', '农场', 'a barn word'),
  ],
  cave: [
    spell('山洞', 'cave', '山洞', 'a cave word', 'c a:ay v e:'),
    spell('石头', 'rock', '山洞', 'a cave word', 'r o ck:k'),
    spell('宝石', 'gem', '山洞', 'a cave word', 'g:j e m'),
    spell('球棒', 'bat', '山洞', 'a cave word', 'b a t'),
    fromLesson('coin', '山洞', 'a cave word'),
  ],
}
export function nextTopic(id: string, last = '') {
  const list = topics[id] || garden
  const pool = list.filter(item => item.text !== last)
  const choices = pool.length ? pool : list
  return choices[Math.floor(Math.random() * choices.length)]
}
export function sampleTopic(id: string, count: number, used: string[] = []) {
  const all = topics[id] || []
  const fresh = all.filter(item => !used.includes(item.text))
  const pool = fresh.length >= count ? fresh : all
  const copy = [...pool]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]
    copy[i] = copy[j]
    copy[j] = swap
  }
  return copy.slice(0, count)
}
export const albumKeys = ['zoo', 'fish', 'pitch', 'drive', 'market', 'diner', 'park'] as const
export type AlbumKey = typeof albumKeys[number]
function wordsOf(key: AlbumKey) {
  if (key === 'drive') return [...topics.drive, ...topics.trip]
  if (key === 'market') return [...topics.market, ...topics.shop]
  if (key === 'park') return [...topics.park, ...garden]
  return topics[key] || []
}
const albumAllow = Object.fromEntries(albumKeys.map(key => [key, new Set(wordsOf(key).map(item => item.text))])) as Record<AlbumKey, Set<string>>
export function albumOf(id: string): AlbumKey | '' {
  if (id === 'shop') return 'market'
  if (id === 'trip' || id === 'crossing') return 'drive'
  if (id === 'lake') return 'fish'
  return (albumKeys as readonly string[]).includes(id) ? id as AlbumKey : ''
}
export function freshAlbum() {
  return Object.fromEntries(albumKeys.map(key => [key, [] as string[]]))
}
export function freshRanks() {
  return Object.fromEntries(albumKeys.map(key => [key, 0]))
}
export function collectWord(album: Record<string, string[]>, id: string, word: string) {
  const key = albumOf(id)
  if (!key || !word || !albumAllow[key].has(word)) return { album, added: false }
  const list = album[key] || []
  if (list.includes(word)) return { album, added: false }
  return { album: { ...album, [key]: [...list, word].slice(0, 24) }, added: true }
}
export function rankCost(level: number) {
  return [4, 8, 12][level] || 0
}
export function badgeAt(key: string): Point {
  if (key === 'fish') {
    const lake = placeBy('lake')
    return { x: lake.x - 36, y: lake.y - 40 }
  }
  if (key === 'drive') {
    const spot = placeBy('crossing')
    return { x: spot.x - 28, y: spot.y - 48 }
  }
  const place = placeBy(key)
  return { x: place.x + 62, y: place.y - 54 }
}
export function findTopic(text: string) {
  for (const list of Object.values(topics)) {
    const found = list.find(item => item.text === text)
    if (found) return found
  }
  return garden.find(item => item.text === text) || null
}
export const cropWords = garden.map(item => item.text)
export const foodWords = ['jam', 'cake', 'milk', 'cup']
export const shopWords = ['hat', 'bag', 'pen', 'sock', 'book', 'toy', 'map']
export const marketWords = ['jam', 'milk', 'cake', 'cup', 'pot', 'spoon', 'fork']
export const menuWords = ['jam', 'cake', 'milk']
export const rideWords = ['van', 'bike', 'boat', 'ship', 'wheel']
export const animalWords = ['cat', 'pig', 'fox', 'yak', 'chick', 'frog', 'bird', 'cow', 'sheep']
export const fishWords = ['fish']

export function pickWord(pool: string[], tier: number, salt = 0) {
  const lesson = (stops[tier]?.words || []).map(word => word.text).filter(word => pool.includes(word))
  const list = lesson.length ? lesson : pool
  return list[Math.abs(salt) % list.length] || pool[0]
}

export type Place = { id: string; x: number; y: number; kind: 'shop' | 'market' | 'diner' | 'zoo' | 'crossing' | 'lake' | 'school' | 'clinic' | 'park' | 'trip' | 'pitch' | 'beach' | 'pier' | 'mill' | 'barn' | 'cave' }
export const places: Place[] = [
  { id: 'shop', kind: 'shop', x: 430, y: 100 },
  { id: 'market', kind: 'market', x: 760, y: 120 },
  { id: 'diner', kind: 'diner', x: 900, y: 300 },
  { id: 'crossing', kind: 'crossing', x: 100, y: 250 },
  { id: 'zoo', kind: 'zoo', x: 480, y: 680 },
  { id: 'lake', kind: 'lake', x: 600, y: 460 },
  { id: 'school', kind: 'school', x: 640, y: 70 },
  { id: 'clinic', kind: 'clinic', x: 48, y: 380 },
  { id: 'park', kind: 'park', x: 860, y: 420 },
  { id: 'trip', kind: 'trip', x: 700, y: 640 },
  { id: 'pitch', kind: 'pitch', x: 280, y: 700 },
  { id: 'beach', kind: 'beach', x: 1180, y: 280 },
  { id: 'pier', kind: 'pier', x: 1320, y: 430 },
  { id: 'mill', kind: 'mill', x: 1180, y: 900 },
  { id: 'barn', kind: 'barn', x: 420, y: 940 },
  { id: 'cave', kind: 'cave', x: 860, y: 980 },
]
export function placeBy(id: string) {
  return places.find(place => place.id === id) || places[0]
}
export function menuAt(place: Point) {
  return [-72, 0, 72].map(dx => ({ x: place.x + dx, y: place.y - 78 }))
}
export function rideAt(seen: string[]): Point {
  const spot = placeBy('crossing')
  return seen.includes('drive') ? { x: spot.x + 100, y: spot.y } : spot
}

export function critterAt(c: Critter, time: number): Point {
  return {
    x: c.x + Math.round(Math.sin(time / 700 + c.x) * 16),
    y: c.y + Math.round(Math.cos(time / 900 + c.y) * 10),
  }
}
export function canBuild(p: Point, builds: Block[], restoring = false) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return false
  // 新建时给地标和采集点留出空间；旧存档的摆件仍可以收回。
  if (!restoring && places.some(q => Math.abs(q.x - p.x) < 55 && Math.abs(q.y - p.y) < 56)) return false
  if (!restoring && nodes.some(q => Math.abs(q.x - p.x) < 36 && Math.abs(q.y - p.y) < 36)) return false
  if (p.x < 48 || p.y < 80 || p.x > WORLD_W - 48 || p.y > WORLD_H - 48) return false
  if (p.x > 430 && p.x < 700 && p.y > 360 && p.y < 510) return false
  if (p.x > 1360) return false
  if (p.y > 820 && p.y < 868 && (p.x < 470 || p.x > 530)) return false
  const onRoad = (p.y >= 228 && p.y <= 272 && ((p.x >= 40 && p.x <= 440) || (p.x >= 700 && p.x <= 1440)))
    || (p.x >= 160 && p.x <= 204)
    || (p.y >= 612 && p.y <= 650 && p.x >= 40 && p.x <= 1440)
    || (p.x >= 1160 && p.x <= 1204 && p.y >= 250 && p.y <= 1080)
    || (p.y >= 900 && p.y <= 936 && p.x >= 80 && p.x <= 1400)
  if (onRoad) return false
  if (p.x >= 210 && p.x <= 390 && p.y >= 250 && p.y <= 560) return false
  if (neighbors.some(n => Math.hypot(n.at.x - p.x, n.at.y - p.y) < 54)) return false
  if (builds.some(b => Math.hypot(b.x - p.x, b.y - p.y) < 36)) return false
  return true
}

export type Crop = { i: number; word: string; at: number }
export const RIPE_MS = 20000
export const yardHouse = { x: 248, y: 292 }
export const yardWater = { x: 248, y: 400 }
export const yardPet = { x: 250, y: 448 }
export const palHome = { x: 400, y: 262 }
export type Pal = { word: string; care: number; fed: number; played: number }
export function freshPal(): Pal {
  return { word: 'cat', care: 0, fed: 0, played: 0 }
}
export function palStage(care: number) {
  if (care >= 12) return 3
  if (care >= 7) return 2
  if (care >= 3) return 1
  return 0
}
export function palHungry(pal: Pal, now = Date.now()) {
  return now - pal.fed > 50000
}
export function palMood(pal: Pal, now = Date.now()) {
  if (!pal.played || now - pal.played > 80000) return 0
  if (now - pal.played > 40000) return 1
  return 2
}
export function plotAt(i: number): Point {
  return { x: 332, y: 286 + i * 46 }
}
export function plotCount(grown: number, rank = 0) {
  let count = 1
  if (grown >= 12) count = 6
  else if (grown >= 9) count = 5
  else if (grown >= 6) count = 4
  else if (grown >= 3) count = 3
  else if (grown >= 1) count = 2
  return Math.min(6, count + Math.max(0, rank))
}
export function houseCap(grown: number) {
  if (grown >= 9) return 4
  if (grown >= 5) return 3
  if (grown >= 2) return 2
  return 1
}
export function petSlots(grown: number) {
  if (grown >= 8) return 2
  return grown >= 4 ? 1 : 0
}
const petLadder = ['cat', 'pig', 'fox', 'fish', 'frog', 'bird', 'cow', 'sheep']
const petTier = [0, 2, 3, 6, 8, 13, 14, 15]
export function nextPet(tier: number, pets: string[]) {
  let word = ''
  petLadder.forEach((name, i) => {
    if (name === 'fish') return
    if (petTier[i] <= tier && !pets.includes(name)) word = name
  })
  return word
}
export function ripe(crop: Crop, now = Date.now()) {
  return now - crop.at >= RIPE_MS
}

export type TownSave = {
  stars: number
  tier: number
  helped: string[]
  bag: string[]
  builds: Block[]
  gone: string[]
  calm: string[]
  grown: number
  house: number
  crops: Crop[]
  pond: number
  pets: string[]
  pal: Pal
  seen: string[]
  pantry: string[]
  picnic: { word: string; at: number } | null
  cheers: string[]
  album: Record<string, string[]>
  ranks: Record<string, number>
  book: string
  unit: number
  beat: number
}
export function freshTown(): TownSave {
  return { stars: 0, tier: 0, helped: [], bag: [], builds: [], gone: [], calm: [], grown: 0, house: 0, crops: [], pond: 0, pets: [], pal: freshPal(), seen: [], pantry: [], picnic: null, cheers: [], album: freshAlbum(), ranks: freshRanks(), book: '', unit: 0, beat: 0 }
}
export function restoreTown(data: unknown): TownSave {
  const blank = freshTown()
  if (!data || typeof data !== 'object') return blank
  const row = data as Partial<TownSave>
  const ids = new Set(neighbors.map(n => n.id))
  const nodeIds = new Set(nodes.map(n => n.id))
  const critterIds = new Set(critters.map(n => n.id))
  const words = new Set([...nodes, ...critters, ...plans].map(n => n.word))
  const helped = Array.isArray(row.helped)
    ? [...new Set(row.helped.filter((id): id is string => typeof id === 'string' && ids.has(id)))]
    : []
  const bag = Array.isArray(row.bag) ? row.bag.filter((w): w is string => typeof w === 'string' && words.has(w)).slice(0, 8) : []
  const builds = (Array.isArray(row.builds) ? row.builds : []).flatMap(raw => {
    if (!raw || typeof raw !== 'object') return []
    const block = raw as { x?: unknown; y?: unknown; word?: unknown }
    const x = Math.round(Number(block.x))
    const y = Math.round(Number(block.y))
    if (typeof block.word !== 'string' || !words.has(block.word) || !canBuild({ x, y }, [], true)) return []
    return [{ x, y, word: block.word }]
  }).slice(0, 24)
  const crops = (Array.isArray(row.crops) ? row.crops : []).flatMap(raw => {
    if (!raw || typeof raw !== 'object') return []
    const crop = raw as { i?: unknown; word?: unknown; at?: unknown }
    const i = Math.floor(Number(crop.i))
    const at = Math.floor(Number(crop.at))
    if (i < 0 || i > 5 || typeof crop.word !== 'string' || !/^[a-z]+$/.test(crop.word) || !Number.isFinite(at)) return []
    return [{ i, word: crop.word, at }]
  }).slice(0, 6)
  return {
    stars: Math.max(0, Math.floor(Number(row.stars) || 0)),
    tier: Math.min(15, Math.max(0, Math.floor(Number(row.tier) || 0))),
    helped,
    bag,
    builds,
    gone: Array.isArray(row.gone) ? row.gone.filter((id): id is string => typeof id === 'string' && nodeIds.has(id)) : [],
    calm: Array.isArray(row.calm) ? row.calm.filter((id): id is string => typeof id === 'string' && critterIds.has(id)) : [],
    grown: Math.max(0, Math.floor(Number(row.grown) || 0)),
    house: Math.min(4, Math.max(0, Math.floor(Number(row.house) || 0))),
    crops,
    pond: Math.min(2, Math.max(0, Math.floor(Number(row.pond) || 0))),
    pets: Array.isArray(row.pets) ? row.pets.filter((w): w is string => typeof w === 'string' && animalWords.includes(w)).slice(0, 4) : [],
    pal: restorePal(row.pal),
    seen: Array.isArray(row.seen) ? [...new Set(row.seen.filter((id): id is string => typeof id === 'string' && ['shop', 'market', 'diner', 'drive', 'fish', 'zoo', 'school', 'clinic', 'park', 'trip', 'pitch', 'beach', 'pier', 'mill', 'barn', 'cave'].includes(id)))] : [],
    pantry: Array.isArray(row.pantry) ? row.pantry.filter((w): w is string => typeof w === 'string' && (foodWords.includes(w) || cropWords.includes(w))).slice(-6) : [],
    picnic: row.picnic && typeof row.picnic === 'object' && typeof row.picnic.word === 'string' && (foodWords.includes(row.picnic.word) || cropWords.includes(row.picnic.word)) ? { word: row.picnic.word, at: Math.floor(Number(row.picnic.at) || 0) } : null,
    cheers: Array.isArray(row.cheers) ? row.cheers.filter((id): id is string => typeof id === 'string' && (id === 'town' || id === 'course' || /^go\d+$/.test(id))) : [],
    album: restoreAlbum(row.album),
    ranks: restoreRanks(row.ranks),
    book: typeof row.book === 'string' && /^[a-z0-9]+$/.test(row.book) ? row.book : '',
    unit: Math.max(0, Math.floor(Number(row.unit) || 0)),
    beat: Math.min(20, Math.max(0, Math.floor(Number(row.beat) || 0))),
  }
}
function restoreAlbum(raw: unknown) {
  const src = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  return Object.fromEntries(albumKeys.map(key => {
    const list = Array.isArray(src[key]) ? src[key].filter((word): word is string => typeof word === 'string' && albumAllow[key].has(word)) : []
    return [key, [...new Set(list)].slice(0, 24)]
  }))
}
function restoreRanks(raw: unknown) {
  const src = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  return Object.fromEntries(albumKeys.map(key => [key, Math.min(3, Math.max(0, Math.floor(Number(src[key]) || 0)))]))
}
function restorePal(data: unknown): Pal {
  const blank = freshPal()
  if (!data || typeof data !== 'object') return blank
  const pal = data as Partial<Pal>
  return {
    word: typeof pal.word === 'string' && petLadder.includes(pal.word) ? pal.word : blank.word,
    care: Math.max(0, Math.floor(Number(pal.care) || 0)),
    fed: Math.max(0, Math.floor(Number(pal.fed) || 0)),
    played: Math.max(0, Math.floor(Number(pal.played) || 0)),
  }
}
export function propOf(n: Neighbor): Point {
  const { x, y } = n.at
  if (n.job === 'mail') return { x: x + 96, y }
  if (n.job === 'grow') return { x: x + 92, y: y + 6 }
  if (n.job === 'load') return { x: x - 96, y: y + 4 }
  if (n.job === 'seek') return { x: x + 84, y: y + 34 }
  return { x, y: y + 72 }
}
export function goodsOf(n: Neighbor): Point[] {
  return [-78, 0, 78].map(dx => ({ x: n.at.x + dx, y: n.at.y + 74 }))
}

export function mix<T>(input: T[]) {
  const out = [...input]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  if (out.every((x, i) => x === input[i])) out.push(out.shift()!)
  return out
}

export function tiles(answer: string[], sentence: boolean) {
  if (sentence) return mix(answer)
  const extras = mix([...('aeioubdptsmn')].filter(x => !answer.includes(x)))
  return mix([...answer, ...extras.slice(0, 2)])
}

export type Visit = {
  stamps: number[]
  written: number[]
  done: boolean
}
export const fresh = (): Visit => ({ stamps: [], written: [], done: false })
export function restore(data: unknown, count: number): Visit[] {
  if (!Array.isArray(data)) return [fresh()]
  const rows: Visit[] = []
  const valid = (arr: unknown) => Array.isArray(arr)
    ? [...new Set<number>(arr.filter(n => [0, 1, 2].includes(n)))] : []
  for (let i = 0; i < count; i++) {
    const stamps = valid(data[i]?.stamps)
    const written = stamps.length === 3 ? valid(data[i]?.written) : []
    const done = written.length === 3 && data[i]?.done === true
    rows.push({ stamps, written, done })
    if (!done) break
  }
  return rows
}

export function goal(visit: Visit) {
  if (visit.done) return 'won'
  if (visit.stamps.length < 3) return 'find'
  return visit.written.length < 3 ? 'post' : 'gate'
}
