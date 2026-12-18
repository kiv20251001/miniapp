// Node 22 + ffmpeg. Run in apps/miniprogram:
// npm install --prefix .cache/phonics kokoro-js@1.2.1
// node --experimental-strip-types scripts/build-phonics-audio.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { voiceKeys, ipa } from '../src/subphonics/lessons.ts'

const require = createRequire(new URL('../.cache/phonics/package.json', import.meta.url))
const { KokoroTTS } = require('kokoro-js')
const root = 'https://raw.githubusercontent.com/purplecomputerorg/openlettersounds/4f3263be3a961587d175f73b19553e3c07a016e5/sounds/en-us/marin/'
const dest = new URL('../cloud-storage/phonics/', import.meta.url)
const ids = voiceKeys()
const files = new Map()
const model = fileURLToPath(new URL('../.cache/phonics/model', import.meta.url))
const source = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/'
const voice = 'af_heart'
// Kokoro tokenizer encodes diphthongs as single tokens. IPA overrides, never letter names.
const phones = {
  sh: 'ʃʃ', ch: 'ʧ', th: 'θθ', ng: 'ŋŋ',
  ay: 'ˈA', eye: 'ˈI', oh: 'ˈO', ee: 'ˈiː', oo: 'ˈuː', shortoo: 'ˈʊ',
  ar: 'ˈɑɹ', or: 'ˈɔɹ', ir: 'ˈɜɹ', air: 'ˈɛɹ', ow: 'ˈW', oy: 'ˈY',
}

function encode(input) {
  return execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', '24000',
    '-af', 'apad=pad_dur=0.09', '-b:a', '64k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], { input })
}
async function get(file) {
  const res = await fetch(root + file, { signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw Error(`${file} ${res.status}`)
  return res
}
const letters = await (await get('sounds.json')).json()
for (const { letter, file, reviewed, ipa: source } of letters) {
  if (!reviewed || source !== `/${ipa[letter]}/`) throw Error(`Unverified ${letter}`)
  files.set('/' + letter, encode(Buffer.from(await (await get(file)).arrayBuffer())))
}
console.log('Open Letter Sounds:', files.size)
mkdirSync(`${model}/onnx`, { recursive: true })
for (const file of ['config.json', 'tokenizer_config.json', 'tokenizer.json', 'onnx/model_quantized.onnx']) {
  const path = `${model}/${file}`
  if (existsSync(path)) continue
  const blocks = []
  const size = 92361116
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
const hash = createHash('sha256').update(readFileSync(`${model}/onnx/model_quantized.onnx`)).digest('hex')
if (hash !== 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478') throw Error('Corrupt ONNX file')
const tts = await KokoroTTS.from_pretrained(model, { dtype: 'q8', device: 'cpu' })
for (const id of ids) {
  if (files.has(id)) continue
  // 默认 G2P 可能把 bird 转为不带 r 的 /bɜːd/。
  const phone = id.startsWith('/') ? phones[id.slice(1)] : id === 'bird' ? 'bˈɜɹd.' : null
  if (id.startsWith('/') && !phone) throw Error(`Missing IPA ${id}`)
  const audio = phone
    ? await tts.generate_from_ids(tts.tokenizer(phone).input_ids, { voice, speed: 0.8 })
    : await tts.generate(/[.?!]$/.test(id) ? id : `${id === 'i' ? 'I' : id}.`, { voice, speed: 0.88 })
  const samples = audio.audio
  let peak = 0
  for (const x of samples) peak = Math.max(peak, Math.abs(x))
  if (!(peak > 0.01) || samples.length < 2400) throw Error(`Check ${id}: peak=${peak}, length=${samples.length}`)
  for (let n = 0; n < samples.length; n++) samples[n] *= 0.86 / peak
  // 保留弱尾辅音和 100 ms 余量，去掉模型输出的长静音，减小连续拼读的停顿。
  let end = samples.length
  while (end && Math.abs(samples[end - 1]) < 0.003) end--
  audio.audio = samples.subarray(0, end + 2400)
  const mp3 = encode(Buffer.from(audio.toWav()))
  files.set(id, mp3)
  if (phone || files.size % 20 === 0) console.log(id, (samples.length / 24000).toFixed(2), 's')
}
const index = {}
let size = 0
for (const key of ids) {
  const clip = files.get(key)
  index[key] = [size, clip.length]
  size += clip.length
}
const header = Buffer.from(JSON.stringify(index), 'ascii')
const prefix = Buffer.from('UPH1\0\0\0\0')
prefix.writeUInt32LE(header.length, 4)
mkdirSync(dest, { recursive: true })
writeFileSync(new URL('town-v1.bin', dest), Buffer.concat([prefix, header, ...ids.map(key => files.get(key))]))
console.log('town-v1.bin', ids.length, 'clips', size, 'bytes of audio')
