<script setup lang="ts">
import { computed, ref } from 'vue'
import { onHide, onReady, onShareAppMessage, onShareTimeline, onShow, onUnload } from '@dcloudio/uni-app'
import PageHeader from '@/components/PageHeader.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useFamilyPage } from '@/composables/useFamilyPage'
import { usePageBackground, useThemePage } from '@/utils/wx-theme'
import { TOOL_SHARE_TITLES, toolMoments, toolShare, useSearchTitle } from '@/utils/share'
import { isEn, t } from '@/i18n'
import { albumKeys, albumOf, animalWords, badgeAt, canBuild, collectWord, critterAt, critters, cropWords, findTopic, fishWords, foodWords, garden, goodsOf, houseCap, menuAt, neighbors, nextCrop, nextPet, nextTopic, nodes, palHome, palHungry, palMood, palStage, petSlots, pickWord, placeBy, places, plotAt, plotCount, propOf, rankCost, restoreTown, ripe, RIPE_MS, sampleTopic, tiles, WORLD_H, yardHouse, yardPet, yardWater, type GardenWord, type Neighbor, type Place, type Point } from './game'
import { ipa, stops, tokens, voiceKeys, wordKey, type Word } from './lessons'
import { useVoice } from './voice'
import { useMap } from './map'

useFamilyPage()
const themeClass = useThemePage()
const pageBg = usePageBackground()
onShareAppMessage(() => toolShare('phonics', '/subphonics/index'))
onShareTimeline(() => toolMoments('phonics'))
useSearchTitle(() => t(TOOL_SHARE_TITLES.phonics))

