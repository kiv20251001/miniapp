import { bookWord, spotAt, unitWords, type Unit } from './books'
import type { Point } from './game'
import { talkOf, type TalkTurn } from './talks'

// 每一单元一课原创对话。只借用单元主题和练习词，不搬课本人物、插图或原文。
export type LessonPlay = {
  host: string
  hostZh: string
  pal: string
  palZh: string
  turns: TalkTurn[]
  reply: string
  replyZh: string
  words: string[]
}

export function playOfUnit(unit: Unit): LessonPlay {
  const talk = talkOf(unit)
  const words = [...new Set(unitWords(unit).map(word => word.text))]
  return {
    host: talk.host,
    hostZh: talk.hostZh,
    pal: talk.pal,
    palZh: talk.palZh,
    turns: talk.turns,
    reply: talk.reply,
    replyZh: talk.replyZh,
    words,
  }
}

export function lessonProps(unit: Unit): { word: string; at: Point }[] {
  const spot = spotAt(unit.spot)
  return playOfUnit(unit).words.map((word, i) => ({
    word,
    at: { x: spot.x - 40 + (i % 3) * 40, y: spot.y + 42 + Math.floor(i / 3) * 36 },
  }))
}

export function lessonHostAt(unit: Unit): Point {
  const spot = spotAt(unit.spot)
  return { x: spot.x + 52, y: spot.y + 8 }
}
