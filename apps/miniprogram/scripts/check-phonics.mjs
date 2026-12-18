// node --experimental-strip-types scripts/check-phonics.mjs [--decode]
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { goal, restore, route, start, tiles } from '../src/subphonics/game.ts'
import { ipa, stops, tokens, voiceKeys } from '../src/subphonics/lessons.ts'
import { drawItem } from '../src/subphonics/sprites.ts'

const words = new Set()
function checkTray(answer, sentence) {
  const tray = tiles(answer, sentence)
  if (sentence) assert.notDeepEqual(tray, answer)
  for (const token of answer) {
    const i = tray.indexOf(token)
    assert(i >= 0, `Cannot build ${answer.join(' ')}: missing ${token}`)
    tray.splice(i, 1)
  }
  assert.equal(tray.length, sentence ? 0 : 2)
}
for (const station of stops) {
  assert.equal(station.words.length, 3)
  assert(station.askZh && station.replyZh && station.rule && station.tip)
  checkTray(tokens(station.reply), true)
  for (const word of station.words) {
    assert(!words.has(word.text))
    words.add(word.text)
    checkTray([...word.text], false)
    for (const { letters, sound } of word.parts) {
      if (sound) assert(ipa[sound], `${word.text}: missing ${sound}`)
      else assert.equal(letters, 'e')
    }
    let pixels = 0
    drawItem({ save() {}, restore() {}, fillRect() { assert.match(this.fillStyle, /^#[\da-f]{6}$/i); pixels++ } }, word.text, 20, 20, 36)
    assert(pixels > 0, `No sprite: ${word.text}`)
  }
}
assert.deepEqual(route(start, { x: 95, y: 98 }).map(p => p.x), [180, 180, 95])
const forged = restore([{ stamps: [1, 1, 4], written: [0, 1, 2], done: true }], stops.length)
assert.equal(forged.length, 1)
assert.equal(goal(forged[0]), 'find')
const progress = restore([{ stamps: [2, 0, 1], written: [2, 1, 0], done: true }], stops.length)
assert.deepEqual(progress.map(goal), ['won', 'find'])

const pack = readFileSync(new URL('../cloud-storage/phonics/town-v1.bin', import.meta.url))
assert.equal(pack.toString('ascii', 0, 4), 'UPH1')
const startAt = 8 + pack.readUInt32LE(4)
const index = JSON.parse(pack.toString('ascii', 8, startAt))
const keys = voiceKeys()
assert.deepEqual(Object.keys(index), keys)
let next = 0
for (const key of keys) {
  const [offset, length] = index[key]
  assert.equal(offset, next, key)
  next += length
  const mp3 = pack.subarray(startAt + offset, startAt + next)
  assert.equal(mp3[0], 255, key)
  assert(length > 500 && length < 48000, key)
  if (process.argv.includes('--decode')) {
    const pcm = execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', 'pipe:0', '-f', 's16le', 'pipe:1'], { input: mp3 })
    let voiced = 0
    for (let i = 0; i < pcm.length; i += 2) if (Math.abs(pcm.readInt16LE(i)) > 300) voiced++
    assert(voiced > 100, `Silent clip: ${key}`)
  }
}
assert.equal(startAt + next, pack.length)
console.log(`${stops.length} stations · ${words.size} illustrated words · ${keys.length} clips · ${pack.length} bytes`)