const SAVE = 'uday-phonics-town-v2'
const GUIDE = 'uday-phonics-guide-v1'
function read(key: string) {
  try { return uni.getStorageSync(key) } catch { return null }
}
const progress = ref(restoreTown(read(SAVE)))
const station = computed(() => stops[progress.value.tier])
const words = computed(() => station.value.words)
const stars = computed(() => progress.value.stars)
const helped = computed(() => progress.value.helped)
const finished = computed(() => progress.value.tier === stops.length - 1 && helped.value.length >= 1)
const talkId = ref<string | null>(null)
const taskId = ref<string | null>(null)
const talking = computed(() => neighbors.find(n => n.id === talkId.value) || null)
const task = computed(() => neighbors.find(n => n.id === taskId.value) || null)
const speaker = computed(() => talking.value?.name || task.value?.name || 'Town')
const canAccept = computed(() => {
  const who = talking.value
  return !!who && !finished.value && !helped.value.includes(who.id)
})
const en = computed(isEn)
const saveFailed = ref(false)
const guide = ref(false)
const help = ref(false)
const mode = ref<'walk' | 'talk' | 'blend' | 'spell' | 'reply'>('walk')
const index = ref(-1)
const craft = ref<Word | GardenWord | null>(null)
const craftKind = ref<'chop' | 'shoo' | 'raise' | 'plant' | 'water' | 'reap' | 'dig' | 'keep' | 'feed' | 'play' | 'form' | 'buy' | 'serve' | 'drive' | 'fish' | 'zoo' | 'visit' | ''>('')
const spellNote = ref<{ rule: string; ruleEn: string } | null>(null)
const lastPick = ref<Record<string, string>>({})
const spoken = new Set(voiceKeys())
const craftId = ref('')
const hold = ref(-1)
const clock = ref(Date.now())
const bill = ref<{ words: string[] } | null>(null)
const riding = ref(false)
const bite = ref(0)
const joy = ref(0)
const leap = ref<{ word: string; at: number } | null>(null)
const award = ref<{ kicker: string; english: string; rule: string; ruleEn: string; stars: number } | null>(null)
const patterns = ['短元音 a', '短元音 e', '短元音 i', '短元音 o', '短元音 u', 'qu 和长音 ee', 'sh 音', 'ch th ng', '辅音连在一起', '不发音的 e', '长音 ee', 'oa 和 ai', '长短 oo', '元音加 r', 'ow 和 ou', 'oi 和 oy']
const houseNames = ['空地', '茅草屋', '土房子', '砖房子', '水泥楼']
const item = computed(() => craft.value || words.value[index.value])
const answer = computed(() => mode.value === 'reply' ? tokens(station.value.reply) : [...(item.value?.text || '')])
const tray = ref<string[]>([])
const placed = ref<number[]>([])
const cursor = ref(0)
const sounding = ref(-1)
const bad = ref(-1)
const busy = ref(false)
const message = ref('')
const audio = useVoice()
const { playing, status } = audio
const outings: { id: string; title: string; reward: string; at: string }[] = [
  { id: 'shop', title: '去路上的商店', reward: '做完就解锁买东西', at: 'shop' },
  { id: 'diner', title: '去路上的餐厅', reward: '做完就解锁点餐', at: 'diner' },
  { id: 'drive', title: '去路口看那辆车', reward: '做完就解锁开车', at: 'crossing' },
  { id: 'market', title: '去路上的超市', reward: '做完就解锁买菜', at: 'market' },
  { id: 'fish', title: '去湖里看那条鱼', reward: '做完就解锁钓鱼', at: 'lake' },
  { id: 'zoo', title: '去动物园看动物', reward: '做完就解锁认动物', at: 'zoo' },
  { id: 'school', title: '去学校学文具', reward: '做完就解锁上学', at: 'school' },
  { id: 'clinic', title: '去医院看一看', reward: '做完就解锁看医生', at: 'clinic' },
  { id: 'park', title: '去公园认植物', reward: '做完就解锁逛公园', at: 'park' },
  { id: 'trip', title: '去车站准备出游', reward: '做完就解锁出游', at: 'trip' },
  { id: 'pitch', title: '去体育场踢球', reward: '做完就解锁踢球', at: 'pitch' },
]
const unlocks: Record<string, string> = {
  shop: '解锁了买东西', market: '解锁了买菜', diner: '解锁了点餐', drive: '解锁了开车', fish: '解锁了钓鱼', zoo: '解锁了认动物',
  school: '解锁了上学', clinic: '解锁了看医生', park: '解锁了逛公园', trip: '解锁了出游', pitch: '解锁了踢球',
}
const again: Record<string, string> = {
  fish: '钓到了', market: '买到了', shop: '买到了', diner: '菜上来了', park: '看到了', pitch: '踢到了', zoo: '又见到一只',
}
function chapter(): { title: string; reward: string; at: Point | null; titleParams?: Record<string, string>; who?: string } {
  const row = progress.value
  const plot = (i: number) => plotAt(i)
  if (task.value && !row.helped.includes(task.value.id)) return taskGoal(task.value, true)
  if (row.house < 1) return { title: '点地上的树枝', reward: '做完就解锁家园', at: yardHouse }
  if (!row.crops.length && row.grown < 1) return { title: '点土堆上的加号', reward: '做完就解锁种菜', at: plot(0) }
  if (row.pal.care < 1) return { title: '点房子旁边的小猫', reward: '做完就解锁照顾小猫', at: palHome }
  if (!row.cheers.includes(`go${row.tier}`)) {
    const spot = outings.find(item => !row.seen.includes(item.id))
    if (spot) {
      if (spot.id === 'diner' && bill.value) return { title: '点菜单上的一道菜', reward: '点一下就端上来', at: placeBy('diner') }
      return { title: spot.title, reward: spot.reward, at: placeBy(spot.at) }
    }
  }
  if (!(row.tier === stops.length - 1 && row.helped.length >= 1)) {
    const featured = neighbors[row.tier % neighbors.length]
    if (!row.helped.includes(featured.id)) return taskGoal(featured, false)
  }
  return { title: '这一课过关了', reward: '可以随便逛，种菜、钓鱼、去新地方都会得到星星', at: null }
}
const goal = computed(chapter)
const milestones = computed(() => {
  const row = progress.value
  const placesLeft = outings.some(item => !row.seen.includes(item.id))
  return [
    row.house >= 1,
    row.cheers.includes(`go${row.tier}`) || !placesLeft,
    row.helped.length >= 1 || finished.value,
  ]
})
const map = useMap(() => ({
  level: progress.value.tier,
  visit: { stamps: [], written: [], done: false },
  selected: index.value,
  hints: help.value,
  focus: taskId.value || '',
  helped: helped.value,
  gone: progress.value.gone,
  calm: progress.value.calm,
  builds: progress.value.builds,
  house: progress.value.house,
  grown: progress.value.grown,
  crops: progress.value.crops,
  pond: progress.value.pond,
  pets: progress.value.pets,
  pal: progress.value.pal,
  mark: goal.value.at || undefined,
  targetId: goal.value.who || '',
  seen: progress.value.seen,
  menu: bill.value ? { x: placeBy('diner').x, y: placeBy('diner').y, words: bill.value.words } : undefined,
  pantry: progress.value.pantry,
  picnic: progress.value.picnic,
  riding: riding.value,
  fishing: bite.value,
  joy: joy.value,
  album: progress.value.album,
  ranks: progress.value.ranks,
  leap: leap.value,
}), tapMap)
const { failed, touch, ride } = map
const offers: Record<Neighbor['job'], string> = {
  mail: '把信送到旁边的邮箱，再听写单词',
  order: '听我说要哪一件，点对的图画',
  grow: '到菜地里把单词种下去',
  load: '把货物拼读好，装到码头',
  seek: '林子里有件发光的东西',
  cook: '听我说完，把这句话排好',
}
function lineOf(n: Neighbor) {
  return stops[n.stop]
}
function needOf(n: Neighbor) {
  if (n.word < 0) return null
  const list = stops[progress.value.tier].words
  return list[Math.min(n.word, list.length - 1)] || null
}
function haveWord(text: string) {
  const row = progress.value
  if (row.bag.includes(text)) return true
  if (critters.some(c => c.word === text && row.calm.includes(c.id))) return true
  if (nodes.some(n => n.word === text && row.gone.includes(n.id))) return true
  return false
}
const askLine: Record<Neighbor['job'], string> = {
  mail: '点{name}，听写{word}',
  order: '点{name}，听要哪一张',
  grow: '点{name}，把{word}种下去',
  load: '点{name}，把{word}装上船',
  seek: '点{name}，去找{word}',
  cook: '点{name}，把这句话排好',
}
function taskGoal(n: Neighbor, started: boolean) {
  const need = needOf(n)
  const titleParams = { name: n.name, word: need?.text || '' }
  const payoff = progress.value.tier >= stops.length - 1 ? '帮完这位，十六种读法就齐了' : '帮完这位就换下一课'
  const held = !!need && haveWord(need.text) && n.job !== 'order' && n.job !== 'cook'
  if (held) return { title: '点{name}，把{word}交给他', titleParams, reward: payoff, at: n.at, who: n.id }
  if (!started || n.job === 'cook' || n.job === 'order') {
    const animal = n.job === 'seek' && need ? critters.find(c => c.word === need.text && !progress.value.calm.includes(c.id)) : undefined
    if (animal) return { title: '点{name}，去找{word}', titleParams, reward: payoff, at: animal, who: n.id }
    return { title: askLine[n.job], titleParams, reward: payoff, at: n.job === 'order' ? (goodsOf(n)[Math.max(0, n.word)] || n.at) : n.at, who: n.id }
  }
  return { title: '点{name}旁边发光的东西', titleParams, reward: payoff, at: propOf(n), who: n.id }
}
const taskWord = computed(() => task.value && task.value.job !== 'cook' ? needOf(task.value) : null)
const canHand = computed(() => {
  const who = talking.value
  const need = who ? needOf(who) : null
  return !!who && !!need && who.job !== 'order' && who.job !== 'cook' && haveWord(need.text)
})
const instruction = computed(() => {
  if (mode.value === 'blend') return t('从左往右点亮音块，合起来读')
  if (mode.value === 'spell') return t('听一听，把字母装进信封')
  if (mode.value === 'reply') return t('排好这句话，这一站就完成了')
  if (mode.value === 'talk' && talking.value) {
    if (finished.value || helped.value.includes(talking.value.id)) return t('今天谢谢你，去看看别的邻居')
    return t(offers[talking.value.job])
  }
  if (task.value) return t(offers[task.value.job])
  if (hold.value >= 0) return t('点空地，把这块放下')
  if (finished.value && progress.value.house >= 4 && progress.value.pond >= 2) return t('小镇的活都干完啦！')
  return t(goal.value.title, goal.value.titleParams)
})
const hint = computed(() => {
  if (mode.value === 'reply') return station.value.reply
  if (mode.value === 'spell') return item.value?.text || ''
  if (mode.value === 'blend') return t('两个字母也能住在同一个音块里。虚线的 e 不出声。')
  return t('点同一个地方可以一直换新词。湖里是水里的动物，超市有物品、玩具和餐具，餐厅每次换三样食物，体育场是球类运动。卡片一次只给一件事。')
})
let timers: ReturnType<typeof setTimeout>[] = []
function later(fn: () => void, ms: number) {
  timers.push(setTimeout(fn, ms))
}
function clearTimers() {
  timers.forEach(id => clearTimeout(id))
  timers = []
  bad.value = -1
  busy.value = false
}
function save() {
  try { uni.setStorageSync(SAVE, progress.value); saveFailed.value = false } catch { saveFailed.value = true }
}
let awardTimer: ReturnType<typeof setTimeout> | undefined
function closeAward() {
  award.value = null
  if (awardTimer) clearTimeout(awardTimer)
  awardTimer = undefined
}
function showPrize(kicker: string, english: string, stars: number, stop = stops[Math.min(progress.value.tier, stops.length - 1)], note?: { rule: string; ruleEn: string }) {
  joy.value = Date.now()
  award.value = { kicker, english, rule: note?.rule || '做得好', ruleEn: note?.ruleEn || 'Nice work.', stars }
  if (awardTimer) clearTimeout(awardTimer)
  awardTimer = setTimeout(() => { award.value = null; awardTimer = undefined }, 1600)
}
function grantTown() {
  const row = progress.value
  const done = [row.house >= 1, row.grown >= 1, row.pal.played > 0, row.house >= 2, row.seen.includes('shop'), row.seen.includes('diner'), row.seen.includes('drive'), row.seen.includes('zoo')]
  if (!done.every(Boolean) || row.cheers.includes('town')) return
  const stop = stops[Math.min(row.tier, stops.length - 1)]
  progress.value = { ...row, cheers: [...row.cheers, 'town'], stars: row.stars + 3 }
  save()
  showPrize('八项目标完成', stop.reply, 3, stop)
  void audio.say(stop.reply)
}
function reward() {
  const id = taskId.value
  if (!id || progress.value.helped.includes(id)) return
  const doneStop = stops[progress.value.tier]
  const next = { ...progress.value, helped: [...progress.value.helped, id], stars: progress.value.stars + 1 }
  const graduated = next.helped.length >= 1 && next.tier < stops.length - 1
  const last = next.tier === stops.length - 1 && next.helped.length >= 1
  if (graduated) {
    next.tier += 1
    next.helped = []
    message.value = t('这一课完成了，换了新词')
  } else if (last) {
    message.value = t('十六种读法都练会了')
  } else message.value = t('星星 +1')
  if (graduated || last) next.stars += 1
  progress.value = next
  taskId.value = null
  talkId.value = null
  save()
  showPrize(last ? '十六种读法都练会了' : graduated ? '这一课过关了' : '任务完成', doneStop.reply, graduated || last ? 2 : 1, doneStop, { rule: doneStop.replyZh, ruleEn: 'Lesson complete.' })
  grantTown()
}
function dismiss() {
  if (guide.value) {
    try { uni.setStorageSync(GUIDE, true) } catch { /* 本次仍可继续 */ }
  }
  guide.value = help.value = false
}
function toggleHelp() {
  if (guide.value || help.value) dismiss()
  else help.value = true
}
function clearTask() {
  clearTimers()
  sounding.value = -1
  mode.value = 'walk'
  cursor.value = 0
  index.value = -1
  placed.value = []
  tray.value = []
  message.value = ''
  talkId.value = null
  craft.value = null
  craftKind.value = ''
  craftId.value = ''
  bill.value = null
  dismiss()
}
function findWord(text: string) {
  for (const stop of stops) {
    const found = stop.words.find(w => w.text === text)
    if (found) return found
  }
  return null
}
function stash(list: string[], word: string) {
  if (![...foodWords, ...cropWords].includes(word)) return list
  return [...list, word].slice(-6)
}
function layPicnic() {
  const row = progress.value
  const word = row.pantry[0]
  if (!word) return
  progress.value = { ...row, pantry: row.pantry.slice(1), picnic: { word, at: Date.now() }, stars: row.stars + 1 }
  message.value = t('摆好了点心')
  save()
}
function rideRoad() {
  if (riding.value) return
  riding.value = true
  ride([{ x: 160, y: 250 }, { x: 400, y: 250 }, { x: 180, y: 264 }], () => {
    riding.value = false
    message.value = t('骑到路口了')
  })
}
function upgradeScene(key: string) {
  const row = progress.value
  const level = row.ranks[key] || 0
  const cost = rankCost(level)
  if (!cost) { message.value = t('已经是最高级了'); return }
  if (row.stars < cost) { message.value = t('星星还不够'); vibrate('heavy'); return }
  progress.value = { ...row, stars: row.stars - cost, ranks: { ...row.ranks, [key]: level + 1 } }
  save()
  showPrize('场景升级了', `Lv${level + 1}`, 0)
}
const keptPraise: Record<string, string> = {
  zoo: '新动物住进来了', fish: '鱼进桶了', pitch: '新球上场了', drive: '新车开上了路',
  market: '新东西摆上了', diner: '新菜端上了', park: '新植物留下了',
}
function keepWord(id: string, word: string) {
  const row = progress.value
  const got = collectWord(row.album, id, word)
  const key = albumOf(id)
  const rich = !!key && (row.ranks[key] || 0) >= 2
  if (id === 'fish') leap.value = { word, at: Date.now() }
  return { album: got.album, added: got.added, gain: got.added ? 1 + (rich ? 1 : 0) : 0, praise: key ? keptPraise[key] : '' }
}
function offer(id: string) {
  const word = nextTopic(id, lastPick.value[id] || '')
  lastPick.value = { ...lastPick.value, [id]: word.text }
  openGarden(id, word, 'visit')
}
function openPlace(place: Place) {
  if (place.kind === 'diner') {
    const used = bill.value?.words || []
    bill.value = { words: sampleTopic('diner', 3, used).map(item => item.text) }
    return
  }
  if (place.kind === 'crossing' && progress.value.seen.includes('drive')) { rideRoad(); return }
  if (place.kind === 'crossing') { offer('drive'); return }
  offer(place.kind === 'lake' ? 'fish' : place.id)
}
function guideTo() {
  const at = goal.value.at
  if (!at || (mode.value !== 'walk' && mode.value !== 'talk')) return
  if (mode.value === 'talk') { mode.value = 'walk'; talkId.value = null }
  const who = neighbors.find(n => n.id === goal.value.who)
  const beside = !!who && Math.hypot(who.at.x - at.x, who.at.y - at.y) < 8
  map.walk({ x: at.x + (at.x > 80 ? -36 : 36), y: Math.min(WORLD_H - 40, at.y + 12) }, () => {
    if (beside && who && !progress.value.helped.includes(who.id) && !taskId.value) meet(who)
  })
}
function openGarden(id: string, word: GardenWord, kind: 'plant' | 'water' | 'reap' | 'visit') {
  clearTask()
  craft.value = word
  spellNote.value = { rule: `${word.zh}是${word.kind}，把音连起来读`, ruleEn: `${word.text} is ${word.kindEn}. Blend the sounds.` }
  craftKind.value = kind
  craftId.value = id
  mode.value = 'blend'
  void listen()
}
function openCraft(id: string, text: string, kind: 'chop' | 'shoo' | 'raise' | 'plant' | 'water' | 'reap' | 'dig' | 'keep' | 'feed' | 'play' | 'form' | 'buy' | 'serve' | 'drive' | 'fish' | 'zoo') {
  const found = findWord(text)
  if (!found) return
  clearTask()
  craft.value = found
  craftKind.value = kind
  craftId.value = id
  mode.value = 'blend'
  void listen()
}
function toggleHold(i: number) {
  if (mode.value !== 'walk' && mode.value !== 'talk') return
  hold.value = hold.value === i ? -1 : i
  message.value = hold.value >= 0 ? t('点空地，把这块放下') : ''
}
function placeAt(p: Point) {
  const word = progress.value.bag[hold.value]
  if (!word) return
  const cell = { x: Math.round(p.x / 48) * 48, y: Math.round(p.y / 48) * 48 }
  if (!canBuild(cell, progress.value.builds)) {
    message.value = t('这里不能放')
    vibrate('heavy')
    return
  }
  const bag = [...progress.value.bag]
  bag.splice(hold.value, 1)
  progress.value = { ...progress.value, bag, builds: [...progress.value.builds, { x: cell.x, y: cell.y, word }].slice(-24) }
  hold.value = bag.length ? Math.min(hold.value, bag.length - 1) : -1
  message.value = t('放好了')
  vibrate('light')
  save()
}
function leaveTask() {
  audio.stop()
  clearTask()
}
function vibrate(type: 'light' | 'medium' | 'heavy') {
  uni.vibrateShort({ type, fail: () => {} })
}
function listen() {
  if (busy.value) return
  if (mode.value === 'reply') return audio.say(station.value.reply)
  if (mode.value === 'talk') return audio.say(station.value.ask)
  if (mode.value === 'walk' && task.value?.job === 'order') return audio.say(words.value[task.value.word].text)
  if (mode.value === 'walk' && taskWord.value) return audio.say(taskWord.value.text)
  if (mode.value === 'walk') {
    const who = neighbors.find(n => !progress.value.helped.includes(n.id))
    const need = who ? needOf(who) : null
    if (need && !haveWord(need.text)) return audio.say(need.text)
    return
  }
  if (!item.value) return
  if (spoken.has(item.value.text)) return audio.say(item.value.text)
  const sounds = item.value.parts.filter(p => p.sound).map(p => '/' + p.sound)
  return sounds.length ? audio.say(sounds) : undefined
}
function demonstrate() {
  if (busy.value || !item.value) return
  sounding.value = -1
  const sounds = item.value.parts.filter(p => p.sound).map(p => '/' + p.sound)
  void audio.say(spoken.has(item.value.text) ? [...sounds, item.value.text] : sounds)
}
async function retryVoice() {
  await audio.prepare()
  if (!paused) void listen()
}
function openLesson(i: number, next: 'blend' | 'spell') {
  const kept = taskId.value
  clearTask()
  taskId.value = kept
  index.value = i
  mode.value = next
  if (next === 'spell') tray.value = tiles([...words.value[i].text], false)
  void listen()
}
function beginReply() {
  const kept = taskId.value
  clearTask()
  taskId.value = kept
  mode.value = 'reply'
  tray.value = tiles(answer.value, true)
  void listen()
}
function meet(n: Neighbor) {
  talkId.value = n.id
  mode.value = 'talk'
  void audio.say(stops[progress.value.tier].ask)
}
function accept() {
  const n = talking.value
  if (!n || finished.value || helped.value.includes(n.id)) return
  const need = needOf(n)
  taskId.value = n.id
  talkId.value = null
  mode.value = 'walk'
  if (need && n.job !== 'order' && n.job !== 'cook' && haveWord(need.text)) {
    message.value = t('已经找到了')
    reward()
    return
  }
  if (n.job === 'cook') beginReply()
  else if (n.job === 'order') void audio.say(words.value[n.word].text)
  else if (need) void audio.say(need.text)
}
function tapMap(p: Point) {
  closeAward()
  if (busy.value || (mode.value !== 'walk' && mode.value !== 'talk')) return
  dismiss()
  if (mode.value === 'talk') { mode.value = 'walk'; talkId.value = null; return }
  if (bill.value) {
    const cards = menuAt(placeBy('diner'))
    const picked = cards.findIndex(q => Math.abs(p.x - q.x) <= 26 && Math.abs(p.y - q.y) <= 26)
    if (picked >= 0) {
      const word = findTopic(bill.value.words[picked])
      if (!word) return
      lastPick.value = { ...lastPick.value, diner: word.text }
      map.walk({ x: cards[picked].x, y: Math.min(WORLD_H - 40, cards[picked].y + 24) }, () => openGarden('diner', word, 'visit'))
      return
    }
  }
  const near = (q: Point) => Math.abs(p.x - q.x) <= 36 && Math.abs(p.y - q.y) <= 42
  const up = albumKeys.find(key => {
    const at = badgeAt(key)
    return Math.abs(p.x - at.x) <= 22 && Math.abs(p.y - at.y) <= 16
  })
  if (up) { upgradeScene(up); return }
  const spot = places.find(place => Math.abs(p.x - place.x) <= 42 && Math.abs(p.y - place.y) <= 46)
  if (spot) {
    map.walk({ x: spot.x + (spot.x > 80 ? -46 : 46), y: Math.min(WORLD_H - 40, spot.y + 18) }, () => openPlace(spot))
    return
  }
  const person = neighbors.find(n => near(n.at))
  if (person) {
    const stand = { x: person.at.x + (person.at.x > 360 ? -42 : 42), y: Math.min(WORLD_H - 40, person.at.y + 8) }
    map.walk(stand, () => meet(person))
    return
  }
  const job = task.value
  if (job && job.job === 'order') {
    const hit = goodsOf(job).findIndex(near)
    if (hit >= 0) {
      const pos = goodsOf(job)[hit]
      map.walk({ x: pos.x, y: Math.min(WORLD_H - 40, pos.y + 28) }, () => {
        if (hit !== job.word) {
          message.value = t('不是这件')
          vibrate('heavy')
          void audio.say(words.value[hit].text)
          return
        }
        openLesson(hit, 'blend')
      })
      return
    }
  } else if (job && job.job !== 'cook') {
    const pos = propOf(job)
    if (near(pos)) {
      map.walk({ x: pos.x + (pos.x > 360 ? -42 : 42), y: Math.min(WORLD_H - 40, pos.y + 20) }, () => {
        openLesson(Math.max(0, job.word), job.job === 'mail' ? 'spell' : 'blend')
      })
      return
    }
  }
  const node = nodes.find(n => !progress.value.gone.includes(n.id) && Math.abs(p.x - n.x) <= 42 && p.y <= n.y + 28 && p.y >= n.y - 72)
  if (node) {
    map.walk({ x: node.x + 40, y: Math.min(WORLD_H - 40, node.y + 12) }, () => openCraft(node.id, node.word, 'chop'))
    return
  }
  const now = Date.now()
  const critter = critters.find(c => !progress.value.calm.includes(c.id) && near(critterAt(c, now)))
  if (critter) {
    const at = critterAt(critter, now)
    map.walk({ x: at.x + 40, y: Math.min(WORLD_H - 40, at.y + 12) }, () => openCraft(critter.id, critter.word, 'shoo'))
    return
  }
  if (tapYard(p)) return
  if (hold.value >= 0) {
    placeAt(p)
    return
  }
  map.walk(p)
}
function tapYard(p: Point) {
  const row = progress.value
  const hit = (q: Point, dx = 36, dy = 36) => Math.abs(p.x - q.x) <= dx && Math.abs(p.y - q.y) <= dy
  const stand = (q: Point, fn: () => void) => map.walk({ x: q.x + 42, y: Math.min(WORLD_H - 40, q.y + 8) }, fn)
  if (row.house > 0 && hit(palHome, 30, 32)) {
    stand(palHome, () => {
      const tick = Date.now()
      if (palHungry(row.pal, tick)) {
        openCraft('pal', pickWord(foodWords, row.tier, row.pal.care), 'feed')
        return
      }
      if (palMood(row.pal, tick) < 2) {
        openCraft('pal', row.pal.word, 'play')
        return
      }
      const next = nextPet(row.tier, [row.pal.word])
      if (next && palStage(row.pal.care) >= 2) {
        openCraft('pal', next, 'form')
        return
      }
      message.value = t('它正晒着太阳')
    })
    return true
  }
  if (hit(yardHouse)) {
    stand(yardHouse, () => {
      if (row.house >= 4 || (row.house > 0 && row.house >= houseCap(row.grown))) {
        if (progress.value.pantry.length) { layPicnic(); return }
        message.value = t(row.house >= 4 ? '水泥楼已经是最高了' : '再收几茬就能升级房子')
        return
      }
      openCraft('house', pickWord(['tree', 'box'], row.tier, row.house), 'raise')
    })
    return true
  }
  const open = plotCount(row.grown, row.ranks.park || 0)
  for (let i = 0; i < Math.min(6, open + 1); i++) {
    const plot = plotAt(i)
    if (!hit(plot, 24, 24)) continue
    stand(plot, () => {
      if (row.house === 0) { message.value = t('先搭茅草屋'); return }
      if (i >= open) { message.value = t('再收一茬就开这块地'); return }
      const crop = row.crops.find(item => item.i === i)
      if (!crop) {
        const planted = row.crops.map(item => item.word)
        openGarden(String(i), nextCrop([...planted, lastPick.value.plot || '']), 'plant')
        return
      }
      const seed = garden.find(item => item.text === crop.word)
      if (seed) openGarden(String(i), seed, ripe(crop) ? 'reap' : 'water')
      else if (findWord(crop.word)) openCraft(String(i), crop.word, ripe(crop) ? 'reap' : 'water')
    })
    return true
  }
  const canDig = row.pond === 0 && row.house >= 2 && row.grown >= 4
  const canPool = row.pond === 1 && row.house >= 4 && row.grown >= 8
  if ((row.pond > 0 || (row.house >= 2 && row.grown >= 4)) && hit(yardWater)) {
    stand(yardWater, () => {
      if (canDig || canPool) {
        openCraft('pond', fishWords[0], 'dig')
        return
      }
      if (row.pond === 0) message.value = t('再收几茬就能挖池塘')
    })
    return true
  }
  if ((row.pets.length > 0 || petSlots(row.grown) > 0) && hit(yardPet, 46, 30)) {
    stand(yardPet, () => {
      const pet = nextPet(row.tier, row.pets)
      if (row.pets.length < petSlots(row.grown) && pet) openCraft(pet, pet, 'keep')
      else if (petSlots(row.grown) === 0) message.value = t('再收几茬就能养宠物')
    })
    return true
  }
  return false
}
function mistake(i: number) {
  bad.value = i
  vibrate('heavy')
  later(() => { bad.value = -1 }, 400)
}
function blend(i: number) {
  if (busy.value || bad.value >= 0 || !item.value) return
  const current = item.value
  const { sound } = current.parts[i]
  if (i > cursor.value) { mistake(i); return }
  sounding.value = i
  if (i === cursor.value) cursor.value++
  if (cursor.value !== current.parts.length) {
    if (sound) void audio.say('/' + sound)
    vibrate('light')
    return
  }
  busy.value = true
  vibrate('medium')
  if (craft.value && (craftKind.value === 'chop' || craftKind.value === 'shoo')) {
    const text = current.text
    const id = craftId.value
    const bag = progress.value.bag
    if (craftKind.value === 'chop' && bag.length >= 8) {
      message.value = t('口袋满了')
      vibrate('heavy')
    } else if (craftKind.value === 'chop') {
      progress.value = { ...progress.value, bag: [...bag, text], gone: [...progress.value.gone, id] }
      message.value = t('拿到了')
      save()
      if (task.value && needOf(task.value)?.text === text) reward()
    } else {
      progress.value = {
        ...progress.value,
        bag: bag.length >= 8 ? bag : [...bag, text],
        calm: [...progress.value.calm, id],
        stars: progress.value.stars + 1,
      }
      message.value = t('劝走了')
      save()
      if (task.value && needOf(task.value)?.text === text) reward()
    }
  } else if (craft.value) {
    growYard()
  } else {
    const job = task.value?.job
    message.value = job === 'grow' ? t('发芽了') : job === 'load' ? t('装上去了') : job === 'order' ? t('装好了') : t('找到了')
    reward()
  }
  if (spoken.has(current.text)) void audio.say(sound ? ['/' + sound, current.text] : current.text)
  else if (sound) void audio.say('/' + sound)
  later(clearTask, 1550)
}
function growYard() {
  joy.value = Date.now()
  const row = progress.value
  const kind = craftKind.value
  const word = craft.value?.text || ''
  if (kind === 'raise') {
    const house = Math.min(4, row.house + 1)
    const lines = ['茅草屋搭好了，手里有了树枝', '土房子盖好了，获得铲子', '砖房子盖好了，获得砖刀', '水泥楼盖好了，获得搅拌车']
    progress.value = { ...row, house }
    message.value = t(lines[house - 1] || lines[0])
    const houseNotes = [
      { rule: '茅草屋搭好了', ruleEn: 'The thatched hut is ready.' },
      { rule: '土房子盖好了', ruleEn: 'The clay house is ready.' },
      { rule: '砖房子盖好了', ruleEn: 'The brick house is ready.' },
      { rule: '水泥楼盖好了', ruleEn: 'The tall house is ready.' },
    ]
    showPrize(house === 1 ? '解锁了家园' : '房子升级了', ['hut', 'clay house', 'brick house', 'tall house'][house - 1] || 'house', 0, stops[row.tier], houseNotes[house - 1])
  } else if (kind === 'plant') {
    const i = Number(craftId.value)
    const firstPlot = row.grown < 1 && row.crops.length === 0
    const kept = keepWord('park', word)
    progress.value = { ...row, crops: [...row.crops.filter(crop => crop.i !== i), { i, word, at: Date.now() }], album: kept.album, stars: row.stars + (firstPlot ? 1 : 0) + kept.gain }
    lastPick.value = { ...lastPick.value, plot: word }
    message.value = t('种子种下了')
    if (spellNote.value) showPrize(kept.added ? '新植物留下了' : firstPlot ? '解锁了种菜' : '种下了', word, (firstPlot ? 1 : 0) + kept.gain, stops[row.tier], spellNote.value)
  } else if (kind === 'water') {
    const i = Number(craftId.value)
    progress.value = { ...row, crops: row.crops.map(crop => crop.i === i ? { ...crop, at: Date.now() - RIPE_MS } : crop) }
    message.value = t('浇过水了')
  } else if (kind === 'reap') {
    const i = Number(craftId.value)
    const grown = row.grown + 1
    const opened = plotCount(grown, row.ranks.park || 0) > plotCount(row.grown, row.ranks.park || 0)
    progress.value = { ...row, crops: row.crops.filter(crop => crop.i !== i), grown, stars: row.stars + 1, pantry: stash(row.pantry, word) }
    message.value = t(opened ? '收成 +1，新的地开好了' : '收成 +1')
    if (spellNote.value) showPrize('收成 +1', word, 1, stops[row.tier], spellNote.value)
  } else if (kind === 'dig') {
    const pond = Math.min(2, row.pond + 1)
    progress.value = { ...row, pond, stars: row.stars + 1 }
    message.value = t(pond === 1 ? '小池塘挖好了' : '游泳池修好了')
    showPrize(pond === 1 ? '解锁了池塘' : '升级成游泳池', pond === 1 ? 'pond' : 'pool', 1)
  } else if (kind === 'buy' || kind === 'serve' || kind === 'drive' || kind === 'fish' || kind === 'zoo') {
    const id = craftId.value
    const first = !row.seen.includes(id)
    const seen = first ? [...row.seen, id] : row.seen
    const pets = kind === 'zoo' && word && !row.pets.includes(word) && row.pets.length < 4 ? [...row.pets, word] : row.pets
    const lines = { buy: id === 'market' ? '买到吃的了' : '买到了', serve: '菜上来了', drive: '车往右开走了', fish: '鱼游过来了', zoo: '它跟你打招呼了' }
    const pantry = kind === 'serve' || (kind === 'buy' && id === 'market') ? stash(row.pantry, word) : row.pantry
    const cheers = first ? (row.cheers.includes(`go${row.tier}`) ? row.cheers : [...row.cheers, `go${row.tier}`]) : row.cheers
    progress.value = { ...row, seen, pets, pantry, cheers, stars: row.stars + (first ? 1 : 0) }
    message.value = t(first ? lines[kind] : '这里已经来过了')
    if (first) showPrize(unlocks[id] || '任务完成', word || stops[row.tier].reply, 1)
  } else if (kind === 'visit') {
    const id = craftId.value
    const first = !row.seen.includes(id)
    const seen = first ? [...row.seen, id] : row.seen
    const lines: Record<string, string> = { school: '学会了一个文具词', clinic: '学会了一个健康词', park: '认识了一种植物', trip: '准备出发了', pitch: '和朋友踢球了' }
    const cheers = first ? (row.cheers.includes(`go${row.tier}`) ? row.cheers : [...row.cheers, `go${row.tier}`]) : row.cheers
    const pets = id === 'zoo' && animalWords.includes(word) && !row.pets.includes(word) && row.pets.length < 4 ? [...row.pets, word] : row.pets
    const kept = keepWord(id, word)
    progress.value = { ...row, seen, cheers, pets, album: kept.album, stars: row.stars + (first ? 1 : 0) + kept.gain }
    message.value = t(kept.added && kept.praise ? kept.praise : first ? lines[id] || unlocks[id] || '学会了一个新词' : again[id] || '又学会一个词')
    showPrize(kept.added && kept.praise ? kept.praise : first ? unlocks[id] || '任务完成' : again[id] || '又学会一个词', word, (first ? 1 : 0) + kept.gain, stops[row.tier], spellNote.value || undefined)
    if (id === 'trip' || id === 'drive') rideRoad()
  } else if (kind === 'feed' || kind === 'play' || kind === 'form') {
    const care = row.pal.care + 1
    const grew = palStage(care) > palStage(row.pal.care)
    const now = Date.now()
    progress.value = {
      ...row,
      stars: row.stars + (row.pal.care < 1 || grew ? 1 : 0),
      pal: {
        word: kind === 'form' ? word : row.pal.word,
        care,
        fed: kind === 'feed' ? now : row.pal.fed,
        played: kind === 'feed' ? row.pal.played : now,
      },
    }
    message.value = t(kind === 'form' ? '它学会了新样子' : kind === 'play' ? '它开心地蹦了起来' : grew ? '它又长大了' : '它吃饱了')
    if (row.pal.care < 1) showPrize('解锁了照顾小猫', word || 'cat', 1)
    else if (grew) showPrize('它又长大了', word || row.pal.word, 1)
    else if (kind === 'play') showPrize('它开心地蹦了起来', word || row.pal.word, 0)
  } else if (kind === 'keep') {
    const wild = critters.find(critter => critter.word === word)
    progress.value = {
      ...row,
      pets: [...row.pets, word].slice(0, 4),
      calm: wild && !row.calm.includes(wild.id) ? [...row.calm, wild.id] : row.calm,
    }
    message.value = t('它愿意留下了')
  }
  save()
}
function pick(i: number) {
  if (busy.value || bad.value >= 0 || placed.value.includes(i)) return
  if (tray.value[i] !== answer.value[placed.value.length]) { mistake(i); return }
  placed.value.push(i)
  const reply = mode.value === 'reply'
  if (placed.value.length < answer.value.length) {
    vibrate('light')
    if (reply) void audio.say(wordKey(tray.value[i]))
    return
  }
  busy.value = true
  if (reply) {
    message.value = t('回信送达！')
    void audio.say(station.value.reply)
  } else {
    message.value = item.value?.text || ''
    void audio.say(item.value?.text || '')
  }
  reward()
  vibrate('medium')
  const advance = () => {
    if (playing.value) { later(advance, 150); return }
    clearTask()
  }
  later(advance, reply ? 2300 : 1450)
}
let paused = false
let clockTimer: ReturnType<typeof setInterval> | undefined
function startClock() {
  if (clockTimer) return
  clock.value = Date.now()
  clockTimer = setInterval(() => {
    const now = Date.now()
    clock.value = now
    if (bite.value && now - bite.value > 8000) {
      bite.value = 0
      message.value = t('鱼游走了')
    }
    grantTown()
  }, 1000)
}
function stopClock() {
  if (!clockTimer) return
  clearInterval(clockTimer)
  clockTimer = undefined
}
onReady(() => {
  map.bind()
  void audio.prepare()
  if (!read(GUIDE)) later(() => {
    if (mode.value === 'walk' && !progress.value.stars) guide.value = true
  }, 600)
})
onShow(() => { paused = false; startClock(); map.resume() })
onHide(() => {
  paused = true
  stopClock()
  map.pause()
  audio.stop()
  if (busy.value) clearTask()
  else clearTimers()
})
onUnload(() => { stopClock(); clearTimers(); map.dispose(); audio.dispose() })
</script>

