import { bookWord, spotAt, unitWords, type Unit } from './books'
import { spell, type GardenWord, type Point } from './game'
import { ipa } from './lessons'
import { talkOf, type TalkTurn } from './talks'

// 每一单元一课原创对话。只借用单元主题和练习词，不搬课本人物、插图或原文。
export type LessonPlay = {
  host: string
  hostZh: string
  pal: string
  palZh: string
  turns: TalkTurn[]
  ask: string
  askZh: string
  reply: string
  replyZh: string
  words: string[]
}

const glueWords: GardenWord[] = [
  spell('hello', 'hello', 'word', 'a word', 'h e ll:l oh'),
  spell('hi', 'hi', 'word', 'a word', 'h i:eye'),
  spell('i', 'i', 'word', 'a word', 'eye'),
  spell('am', 'am', 'word', 'a word', 'a m'),
  spell('look', 'look', 'word', 'a word', 'l oo:shortoo k'),
  spell('see', 'see', 'word', 'a word', 's ee'),
  spell('and', 'and', 'word', 'a word', 'a n d'),
  spell('this', 'this', 'word', 'a word', 'th i s'),
  spell('my', 'my', 'word', 'a word', 'm eye'),
  spell('at', 'at', 'word', 'a word', 'a t'),
  spell('the', 'the', 'word', 'a word', 'th e'),
  spell('a', 'a', 'word', 'a word', 'a'),
  spell('love', 'love', 'word', 'a word', 'l o v e:'),
  spell('like', 'like', 'word', 'a word', 'l i:eye k e:'),
  spell('are', 'are', 'word', 'a word', 'ar e:'),
  spell('nice', 'nice', 'word', 'a word', 'n i:eye c e:'),
  spell('have', 'have', 'word', 'a word', 'h a v e:'),
  spell('you', 'you', 'word', 'a word', 'y oo'),
  spell('or', 'or', 'word', 'a word', 'or'),
  spell('please', 'please', 'word', 'a word', 'p l ea:ee z e:'),
  spell('do', 'do', 'word', 'a word', 'd oo'),
  spell('want', 'want', 'word', 'a word', 'w a n t'),
  spell('can', 'can', 'word', 'a word', 'c a n'),
  spell('home', 'home', 'word', 'a word', 'h o:oh me:m'),
  spell('pal', 'pal', 'word', 'a word', 'p a l'),
  spell('we', 'we', 'word', 'a word', 'w ee'),
  spell('with', 'with', 'word', 'a word', 'w i th'),
  spell('by', 'by', 'word', 'a word', 'b eye'),
  spell('live', 'live', 'word', 'a word', 'l i v e:'),
  spell('yes', 'yes', 'word', 'a word', 'y e s'),
  spell('be', 'be', 'word', 'a word', 'b ee'),
  spell('then', 'then', 'word', 'a word', 'th e n'),
  spell('on', 'on', 'word', 'a word', 'o n'),
  spell('eat', 'eat', 'word', 'a word', 'ea:ee t'),
  spell('is', 'is', 'word', 'a word', 'i z'),
  spell('go', 'go', 'word', 'a word', 'g oh'),
  spell('today', 'today', 'word', 'a word', 't o d ay'),
  spell('pay', 'pay', 'word', 'a word', 'p ay'),
  spell('gives', 'gives', 'word', 'a word', 'g i v e: s'),
  spell('us', 'us', 'word', 'a word', 'u s'),
  spell('light', 'light', 'word', 'a word', 'l igh:eye t'),
  spell('weekend', 'weekend', 'word', 'a word', 'w ee k e n d'),
  spell('play', 'play', 'word', 'a word', 'p l ay'),
  spell('now', 'now', 'word', 'a word', 'n ow'),
  spell('had', 'had', 'word', 'a word', 'h a d'),
  spell('wear', 'wear', 'word', 'a word', 'w air'),
  spell('happy', 'happy', 'word', 'a word', 'h a pp:p y:ee'),
  spell('day', 'day', 'word', 'a word', 'd ay'),
  spell('take', 'take', 'word', 'a word', 't a:ay k e:'),
  spell('help', 'help', 'word', 'a word', 'h e l p'),
  spell('me', 'me', 'word', 'a word', 'm ee'),
  spell('stop', 'stop', 'word', 'a word', 's t o p'),
  spell('quiet', 'quiet', 'word', 'a word', 'qu:q i:eye e t'),
  spell('farm', 'farm', 'word', 'a word', 'f ar m'),
  spell('read', 'read', 'word', 'a word', 'r ea:ee d'),
  spell('table', 'table', 'word', 'a word', 't a b le:l'),
  spell('for', 'for', 'word', 'a word', 'f or'),
]
const glue = new Map(glueWords.map(word => [word.text, word]))

function spellOut(text: string): GardenWord | null {
  const letters = [...text].filter(ch => /[a-z]/.test(ch))
  if (!letters.length || letters.some(ch => !ipa[ch])) return null
  return { zh: text, text, kind: 'word', kindEn: 'a word', parts: letters.map(ch => ({ letters: ch, sound: ch })) }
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
    ask: talk.turns.map(turn => turn.en).join(' '),
    askZh: talk.turns.map(turn => `${turn.whoZh}：${turn.zh}`).join(' '),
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

export function lineKeys(line: string, spoken: Set<string>) {
  const keys: string[] = []
  for (const raw of line.replace(/[.,!?:;'-]/g, ' ').split(' ')) {
    const word = raw.toLowerCase()
    if (!word) continue
    if (spoken.has(word)) {
      keys.push(word)
      continue
    }
    const found = bookWord(word) || glue.get(word) || spellOut(word)
    if (!found) continue
    for (const part of found.parts) if (part.sound) keys.push('/' + part.sound)
  }
  return keys
}
