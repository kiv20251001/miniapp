import { books, bookBy, unitWords, type Book, type Unit } from './books'
import { mix, type GardenWord } from './game'
import { tokens, voiceKeys } from './lessons'
import { playOfUnit } from './play'

// 保留旧存档的里程碑编号。实际发现顺序和玩法由地图上的目标决定。
export const stages = ['intro', 'hunt', 'hunt', 'repair', 'meeting', 'repair', 'build', 'build', 'reply', 'won'] as const
export const lamps = [0, 0, 1, 2, 3, 3, 4, 5, 6, 6]
export const pets = ['cat', 'dog', 'duck', 'bird', 'fox', 'panda', 'sheep', 'cow']
export type Run = {
  step: number; collected: number[]; pending: Record<number, number>; parcel: number
  misses: number; streak: number; longest: number; best: number; missed: boolean
}
export type Journey = { book: string; unit: number; runs: Record<string, Run>; buddy: string }
export const runId = (book: string, unit: number) => `${book}:${unit}`
export const emptyRun = (): Run => ({ step: 0, collected: [], pending: {}, parcel: -1, misses: 0, streak: 0, longest: 0, best: 0, missed: false })
function restoreCollected(raw: unknown, total: number) {
  const ids = Array.isArray(raw) ? raw.filter(i => Number.isInteger(i) && i >= 0 && i < 6) : []
  return [...new Set([...ids, 0, 1, 2, 3, 4, 5])].slice(0, total)
}
const count = (n: unknown, max: number) => typeof n === 'number' && Number.isInteger(n) ? Math.min(max, Math.max(0, n)) : 0

export function bookWins(data: Journey, book: Book) {
  return book.units.filter((_, i) => data.runs[runId(book.id, i)]?.best).length
}
export function unlocked(data: Journey) {
  return books.map((book, i) => bookWins(data, book) ? pets[i] : '')
}
export function restoreJourney(raw: Partial<Journey> | null, legacy: { book: string; unit: number; beat: number }): Journey {
  const old = bookBy(legacy.book)
  const book = bookBy(raw?.book || '') || old || books[0]
  const unit = count(raw?.unit ?? (old ? legacy.unit : 0), book.units.length - 1)
  const data: Journey = { book: book.id, unit, buddy: '', runs: {} }
  for (const volume of books) {
    volume.units.forEach((_, i) => {
      const id = runId(volume.id, i)
      const r = raw?.runs?.[id]
      if (!r) return
      const best = count(r.best, 3)
      const step = count(r.step, stages.length - (best ? 1 : 2))
      const longest = count(r.longest, lamps[step])
      const collected = restoreCollected(r.collected, lamps[step])
      const pending: Record<number, number> = {}
      for (let j = 0; j < 6; j++) {
        const at = r.pending?.[j]
        if (!collected.includes(j) && Number.isFinite(at) && at > 0) pending[j] = Math.min(at, Date.now())
      }
      const parcel = Number.isInteger(r.parcel) && r.parcel >= 0 && r.parcel < 6 && !collected.includes(r.parcel) ? r.parcel : -1
      data.runs[id] = { step, collected, pending, parcel, best, longest, streak: count(r.streak, longest), misses: count(r.misses, 999), missed: !!r.missed }
    })
  }
  // 旧版能任意选课，不能把跳过的单元当成已通关。
  if (!raw && old && legacy.unit < book.units.length && legacy.beat > 0) {
    const step = [1, 2, 3, 4, 6, 7, 8][count(legacy.beat - 1, 6)]
    data.runs[runId(book.id, unit)] = { ...emptyRun(), step, collected: restoreCollected([], lamps[step]) }
  }
  const owned = unlocked(data).filter(Boolean)
  data.buddy = raw?.buddy && owned.includes(raw.buddy) ? raw.buddy : owned[0] || ''
  return data
}

export function score(run: Run) {
  return run.misses === 0 ? 3 : run.misses <= 3 ? 2 : 1
}
export function advance(run: Run, index = [0, 1, 2, 3, 4, 5].find(i => !run.collected.includes(i))): Run {
  const step = run.step + 1
  if (step >= stages.length) return run
  const adding = lamps[step] > lamps[run.step]
  const collected = [...run.collected]
  if (adding) {
    if (index == null || !Number.isInteger(index) || index < 0 || index >= 6 || collected.includes(index)) return run
    collected.push(index)
  }
  const streak = adding ? (run.missed ? 0 : run.streak + 1) : run.streak
  const best = stages[step] === 'won' ? Math.max(run.best, score(run)) : run.best
  const pending = { ...run.pending }
  if (adding && index != null) delete pending[index]
  const parcel = adding && index === run.parcel ? -1 : run.parcel
  return { ...run, step, collected, pending, parcel, best, streak, longest: Math.max(streak, run.longest), missed: false }
}
export function nextStop(data: Journey) {
  const route = books.flatMap(book => book.units.map((unit, i) => ({ book, unit, i })))
  const at = route.findIndex(s => s.book.id === data.book && s.i === data.unit)
  const ahead = [...route.slice(at + 1), ...route.slice(0, at)]
  const fresh = ahead.filter(s => !data.runs[runId(s.book.id, s.i)]?.best)
  return fresh.find(s => s.book.id === data.book) || fresh[0]
}

const recorded = new Set(voiceKeys())
export function wordAudio(word: GardenWord) {
  return recorded.has(word.text) ? [word.text] : word.parts.flatMap(p => p.sound && recorded.has('/' + p.sound) ? ['/' + p.sound] : [])
}
export function challenge(unit: Unit, step: number, index = lamps[step], activity?: 'hunt' | 'repair' | 'build' | 'listen') {
  const stage = activity ?? stages[step]
  const list = unitWords(unit)
  const word = list[Math.min(index, list.length - 1)]
  const parts = word.parts.map(p => p.letters)
  const vowel = word.parts.findIndex(p => p.sound && /[aeiou]/.test(p.letters))
  const gap = index % 2 === 1 || vowel < 0 ? 0 : vowel
  const correct = stage === 'repair' ? parts[gap] : word.text
  const memory = stage === 'hunt' && (unit.zh.startsWith('复习') || (index % 2 === 1 && ['zoo', 'park', 'market', 'trip', 'barn', 'diner', 'beach'].includes(unit.spot)))
  let cards: string[] = []
  if (stage === 'hunt') {
    cards = mix([correct, ...mix(list.filter(w => w !== word)).slice(0, 2).map(w => w.text)])
  } else if (stage === 'repair') {
    const pool = gap === 0 ? [...list.map(w => w.parts[0].letters), 's', 'b', 'm']
      : [...list.flatMap(w => w.parts.map(p => p.letters)).filter(s => /[aeiou]/.test(s)), 'a', 'e', 'i', 'o', 'u']
    cards = mix([correct, ...mix([...new Set(pool)].filter(s => s !== correct)).slice(0, 2)])
  }
  const answer = stage === 'reply' ? tokens(playOfUnit(unit).reply) : parts
  const tray = stage === 'reply' || stage === 'build' ? mix(answer) : answer
  return { stage, word, cards, memory, correct, gap, answer, tray, mask: parts.map((p, i) => i === gap ? '＿' : p).join('') }
}