<template>
  <page-meta :page-style="pageBg.style" :background-color="pageBg.bg" :background-color-top="pageBg.bg" :background-color-bottom="pageBg.bg" :root-background-color="pageBg.bg" :background-text-style="pageBg.text" />
  <view class="theme-root page sub phonics" :class="themeClass">
    <PageHeader safe show-back :title="t('自然拼读闯关')" :caption="t('开垦播种、升级家园')" />
    <view class="world">
      <view class="hud">
        <view class="place">{{ progress.tier + 1 }}/{{ stops.length }} · {{ en ? station.en : station.zh }}</view>
        <view class="score">★ {{ stars }} · {{ t(houseNames[progress.house] || '空地') }}</view>
        <view class="nav-key help press" hover-class="press-on" hover-stay-time="80" @click="toggleHelp">?</view>
      </view>
      <view class="quest" @click="closeAward">
        <view class="quest-top">
          <text class="quest-kicker">{{ t('现在就做') }}</text>
          <view class="pips">
            <view v-for="(on, i) in milestones" :key="i" class="stamp" :class="{ lit: on }">{{ i + 1 }}</view>
          </view>
        </view>
        <text class="quest-title">{{ t(goal.title, goal.titleParams) }}</text>
        <text class="quest-reward">{{ t(goal.reward) }}</text>
        <view v-if="goal.at && (mode === 'walk' || mode === 'talk')" class="piece action next press" hover-class="press-on" hover-stay-time="80" @click="guideTo">{{ t('带我过去') }}</view>
      </view>
      <view v-if="award" class="prize" @click.stop="closeAward">
        <text class="prize-en">{{ award.english }}</text>
        <text class="prize-kicker">{{ t(award.kicker) }}{{ award.stars ? ` ★+${award.stars}` : '' }}</text>
        <text class="prize-x">×</text>
      </view>
      <view class="map" @click="closeAward">
        <canvas id="town" type="2d" class="scene" disable-scroll @touchend="touch" />
        <view v-if="failed" class="retry press" hover-class="press-on" hover-stay-time="80" @click="map.bind()">{{ t('点这里重新打开地图') }}</view>
      </view>
      <view class="pocket" @click="closeAward">
        <view v-for="(word, i) in progress.bag" :key="word + i" class="chip press" :class="{ held: hold === i }" hover-class="press-on" hover-stay-time="80" @click="toggleHold(i)">{{ word }}</view>
        <text v-if="!progress.bag.length" class="pocket-empty">{{ t('口袋是空的') }}</text>
      </view>
      <view class="desk">
        <view class="task">
          <view class="task-name">{{ speaker }}</view>
          <text class="objective">{{ instruction }}</text>
          <view v-if="mode !== 'walk' && !busy" class="close press" hover-class="press-on" hover-stay-time="80" @click="leaveTask">×</view>
        </view>
        <view v-if="help || guide" class="clue fade-up" @click="dismiss">
          <text>{{ hint }}</text><text class="got">{{ t('知道了') }}</text>
        </view>
        <view class="dialog">
          <view class="listen press" :class="{ speaking: playing }" hover-class="press-on" hover-stay-time="80" @click="listen">
            <view class="horn" /><view class="waves" />
          </view>
          <view v-if="mode === 'walk'" class="line" @click="listen">
            <text v-if="task && task.job === 'order'" class="english">???</text>
            <text v-else class="english">{{ t(goal.title, goal.titleParams) }}</text>
            <text v-if="message" class="subline">{{ message }}</text>
            <text v-else-if="!task" class="subline">{{ t(goal.reward) }}</text>
            <text v-else-if="task && task.job === 'order'" class="subline">{{ t('点喇叭听要什么') }}</text>
            <text v-else-if="taskWord" class="subline">{{ en ? taskWord.text : taskWord.zh }}</text>
          </view>
          <view v-else-if="mode === 'talk' && talking" class="line" @click="listen">
            <text class="english">{{ talking.name }}: {{ station.ask }}</text>
            <text v-if="!en" class="subline">{{ station.askZh }}</text>
            <text class="subline">{{ t('你可以说') }} {{ station.reply }}</text>
            <text v-if="canHand" class="subline">{{ t('已经找到了，点他交上去') }}</text>
          </view>
          <view v-else-if="mode === 'blend' && item" class="line">
            <text class="english">{{ item.text }} {{ en ? '' : item.zh }}</text>
            <text class="subline">{{ message || t('点喇叭再听一遍') }}</text>
          </view>
          <view v-else-if="mode === 'spell' && item" class="line">
            <text class="subline">{{ t('听写') }} {{ status === 'error' ? (en ? item.text : item.zh) : '' }}</text>
            <view class="slots">
              <text v-for="(ch, i) in answer" :key="i" class="slot" :class="{ filled: i < placed.length }">{{ i < placed.length ? ch : '' }}</text>
            </view>
          </view>
          <view v-else class="line">
            <text class="english">{{ station.ask }}</text>
            <text v-if="!en" class="subline">{{ station.askZh }}</text>
          </view>
          <view v-if="placed.length && !busy" class="undo press" hover-class="press-on" hover-stay-time="80" @click="placed.pop()">
            <AppIcon name="eraser" tone="muted" :size="17" />
          </view>
          <view v-if="mode === 'blend' && !busy" class="demo press" hover-class="press-on" hover-stay-time="80" @click="demonstrate">{{ t('慢拼示范') }}</view>
        </view>
        <view v-if="mode === 'blend' && item" class="pieces">
          <view v-for="(part, i) in item.parts" :key="i" class="piece sound press"
            :class="{ lit: i < cursor, next: i === cursor, quiet: !part.sound, shake: bad === i, hearing: playing === '/' + part.sound && (sounding < 0 || sounding === i) }"
            hover-class="press-on" hover-stay-time="80" @click="blend(i)">
            <text>{{ part.letters }}</text><text class="ipa">{{ part.sound ? '/' + ipa[part.sound] + '/' : t('静音') }}</text>
          </view>
        </view>
        <view v-if="mode === 'reply'" class="letter">
          <text class="subline">{{ en ? t('你的回信') : station.replyZh }}</text>
          <view class="reply">
            <text v-for="(token, i) in answer" :key="i">{{ i < placed.length ? token : '___' }} </text>
          </view>
        </view>
        <view v-if="mode === 'spell' || mode === 'reply'" class="pieces" :class="{ sentence: mode === 'reply' }">
          <view v-for="(token, i) in tray" :key="i" class="piece press"
            :class="{ used: placed.includes(i), shake: bad === i }"
            hover-class="press-on" hover-stay-time="80" @click="pick(i)">{{ token }}</view>
        </view>
        <view v-if="bad !== -1" class="feedback">{{ t('再听听，试试下一块') }}</view>
        <view v-else-if="busy && mode !== 'blend'" class="feedback ok">{{ message }}</view>
        <view v-if="mode === 'talk' && canAccept" class="pieces">
          <view class="piece action next press" hover-class="press-on" hover-stay-time="80" @click="accept">{{ canHand ? t('交上去') : t('帮这个忙') }}</view>
        </view>
      </view>
    </view>
    <view v-if="status === 'error'" class="warning press" hover-class="press-on" hover-stay-time="80" @click="retryVoice">{{ t('声音未就绪，点此重试。也可点问号看拼写。') }}</view>
    <view v-if="status === 'loading'" class="warning">{{ t('正在准备小镇语音…') }}</view>
    <view v-if="saveFailed" class="warning">{{ t('本机保存失败，离开后可能丢失进度') }}</view>
    <view v-if="mode !== 'spell'" class="card notes">
      <text class="tip-title">{{ t('邮差手记') }} · {{ station.en }}</text>
      <text>{{ en ? station.tip : station.rule }}</text>
      <view class="album">
        <view v-for="(name, i) in patterns" :key="name" class="entry" :class="{ on: i < progress.tier || (i === progress.tier && finished) }">{{ t(name) }}</view>
      </view>
    </view>
    <view class="credit">{{ t('美式英语合成示范音 · 进度仅保存在本机') }}</view>
  </view>
