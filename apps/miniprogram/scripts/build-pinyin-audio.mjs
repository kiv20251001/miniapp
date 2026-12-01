// 生成「拼音听写」的音节声音：node scripts/build-pinyin-audio.mjs
//
// 输出 cloud-storage/pinyin/pinyin-v4.bin（上传到云存储同名路径）和 src/subpinyin/syllables.ts（合法音节表）。
// 声音来自 scripts/prepare-pinyin-audio.py 整理好的 .cache/pinyin-clean（ma1.mp3 这种文件名）。
// 主录音是 davinfifield/mp3-chinese-pinyin-sound（The Unlicense，公有领域）。
// 缺的音节和读错的 shen4、sheng4 用 audio-cmn（Chen Wang，CC BY-SA）补。
// ong 不能单独成音节，是从 dong 里切出韵母，只给点韵母和三拼用。
// 换了声音要换文件名，同时改 src/subpinyin/voice.ts 里的 FILE。
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pinyin } from 'pinyin-pro'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const audioDir = join(root, '.cache/pinyin-clean')
const output = join(root, 'cloud-storage/pinyin/pinyin-v4.bin')
const tableFile = join(root, 'src/subpinyin/syllables.ts')

/** pinyin-pro 的数字调：ü 写成 v，轻声是 0 */
function readings(char) {
  const list = pinyin(char, { toneType: 'num', multiple: true, type: 'array', v: true })
  return (Array.isArray(list) ? list : [list]).map((item) => item.trim()).filter((item) => /^[a-z]+[0-4]$/.test(item))
}

/** 叹词里只有辅音的 m、n、ng、hm、hng 不教，也不进表 */
const SYLLABLE = /^(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?[aoeiuv][a-z]*$/

const syllables = new Set()
for (let code = 0x4e00; code <= 0x9fff; code += 1) {
  for (const item of readings(String.fromCharCode(code))) {
    const base = item.slice(0, -1)
    // yo 是叹词，两套能商用的录音都没有，不放进表，免得点了没有声音
    if (base !== 'yo' && SYLLABLE.test(base)) syllables.add(base)
  }
}
const list = [...syllables].sort()
writeFileSync(
  tableFile,
  `/** 普通话里能读出来的音节（不带声调，ü 写成 v）。由 scripts/build-pinyin-audio.mjs 生成，不要手改。 */
export const SYLLABLES = new Set(${JSON.stringify(list.join(' '))}.split(' '))
`,
)

if (!existsSync(audioDir)) {
  console.error(`缺少整理好的录音目录 ${audioDir}`)
  console.error('先按 scripts/prepare-pinyin-audio.py 开头的说明准备录音')
  process.exit(1)
}

/** 去掉 ID3，只留 MP3 帧，拼在一起时播放器才不会在音节中间停住。 */
function frames(file) {
  const buf = readFileSync(file)
  let start = 0
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const size = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f)
    start = 10 + size
  }
  while (start < buf.length - 1 && !(buf[start] === 0xff && (buf[start + 1] & 0xe0) === 0xe0)) start += 1
  let end = buf.length
  if (end - start > 128 && buf[end - 128] === 0x54 && buf[end - 127] === 0x41 && buf[end - 126] === 0x47) end -= 128
  return buf.subarray(start, end)
}

const files = new Map()
for (const name of readdirSync(audioDir)) {
  const match = /^([a-z]+)([1-4])\.mp3$/.exec(name)
  if (match) files.set(match[1] + match[2], join(audioDir, name))
}

const items = {}
const parts = []
const missing = []
let offset = 0
const bases = [...list, 'ong']
for (const base of bases) {
  for (const tone of [1, 2, 3, 4]) {
    const key = `${base}${tone}`
    const file = files.get(key)
    if (!file) {
      missing.push(key)
      continue
    }
    const data = frames(file)
    if (data.length < 8) {
      missing.push(key)
      continue
    }
    items[key] = [offset, data.length]
    parts.push(data)
    offset += data.length
  }
}

const rules = readFileSync(join(root, 'src/subpinyin/pinyin.ts'), 'utf8')
function soundBlock(name) {
  const start = rules.indexOf(`export const ${name}`)
  const end = rules.indexOf('\n}', start)
  return [...rules.slice(start, end).matchAll(/'([a-z]+[1-5])'/g)].map((match) => match[1])
}
const played = [...new Set([...soundBlock('INITIAL_SOUND'), ...soundBlock('FINAL_SOUND')])]
for (const key of played) {
  if (!items[key]) missing.push(key)
}

if (missing.length) {
  console.error(`录音里没有这 ${missing.length} 个：${missing.join(' ')}`)
  process.exit(1)
}

const reportPath = join(audioDir, 'report.json')
const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : { cmn: [], cut: {} }
const credit = [
  'Most syllables: davinfifield/mp3-chinese-pinyin-sound, The Unlicense (public domain). https://github.com/davinfifield/mp3-chinese-pinyin-sound',
  report.cmn?.length
    ? `These were missing or misrecorded there, so they use Chen Wang, CC BY-SA 3.0, from https://github.com/hugolpz/audio-cmn : ${report.cmn.join(' ')}.`
    : '',
  report.cut && Object.keys(report.cut).length
    ? `ong is not a syllable. ong1–ong4 are the vowel of the same speaker's dong, cut at the vowel, for the final chart and three-part spelling only.`
    : '',
  'Packed by Uday. Silence trimmed, loudness matched, 22.05 kHz mono 64 kbps. No neutral-tone recordings; playback falls back to the first tone.',
].filter(Boolean).join(' ')

const header = Buffer.from(JSON.stringify({ credit, items }))
const body = Buffer.concat(parts)
const out = Buffer.alloc(8 + header.length + body.length)
out.write('UPY1', 0, 'ascii')
out.writeUInt32LE(header.length, 4)
header.copy(out, 8)
body.copy(out, 8 + header.length)
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, out)
console.log(`写好 ${output}，${Object.keys(items).length} 个读音，${(out.length / 1024 / 1024).toFixed(1)} MB`)
