import { bookBy, books, bookWord, vocabulary } from './books'
import { tokens, voiceKeys, wordKey } from './lessons'
import { playOfUnit } from './play'

// 录音脚本和游戏共用这份清单：台词按整句录，单词按整词录，不用字母音拼凑。
// 改了台词、回信或词表，要重新生成并上传对应的语音包，同时递增文件名里的版本号。
const base = new Set(voiceKeys())
const words = new Set(vocabulary())
for (const book of books) for (const unit of book.units) {
  for (const token of tokens(playOfUnit(unit).reply)) words.add(wordKey(token))
}
for (const text of vocabulary()) for (const { sound } of bookWord(text)!.parts) if (sound) words.add('/' + sound)
for (const key of base) words.delete(key)

export const TOWN_PACK = 'town-v4'
export const WORD_PACK = 'words-v3'
export const talkPack = (book: string) => `talk-${book}-v3`
export const wordKeys = () => [...words]

/** 一册里的全部台词和回信 → 说话人。回信由孩子来说，和台词同句时沿用台词的声音。 */
export function talkLines(book: string) {
  const lines = new Map<string, string>()
  const units = bookBy(book)?.units || []
  for (const unit of units) for (const { en, who } of playOfUnit(unit).turns) {
    if (!base.has(en) && !lines.has(en)) lines.set(en, who)
  }
  for (const unit of units) {
    const { reply } = playOfUnit(unit)
    if (!base.has(reply) && !lines.has(reply)) lines.set(reply, 'You')
  }
  return lines
}

/** 这段声音在哪个语音包里。 */
export const packOf = (key: string, book: string) =>
  base.has(key) ? TOWN_PACK : words.has(key) ? WORD_PACK : talkPack(book)