</template>

<style scoped lang="scss">
.page.phonics { padding-right: 12px; padding-left: 12px; }
.world { overflow: hidden; border: 3px solid #4e3943; border-radius: 19px; background: #63463d; box-shadow: 0 5px #422e37, 0 10px 20px #55363121; }
.hud, .task, .dialog, .pips, .pieces, .slots, .album { display: flex; align-items: center; }
.hud { gap: 5px; padding: 6px; background: #65473e; border-bottom: 3px solid #49313b; color: #fff5d8; }
.quest { display: flex; flex-direction: column; gap: 4px; margin: 6px; padding: 8px 10px; background: #fff4d1; border: 3px solid #e5ab63; border-radius: 12px; color: #50343a; }
.quest-top { display: flex; align-items: center; gap: 6px; }
.quest-kicker { font-size: 12px; font-weight: 800; color: #a74734; }
.quest-title { font-size: 16px; font-weight: 800; line-height: 22px; }
.quest-reward { font-size: 13px; line-height: 18px; color: #826344; }
.quest .piece { align-self: flex-start; flex: none; max-width: none; height: 34px; margin-top: 4px; padding: 0 12px; font-size: 14px; }
.pocket { display: flex; gap: 6px; align-items: center; min-height: 28px; padding: 6px 8px; overflow-x: auto; background: #49313b; }
.chip { flex: none; padding: 3px 8px; border-radius: 8px; background: #fff4d1; color: #50343a; font-weight: 700; border: 2px solid #e5ab63; }
.chip.held { background: #ed712e; color: #fff8ea; border-color: #b34342; }
.pocket-empty { color: #fff5d8; font-size: 12px; }
.place { flex: 1; font-size: 14px; line-height: 18px; text-align: center; font-weight: 800; }
.nav-key, .close, .undo, .listen, .stamp, .piece { display: flex; align-items: center; justify-content: center; }
.nav-key { flex: none; width: 31px; height: 33px; font-size: 25px; line-height: 1; border-radius: 9px; font-weight: 800; color: #673c2e; background: #ffda83; box-shadow: inset 0 2px #fff0bf, inset 0 -3px #cd7f43; }
.score { color: #ffd66e; font-size: 13px; font-weight: 800; margin: 0 3px; white-space: nowrap; }
.help { font-size: 18px; }
.map { position: relative; padding-top: 85.5556%; background: #acd963; }
.scene, .retry { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
.retry { display: flex; justify-content: center; align-items: center; color: #51394a; }
.desk { margin: 0 4px 4px; padding: 10px 12px 14px; background: #fff4d1; border-radius: 12px; border: 3px solid #e5ab63; color: #50343a; box-shadow: inset 0 0 0 2px #fff9df; }
.task { gap: 8px; min-height: 31px; }
.task-name { background: #a74734; padding: 4px 11px; font-weight: 800; color: #fff4d1; font-size: 14px; border-radius: 6px; }
.objective { flex: 1; font-size: 14px; font-weight: 750; line-height: 19px; }
.close, .undo { width: 32px; height: 32px; font-size: 24px; border-radius: 10px; background: #f1d9ac; }
.undo { background: var(--paper); }
.demo { padding: 9px 7px; background: #ffdfa0; border-radius: 9px; font-size: 13px; font-weight: 700; }
.clue { padding: 9px; margin: 6px 0; background: #ffdfa0; border-radius: 9px; font-size: 14px; line-height: 1.5; }
.got { margin-left: 10px; color: #a03b21; font-weight: 800; }
.dialog { margin-top: 10px; gap: 12px; }
.listen { width: 47px; height: 45px; flex: none; background: #2f876d; border: 2px solid #385142; border-radius: 15px; box-shadow: inset 0 3px #70c695, 0 3px #385142; }
.speaking { background: #db772d; }
.horn { width: 7px; height: 10px; border-radius: 2px; background: #fffadd; position: relative; margin-right: 7px; }
.horn::after { content:''; position: absolute; top: -5px; left: -3px; border: 10px solid transparent; border-right: 10px solid #fffadd; }
.waves { border-right: 3px solid #fffadd; border-radius: 50%; width: 11px; height: 21px; }
.line { flex: 1; min-width: 0; }
.english, .reply { display: block; font-size: 19px; line-height: 1.25; font-weight: 800; }
.subline { color: #826344; font-size: 13px; line-height: 20px; }
.pips, .slots { gap: 4px; margin-top: 5px; }
.stamp { width: 22px; height: 21px; border-radius: 5px; border: 1px dashed #bc9560; font-size: 15px; color: #bc9560; }
.stamp.lit { background: #ffd874; color: #92432b; border-style: solid; }
.letter { margin-top: 9px; border-bottom: 2px dashed #e4be7b; padding-bottom: 6px; }
.reply { min-height: 25px; word-spacing: 3px; }
.reply text { margin-right: 4px; }
.slot { width: 26px; height: 27px; text-align: center; font-size: 20px; font-weight: 800; border-bottom: 3px solid #d4a264; }
.slot.filled { color: #197951; border-color: #34c77b; }
.pieces { justify-content: center; gap: 5px; margin: 13px 0 3px; }
.piece { min-width: 0; flex: 1; max-width: 58px; height: 42px; background: #fffef3; font-size: 22px; font-weight: 800; border: 2px solid #a36d49; border-radius: 10px; box-shadow: 0 4px #c6915c; }
.sound { height: 57px; flex-direction: column; }
.quiet { border-style: dashed; }
.ipa { font-size: 12px; font-weight: 500; }
.piece.next { background: #ffdb7a; border-color: #d2762c; transform: translateY(-2px); }
.piece.lit { background: #caf2ab; color: #246643; border-color: #508f58; box-shadow: 0 3px #508f58; }
.piece.hearing { transform: translateY(-4px); color: #bf431c; border-color: #ff9a6b; }
.piece.used { opacity: .23; box-shadow: none; }
.sentence { flex-wrap: wrap; row-gap: 9px; }
.sentence .piece, .action { flex: auto; max-width: none; font-size: 16px; padding: 0 8px; }
.feedback, .warning, .credit { font-size: 13px; text-align: center; margin-top: 12px; color: #bd4729; }
.warning { background: var(--accent-soft); padding: 9px; border-radius: 12px; color: var(--accent-text); }
.ok { color: #197951; font-weight: 800; }
.notes { margin: 17px 1px 0; padding: 15px 16px; color: var(--ink); font-size: 14px; line-height: 1.6; }
.tip-title { display: block; margin-bottom: 4px; font-weight: 800; color: var(--accent-text); }
.album { flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.entry { padding: 7px 10px; font-weight: 700; background: var(--surface-2); border-radius: 10px; }
.entry.on { background: #ffd874; color: #92432b; }
.prize { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0 6px 4px; padding: 6px 8px 6px 12px; color: #50343a; background: #fff4d1; border: 3px solid #ed712e; border-radius: 12px; animation: fade-up .35s; }
.prize-kicker { flex: none; font-size: 13px; font-weight: 800; color: #a74734; }
.prize-en { flex: 1; min-width: 0; font-size: 16px; font-weight: 800; line-height: 22px; }
.prize-x { flex: none; width: 28px; height: 28px; border-radius: 8px; background: #ed712e; color: #fff8ee; font-size: 18px; font-weight: 800; line-height: 28px; text-align: center; }
.credit { font-size: 12px; color: var(--muted); }
.shake { color: #f15a36; animation: shake .4s; }
@keyframes shake { 25%, 75% { transform: translateX(-8px); } 50% { transform: translateX(8px); } }
.fade-up { animation: fade-up .35s; }
@keyframes fade-up { from { opacity: 0; transform: translateY(6px); } }
</style>
