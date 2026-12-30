// node scripts/check-phonics-journey.mjs — no WeChat runtime, cloud access or build output.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const bundle = await build({
  stdin: {
    contents: ['campaign', 'books', 'lessons', 'play', 'clips', 'talks', 'trail', 'field', 'game', 'town', 'arcade'].map(name => `export * from './${name}'`).join('\n'),
    resolveDir: fileURLToPath(new URL('../src/subphonics/', import.meta.url)),
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const game = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`)
const { books, stages, emptyRun, advance, restoreJourney, runId, challenge, nextStop, lamps, score } = game
// 每句对话、回信和每个单词都必须有自己的录音，不能靠字母音拼。
const recordings = new Map()
for (const name of [game.TOWN_PACK, game.WORD_PACK, ...books.map(book => game.talkPack(book.id))]) {
  const file = readFileSync(new URL(`../cloud-storage/phonics/${name}.bin`, import.meta.url))
  assert.equal(file.toString('ascii', 0, 4), 'UPH1')
  const start = 8 + file.readUInt32LE(4)
  assert(start < 24000, `${name} index is too long`)
  const index = JSON.parse(file.toString('ascii', 8, start))
  const clips = new Set()
  let end = start
  for (const [key, [offset, size]] of Object.entries(index)) {
    assert.equal(start + offset, end, key)
    assert.equal(file[end], 255, key)
    end += size
    clips.add(key)
    if (process.argv.includes('--decode')) {
      const pcm = execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', 'pipe:0', '-ac', '1', '-ar', '24000', '-f', 's16le', 'pipe:1'], { input: file.subarray(end - size, end) })
      const seconds = pcm.length / 48000
      const count = key.split(' ').length
      assert(seconds > (count > 2 ? count * .16 : .1) && seconds < 1.6 + count * .75, `${name} ${key}: ${seconds.toFixed(2)}s`)
    }
  }
  assert.equal(end, file.length)
  recordings.set(name, clips)
}
const heard = (key, book) => assert(recordings.get(game.packOf(key, book)).has(key), `${book}: no recording for "${key}"`)
for (const word of game.vocabulary()) heard(word, 'pep3a')
const legacy = { book: '', unit: 0, beat: 0 }
let data = restoreJourney(null, legacy)
assert.equal(data.book, 'pep3a')
assert.equal(restoreJourney(null, { book: 'pep3b', unit: 2, beat: 5 }).runs['pep3b:2'].step, 6)
assert.equal(restoreJourney({ book: 'bad', unit: -2, buddy: 'cat' }, legacy).buddy, '')
assert.equal(score({ misses: 1 }), 2)
assert.equal(score({ misses: 4 }), 1)
assert.equal(advance({ ...emptyRun(), step: 8, best: 3, misses: 5 }).best, 3)
assert.equal(advance({ ...emptyRun(), step: 2, missed: true }).streak, 0)
const oldSave = restoreJourney({ runs: { 'pep3a:0': { step: 5 } } }, legacy)
assert.deepEqual(oldSave.runs['pep3a:0'].collected, [0, 1, 2])
const builds = game.plans.map(({ word, materials }, i) => {
  assert.equal(game.craftBlock([], word), null)
  assert.deepEqual(game.craftBlock([...materials, 'star'], word), ['star', word])
  return { word, x: 480 + i * 48, y: 576 }
})
assert.deepEqual(game.restoreTown({ builds }).builds, builds)
assert(!game.canBuild(builds[0], builds))
assert.deepEqual(game.restoreTown({ bag: ['tree', 'hut', 'bad'] }).bag, ['tree', 'hut'])

const pen = {
  save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
  fillRect(...args) { assert(args.every(Number.isFinite)); assert(this.fillStyle) },
  fillText(text, x, y) { assert(text && Number.isFinite(x + y)) },
}
let memory = 0
const allWords = new Set()
const actions = new Set()
const now = 1700000000000
const originalTargets = [
  ...game.neighbors.map(n => n.at), ...game.places, ...game.nodes, ...game.crateHomes,
  ...game.chests, game.lockedChest, game.boat, game.millWheel,
]
game.townWorld(pen)
for (const book of books) {
  for (const [i, unit] of book.units.entries()) {
    const id = runId(book.id, i)
    assert.equal(runId(data.book, data.unit), id)
    assert.equal(game.missions[unit.zh]?.length, 2, unit.zh)
    const play = game.playOfUnit(unit)
    assert(play.turns.length >= 4 && play.reply && play.replyZh)
    assert.equal(new Set(play.words).size, 6)
    const lesson = [...play.turns.map(turn => turn.en), play.reply].join(' ').toLowerCase()
    for (const word of play.words) assert(new RegExp(`\\b${word}\\b`).test(lesson), `${unit.zh} 对话里没有 ${word}`)
    for (const line of [...play.turns.map(turn => turn.en), play.reply]) heard(line, book.id)
    for (const token of game.tokens(play.reply)) heard(game.wordKey(token), book.id)
    const lit = []
    const order = [5, 1, 4, 2, 0, 3]
    const spots = game.fieldSpots(unit)
    const host = game.hostAtUnit(unit)
    const field = { host, name: play.host, theme: unit.theme, spots, flags: [host], buddy: 'cat', wings: true, crown: true, ...emptyRun() }
    assert.equal(game.fieldHit(field, { x: host.x, y: host.y - 64 }, now), -1)
    for (let time = now; time < now + 8000; time += 150) {
      for (const p of originalTargets) {
        assert.equal(game.fieldHit(field, p, time), undefined, `${unit.zh} overlaps (${p.x}, ${p.y})`)
      }
    }
    for (const spot of spots) {
      actions.add(spot.action)
      for (let time = now; time < now + 8000; time += 150) {
        assert.equal(game.fieldHit(field, game.positionOf(spot, time), time), spot.index, `${unit.zh} ${spot.word}`)
      }
    }
    for (const overview of [true, false]) {
      game.actors(pen, { ...game.freshTown(), level: 0, field, builds, feet: game.start, time: now, overview })
    }
    data.runs[id] = emptyRun()
    for (const [step, stage] of stages.entries()) {
      data = restoreJourney(JSON.parse(JSON.stringify(data)), legacy)
      let run = data.runs[id]
      assert.equal(run.step, step)
      assert.equal(lit.length, lamps[step])
      const spot = lamps[step + 1] > lamps[step] ? spots[order[lit.length]] : null
      if (spot) {
        const result = game.interact(spot, run, now)
        if (result !== 'play') {
          assert.equal(result, spot.action === 'parcel' ? 'carry' : spot.action)
          data = restoreJourney(JSON.parse(JSON.stringify(data)), legacy)
          run = data.runs[id]
          if (result === 'carry') {
            assert.equal(run.parcel, spot.index)
            assert.equal(game.interact(spot, run, now), 'full')
          } else if (result !== 'dig') assert.equal(game.interact(spot, run, now + 1), 'wait')
          assert.equal(game.interact(spot, run, now + game.GROW_MS, true), 'play')
        }
        if (lit.length) assert.equal(advance(run, order[0]), run)
      }
      const q = challenge(unit, step, spot?.index, spot && game.actionFor(spot))
      assert.deepEqual([...q.tray].sort(), [...q.answer].sort())
      if (q.memory) memory++
      if (q.cards.length) {
        assert.equal(new Set(q.cards).size, 3)
        assert(q.cards.includes(q.correct))
        if (q.stage === 'repair') assert.equal(q.mask.replace('＿', q.correct), q.word.text)
      }
      if (stage === 'reply') assert.deepEqual(q.answer, game.tokens(play.reply))
      if (spot) {
        assert.equal(q.word.text, spot.word)
        assert.equal(q.answer.join(''), q.word.text)
        assert(game.wordAudio(q.word).length)
        assert.deepEqual(game.wordAudio(q.word), [q.word.text])
        for (const part of q.word.parts) if (part.sound) { assert(game.ipa[part.sound]); heard('/' + part.sound, book.id) }
        lit.push(q.word.text)
        allWords.add(q.word.text)
      }
      for (const height of [342, 615]) {
        game.drawTrail(pen, height, {
          unit, cards: q.cards, lights: lamps[step], moving: .5, won: stage === 'won', hidden: q.memory,
          buddy: data.buddy, crown: false, hint: -1, bad: -1, talking: stage === 'intro' || stage === 'meeting',
        }, 12345)
        for (let j = 0; j < 3; j++) assert.equal(game.cardAt({ x: 62 + 118 * j, y: height - 45 }, height), j)
        assert.equal(game.cardAt({ x: 180, y: 50 }, height), -1)
      }
      data.runs[id] = advance(run, spot?.index)
      if (spot) assert.equal(game.interact(spot, data.runs[id], now), 'done')
    }
    assert.deepEqual(lit, order.map(j => unit.words[j]))
    assert.deepEqual(data.runs[id].pending, {})
    assert.equal(data.runs[id].parcel, -1)
    assert.equal(data.runs[id].best, 3)
    assert.equal(data.runs[id].longest, 6)
    assert.equal(game.bookWins(data, book), i + 1)
    const next = nextStop(data)
    if (next) { data.book = next.book.id; data.unit = next.i }
  }
}
assert.equal(nextStop(data), undefined)
assert.deepEqual(game.unlocked(data), game.pets)
assert(memory > 0)
assert.equal(actions.size, 6)
console.log(`${books.length} books · ${Object.keys(data.runs).length} units · ${allWords.size} words · ${memory} memory rounds · ${game.pets.length} buddies · ${actions.size} field activities · ${builds.length} recipes`)
