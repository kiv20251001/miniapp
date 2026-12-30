// Node 22 + ffmpeg. Run in apps/miniprogram:
// npm install --prefix .cache/phonics kokoro-js@1.2.1
// node scripts/build-phonics-audio.mjs [town-v4 words-v3 talk-pep3a-v3 ...]
// 不带参数时只补还没生成的语音包；带包名时重新生成指定的包。
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { build } from 'esbuild'

const require = createRequire(new URL('../.cache/phonics/package.json', import.meta.url))
const { KokoroTTS } = require('kokoro-js')
const { phonemize } = require('phonemizer')
const { pipeline, env } = require('@huggingface/transformers')
const root = 'https://raw.githubusercontent.com/purplecomputerorg/openlettersounds/4f3263be3a961587d175f73b19553e3c07a016e5/sounds/en-us/marin/'
const dest = new URL('../cloud-storage/phonics/', import.meta.url)
const bundle = await build({
  stdin: {
    contents: ['lessons', 'books', 'clips'].map(name => `export * from './${name}'`).join('\n'),
    resolveDir: fileURLToPath(new URL('../src/subphonics/', import.meta.url)),
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const { voiceKeys, ipa, books, wordKeys, talkLines, talkPack, TOWN_PACK, WORD_PACK } =
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`)
const model = fileURLToPath(new URL('../.cache/phonics/model32', import.meta.url))
const source = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/'
// 每个角色固定一个美音音色，一问一答听得出是两个人；You 是孩子要说的回信。
const voices = {
  You: 'af_heart', May: 'af_heart', Nan: 'af_bella', Lan: 'af_sarah', Duo: 'af_kore',
  Bo: 'am_michael', Kit: 'am_puck', Lou: 'am_fenrir', Rui: 'af_nova',
}
const packs = new Map([
  [TOWN_PACK, new Map(voiceKeys().map(key => [key, 'You']))],
  [WORD_PACK, new Map(wordKeys().map(key => [key, 'You']))],
  ...books.map(book => [talkPack(book.id), talkLines(book.id)]),
])
const wanted = process.argv.slice(2)
for (const name of wanted) if (!packs.has(name)) throw Error(`Unknown pack ${name}`)
const todo = [...packs].filter(([name]) => wanted.length ? wanted.includes(name) : !existsSync(new URL(`${name}.bin`, dest)))
// Kokoro tokenizer encodes diphthongs as single tokens. IPA overrides, never letter names.
const phones = {
  sh: 'ʃʃ', ch: 'ʧ', th: 'θθ', ng: 'ŋŋ',
  ay: 'ˈA', eye: 'ˈI', oh: 'ˈO', ee: 'ˈiː', oo: 'ˈuː', shortoo: 'ˈʊ',
  ar: 'ˈɑɹ', or: 'ˈɔɹ', ir: 'ˈɜɹ', air: 'ˈɛɹ', ow: 'ˈW', oy: 'ˈY',
  dh: 'ðð', aw: 'ˈɔː', uh: 'əə', eer: 'ˈɪɹ', yoo: 'jˈuː', wuh: 'wˈʌ',
}

// 单独念会读错或读成另一个意思的词，按课文里的用法指定音标。
const spelled = { bird: 'bˈɜɹd.', use: 'jˈuz.', live: 'lˈɪv.', scissors: 'sˈɪzɚz.', chick: 'ʧˈɪk.' }

function encode(input, rate = '96k') {
  // 走临时文件，避免长句的 MP3 把管道写满后和 ffmpeg 互相等待。
  // 24 kHz 的 MP3 会把 cake、cheap 这类辅音压糊，手机上按 44.1 kHz 播放。
  const dir = mkdtempSync(join(tmpdir(), 'phonics-'))
  const src = join(dir, 'in.wav')
  const dest = join(dir, 'out.mp3')
  try {
    writeFileSync(src, input)
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100',
      '-af', 'apad=pad_dur=0.09', '-b:a', rate, '-write_xing', '0', '-id3v2_version', '0', dest])
    return readFileSync(dest)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
function decode(mp3) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', '24000', 'pipe:1'], {
    input: mp3, maxBuffer: 20_000_000,
  })
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4)
}
async function get(file) {
  const res = await fetch(root + file, { signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw Error(`${file} ${res.status}`)
  return res
}
mkdirSync(`${model}/onnx`, { recursive: true })
for (const file of ['config.json', 'tokenizer_config.json', 'tokenizer.json', 'onnx/model.onnx']) {
  const path = `${model}/${file}`
  if (existsSync(path)) continue
  const blocks = []
  const size = 325532232
  const step = 4 * 1024 * 1024
  for (let start = 0; start < size; start += step) {
    const end = Math.min(size, start + step)
    const headers = file.endsWith('.onnx') ? { Range: `bytes=${start}-${end - 1}` } : {}
    const res = await fetch(source + file, { headers, signal: AbortSignal.timeout(60000) })
    if (!res.ok) throw Error(`${file} ${res.status}`)
    blocks.push(Buffer.from(await res.arrayBuffer()))
    if (res.status === 200) break
    console.log(file, end, '/', size)
  }
  writeFileSync(path, Buffer.concat(blocks))
}
const hash = createHash('sha256').update(readFileSync(`${model}/onnx/model.onnx`)).digest('hex')
if (hash !== '8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb') throw Error('Corrupt ONNX file')
const tts = await KokoroTTS.from_pretrained(model, { dtype: 'fp32', device: 'cpu' })
env.cacheDir = fileURLToPath(new URL('../.cache/phonics/asr', import.meta.url))
const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en', { dtype: 'q8' })
async function openLetters(files) {
  const letters = await (await get('sounds.json')).json()
  for (const { letter, file, reviewed, ipa: source } of letters) {
    if (!reviewed || source !== `/${ipa[letter]}/`) throw Error(`Unverified ${letter}`)
    files.set('/' + letter, encode(Buffer.from(await (await get(file)).arrayBuffer())))
  }
  console.log('Open Letter Sounds:', files.size)
}
// 默认 G2P 把 work、first、birthday 的 /ɝ/ 标成英音不卷舌的 ɜː，统一改回美音。
const tokenizer = tts.tokenizer
tts.tokenizer = (text, options) => tokenizer(text.replace(/ɜːɹ?/g, 'ɜɹ'), options)
// 去掉首尾静音：开头留 40 ms，结尾留 100 ms 保住弱尾辅音。
function trim(samples, id) {
  let peak = 0
  for (const x of samples) peak = Math.max(peak, Math.abs(x))
  if (!(peak > 0.01)) throw Error(`Silent ${id}`)
  let start = 0
  let end = samples.length
  while (Math.abs(samples[start]) < 0.003) start++
  while (Math.abs(samples[end - 1]) < 0.003) end--
  return samples.slice(Math.max(0, start - 960), end + 2400).map(x => x * 0.86 / peak)
}
// 听写结果和原文按音标比较，tea 听成 T、hay 听成 hey 这类同音写法算对。
async function sounds(text) {
  const plain = text.toLowerCase().replace(/[^a-z0-9.:' ]/g, ' ').replace(/[.:](?!\d)/g, ' ').replace(/\s+/g, ' ').trim()
  return (await phonemize(plain, 'en-us')).join('').replace(/ɜːɹ?|ɚ/g, 'ɝ').replace(/ɐ/g, 'ə').replace(/ɾ/g, 't').replace(/[ᵻ]/g, 'ɪ').replace(/[ˈˌː ]/g, '')
}
async function hear(samples) {
  const size = Math.floor(samples.length / 1.5)
  const wave = new Float32Array(size + 16000)
  for (let i = 0; i < size; i++) {
    const p = i * 1.5
    const j = Math.floor(p)
    wave[8000 + i] = samples[j] + (p - j) * ((samples[j + 1] ?? 0) - samples[j])
  }
  return (await asr(wave, { max_new_tokens: 60 })).text.trim()
}
const doubts = []
const takesDir = new URL('../.cache/phonics/takes/', import.meta.url)
mkdirSync(takesDir, { recursive: true })
const digits = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' }
const alias = {
  eye: ['i', 'eye'], i: ['i', 'eye'], a: ['a'], oh: ['o'], see: ['see', 'c'], bee: ['bee', 'b'],
  tea: ['tea', 't'], pea: ['pea', 'p'], are: ['are', 'r'], be: ['be', 'b'], to: ['to', 'two', 'too'],
  // 单独的 an 太短，听写常写成 and；句子里的 an 仍按原文核对。
  an: ['an', 'and'],
  too: ['too', 'to', 'two'], for: ['for', 'four'], your: ['your', "you're"], by: ['by', 'buy', 'bye'],
  buy: ['buy', 'by', 'bye'], hens: ['hens', 'henz'], hen: ['hen'], cheap: ['cheap'], peach: ['peach'],
  colours: ['colours', 'colors'], colour: ['colour', 'color'], favourite: ['favourite', 'favorite'],
  metres: ['metres', 'meters'], metre: ['metre', 'meter'], ok: ['ok', 'okay'],
}
function tokensOf(text) {
  return text.toLowerCase().replace(/\b7[:.]30\b/g, 'seven thirty').replace(/(\d+)\.(\d+)/g, '$1 point $2').replace(/\d+/g, n => digits[n] || n)
    .replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean)
}
function heardWord(id, said) {
  const want = alias[id] || [id, ...(digits[id] ? [id] : [])]
  const got = tokensOf(said)
  return want.some(word => got.includes(word))
}
function heardLine(id, said) {
  const got = new Set(tokensOf(said))
  const need = tokensOf(id).filter(word => word.length > 2 || ['hen', 'kit', 'i'].includes(word))
  return need.every(word => (alias[word] || [word]).some(item => got.has(item)))
}
// 单个词放慢到 0.9 以下，开头会多出一个 “uh”，所以单词用正常语速。
// 单独念会被听成别的词时，改念两遍，仍然只保留这个词。
async function speak(id, who) {
  const voice = voices[who]
  if (!voice) throw Error(`Missing voice ${who}`)
  if (id.startsWith('/')) {
    const phone = phones[id.slice(1)]
    if (!phone) throw Error(`Missing IPA ${id}`)
    const audio = await tts.generate_from_ids(tokenizer(phone).input_ids, { voice, speed: 1 })
    audio.audio = trim(audio.audio, id)
    return Buffer.from(audio.toWav())
  }
  const sentence = /[.?!]$/.test(id)
  const word = id === 'i' ? 'I' : id
  const prompts = sentence ? [id] : [`${word}.`, `${word}. ${word}.`]
  const names = sentence
    ? [voice, 'af_sarah', 'am_michael', 'bf_emma', 'af_nicole']
    : [voice, 'af_nicole', 'af_bella', 'bf_emma', 'am_michael', 'am_puck', 'af_sarah', 'af_nova', 'am_adam']
  const heard = []
  let best
  for (const text of prompts) {
    for (const name of names) {
      for (const speed of sentence ? [0.92, 1] : [1]) {
        const audio = spelled[id] && text === `${word}.`
          ? await tts.generate_from_ids(tts.tokenizer(spelled[id]).input_ids, { voice: name, speed })
          : await tts.generate(text, { voice: name, speed })
        audio.audio = trim(audio.audio, id)
        // 只验收手机实际播放的 MP3。合成波形听对了，压成 MP3 后仍可能变成另一个词。
        const mp3 = encode(Buffer.from(audio.toWav()), '96k')
        best ??= mp3
        const said = await hear(decode(mp3))
        if (process.env.DEBUG) console.log(id, name, speed, text, JSON.stringify(said))
        const ok = sentence
          ? heardLine(id, said) || await sounds(said) === await sounds(id)
          : heardWord(id, said) || await sounds(said) === await sounds(id)
        if (ok) return mp3
        heard.push(`${name} ${said}`)
      }
    }
  }
  doubts.push(`${id} => ${heard.join(' | ')}`)
  return best
}
async function clipOk(id, mp3) {
  if (id.startsWith('/')) return true
  const said = await hear(decode(mp3))
  const sentence = /[.?!]$/.test(id)
  return sentence
    ? heardLine(id, said) || await sounds(said) === await sounds(id)
    : heardWord(id, said) || await sounds(said) === await sounds(id)
}
mkdirSync(dest, { recursive: true })
for (const [name, lines] of todo) {
  const files = new Map()
  if (name === TOWN_PACK) await openLetters(files)
  for (const [id, who] of lines) {
    if (files.has(id)) continue
    // 录好的先存本机缓存，中途停下可以接着跑；改了合成参数要清空这个目录。
    const file = new URL(createHash('md5').update(`v4:${who}:${id}`).digest('hex') + '.mp3', takesDir)
    if (existsSync(file) && !await clipOk(id, readFileSync(file))) unlinkSync(file)
    if (!existsSync(file)) writeFileSync(file, id.startsWith('/') ? encode(await speak(id, who)) : await speak(id, who))
    files.set(id, readFileSync(file))
    if (files.size % 20 === 0) console.log(name, files.size, '/', lines.size)
  }
  const index = {}
  let size = 0
  for (const key of lines.keys()) {
    const clip = files.get(key)
    index[key] = [size, clip.length]
    size += clip.length
  }
  const header = Buffer.from(JSON.stringify(index), 'ascii')
  const prefix = Buffer.from('UPH1\0\0\0\0')
  prefix.writeUInt32LE(header.length, 4)
  writeFileSync(new URL(`${name}.bin`, dest), Buffer.concat([prefix, header, ...[...lines.keys()].map(key => files.get(key))]))
  console.log(`${name}.bin`, lines.size, 'clips', size, 'bytes of audio')
}
if (doubts.length) console.log(`需要人工听一遍的 ${doubts.length} 段：\n${doubts.join('\n')}`)
