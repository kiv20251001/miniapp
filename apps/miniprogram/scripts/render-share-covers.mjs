// 工具页右上角转发用的 5:4 卡片图。好友卡片按 5:4 显示，页面截图是竖的会被压扁，所以每页单独画一张。
// 左边是标题和卖点，右边是这个工具的示意图；时钟、田字格、YIMU 字和小程序里画法一致。
// 图输出到 cloud-storage/share，上传云存储后分享卡片用 cloud:// File ID 读取（基础库 2.8.1 起支持），
// 不占主包体积；云存储没配置时分享退回主包里的通用推广图 static/share-cover.jpg。
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import Jimp from 'jimp'
import { OPEN_SANS, openFontOptions } from './open-fonts.mjs'

const require = createRequire(import.meta.url)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src')
const W = 500
const H = 400
const SCALE = 1.2
const SANS = OPEN_SANS
const NUM = OPEN_SANS
const INK = '#1c2430'
const DIAL = '#2b3340'

const sheetSource = await readFile(path.join(root, 'print/sheet.ts'), 'utf8')
const U_PATH = sheetSource.match(/const LOGO_PATH = '([^']+)'/)[1]
const YIMU_PATH = (await readFile(path.join(root, 'static/brand/yimu-logo.svg'), 'utf8')).match(/ d="([^"]+)"/)[1]

async function dataUri(file) {
  return `data:image/png;base64,${(await readFile(path.join(root, file))).toString('base64')}`
}

function glyph(char) {
  return require(`hanzi-writer-data/${char}.json`).strokes.map((d) => `<path d="${d}"/>`).join('')
}

function textWidth(text, size) {
  return Array.from(text).reduce((sum, char) => sum + (/[\u3000-\u9fff\uff00-\uffef]/.test(char) ? size : size * 0.58), 0)
}

function brand() {
  return `
    <defs>
      <linearGradient id="u" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffb45c"/><stop offset="0.48" stop-color="#ff7a45"/><stop offset="1" stop-color="#f15a36"/>
      </linearGradient>
    </defs>
    <rect x="32" y="30" width="34" height="34" rx="11" fill="url(#u)"/>
    <path d="${U_PATH}" fill="#fff" transform="translate(40.1 39.2) scale(0.178)"/>
    <text x="75" y="53" font-family="${NUM}" font-size="21" font-weight="800" fill="${INK}">Uday</text>
    <text x="138" y="53" font-family="${SANS}" font-size="13" font-weight="600" fill="#98a2b3">工具箱</text>`
}

function chips(list) {
  let x = 32
  return list
    .map(([label, color, bg]) => {
      const w = textWidth(label, 13) + 24
      const markup = `<rect x="${x}" y="196" width="${w}" height="28" rx="14" fill="${bg}"/>
        <text x="${x + w / 2}" y="214.5" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" fill="${color}">${label}</text>`
      x += w + 8
      return markup
    })
    .join('')
}

function frame({ accent, accent2, title, sub, tags, art }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fffaf6"/><stop offset="1" stop-color="#f2f4fb"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#28345a" flood-opacity="0.16"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <circle cx="468" cy="22" r="128" fill="${accent}" fill-opacity="0.13"/>
    <circle cx="18" cy="392" r="112" fill="${accent2}" fill-opacity="0.12"/>
    ${brand()}
    <text x="32" y="140" font-family="${SANS}" font-size="${title.length > 6 ? 30 : title.length > 5 ? 34 : 38}" font-weight="800" fill="${INK}">${title}</text>
    <text x="32" y="174" font-family="${SANS}" font-size="15" font-weight="500" fill="#6b7385">${sub}</text>
    ${chips(tags)}
    <text x="32" y="364" font-family="${SANS}" font-size="12" font-weight="500" fill="#98a2b3">微信小程序 · Uday家庭课表计划</text>
    <g transform="translate(262 58)">${art}</g>
  </svg>`
}

function card(inner, h = 284) {
  return `<rect x="0" y="0" width="216" height="${h}" rx="24" fill="#ffffff" stroke="#edf0f5" filter="url(#shadow)"/>${inner}`
}

/** 和 ClockFace 同样的比例：外圈、60 个刻度、数字、YIMU、指针、中心轴。 */
function clockFace(cx, cy, r, time) {
  const dial = r * 2 * (1 - (26 / 560) * 2)
  const inner = dial / 2
  const ticks = Array.from({ length: 60 }, (_, index) => {
    const major = index % 5 === 0
    const angle = (index * 6 * Math.PI) / 180
    const start = inner - dial * 0.03
    const end = start - dial * (major ? 0.047 : 0.024)
    const p = (radius) => `${(cx + radius * Math.sin(angle)).toFixed(2)} ${(cy - radius * Math.cos(angle)).toFixed(2)}`
    return `<path d="M${p(start)}L${p(end)}" stroke="${major ? DIAL : '#9aa1b2'}" stroke-width="${(dial * (major ? 0.012 : 0.006)).toFixed(2)}" stroke-linecap="round"/>`
  }).join('')
  const numbers = Array.from({ length: 12 }, (_, index) => {
    const value = index + 1
    const angle = (value * 30 * Math.PI) / 180
    return `<text x="${(cx + Math.sin(angle) * dial * 0.365).toFixed(2)}" y="${(cy - Math.cos(angle) * dial * 0.365).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${NUM}" font-size="${(dial * 0.079).toFixed(1)}" font-weight="700" fill="${DIAL}">${value}</text>`
  }).join('')
  const hand = (deg, length, width, color) => {
    const angle = (deg * Math.PI) / 180
    return `<path d="M${cx} ${cy}L${(cx + length * Math.sin(angle)).toFixed(2)} ${(cy - length * Math.cos(angle)).toFixed(2)}" stroke="${color}" stroke-width="${width.toFixed(2)}" stroke-linecap="round"/>`
  }
  const logoW = dial * 0.21
  const logoScale = logoW / 872
  let hands = ''
  if (time) {
    const { h, m, s } = time
    hands += hand((h % 12) * 30 + m * 0.5, dial * 0.25, dial * 0.031, DIAL)
    hands += hand(m * 6, dial * 0.37, dial * 0.02, DIAL)
    if (s !== undefined) hands += hand(s * 6, dial * 0.41, Math.max(1, dial * 0.008), '#f15a36')
  }
  return `
    <defs>
      <linearGradient id="rim${cx}${cy}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e9f1"/></linearGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rim${cx}${cy})" stroke="#e1e5ec" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${inner}" fill="#ffffff" stroke="#dde1e9" stroke-width="1"/>
    ${ticks}${numbers}
    <path d="${YIMU_PATH}" fill="${DIAL}" fill-opacity="0.78" fill-rule="evenodd" transform="translate(${cx - logoW / 2} ${cy - dial * 0.23 - (243 * logoScale) / 2}) scale(${logoScale})"/>
    ${hands}
    <circle cx="${cx}" cy="${cy}" r="${dial * 0.032}" fill="${DIAL}"/>
    <circle cx="${cx}" cy="${cy}" r="${dial * 0.012}" fill="#f15a36"/>`
}

function tianCell(x, y, size, char, color, opacity) {
  const scale = (size * 0.84) / 1024
  const offset = size * 0.08
  const strokes = char
    ? `<g fill="${color}" fill-opacity="${opacity}" transform="translate(${x + offset} ${y + offset}) scale(${scale}) translate(0 900) scale(1 -1)">${glyph(char)}</g>`
    : ''
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#fff" stroke="#7d8798" stroke-width="1.6"/>
    <path d="M${x + size / 2} ${y}v${size}M${x} ${y + size / 2}h${size}" stroke="#b7c0ce" stroke-width="1" stroke-dasharray="3 3"/>${strokes}`
}

function copybookArt() {
  const size = 54
  const rows = [['大', 22], ['人', 104]]
  const cells = rows
    .map(([char, y]) =>
      [0, 1, 2].map((col) => tianCell(22 + col * (size + 7), y, size, col === 2 ? '' : char, col === 0 ? INK : '#17824a', col === 0 ? 1 : 0.42)).join(''),
    )
    .join('')
  const staffY = 192
  const lines = [0, 1, 2, 3]
    .map((index) => `<path d="M22 ${staffY + index * 16}h172" stroke="${index === 2 ? '#c96a6a' : '#b7c0ce'}" stroke-width="${index === 2 ? 1.2 : 1}"/>`)
    .join('')
  return card(`${cells}
    <path d="M22 ${staffY}h172" stroke="#b7c0ce"/>${lines}
    <text x="30" y="${staffY + 32}" font-family="${NUM}" font-size="30" font-weight="500" fill="${INK}">good</text>
    <text x="116" y="${staffY + 32}" font-family="${NUM}" font-size="30" font-weight="500" fill="#17824a" fill-opacity="0.42">good</text>`)
}

function equation(x, y, tokens, size = 20) {
  let cursor = x
  return tokens
    .map((token) => {
      if (token === null) {
        const markup = `<rect x="${cursor}" y="${y - size * 0.62}" width="${size * 1.3}" height="${size * 1.12}" fill="#fff" stroke="#5b6474" stroke-width="1.5"/>`
        cursor += size * 1.3 + 6
        return markup
      }
      const [text, color] = Array.isArray(token) ? token : [token, '#2b3340']
      const markup = `<text x="${cursor}" y="${y}" dominant-baseline="central" font-family="${NUM}" font-size="${size}" font-weight="600" fill="${color}">${text}</text>`
      cursor += textWidth(text, size) + 6
      return markup
    })
    .join('')
}

function mathsArt() {
  const rows = [
    ['凑十法', '#ff7a45', '#fff1e8', ['8', ['+', '#ff7a45'], '5', '=', null]],
    ['破十法', '#3b82f6', '#eaf2ff', ['13', ['−', '#3b82f6'], '9', '=', null]],
    ['加减混合', '#1fae7e', '#e6f7f0', ['15', ['−', '#1fae7e'], '7', ['+', '#1fae7e'], null, '=', '12']],
  ]
  return card(
    rows
      .map(([label, color, bg, tokens], index) => {
        const y = 22 + index * 86
        const w = textWidth(label, 12) + 18
        return `<rect x="20" y="${y}" width="${w}" height="22" rx="11" fill="${bg}"/>
          <text x="${20 + w / 2}" y="${y + 15}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="${color}">${label}</text>
          ${equation(22, y + 50, tokens, 22)}
          ${index < 2 ? `<path d="M20 ${y + 76}h176" stroke="#eef1f5"/>` : ''}`
      })
      .join(''),
  )
}

function clockArt() {
  const bar = 'url(#day)'
  return `
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#f6faff"/></linearGradient>
      <linearGradient id="day" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2a3160"/><stop offset="0.28" stop-color="#f7b28a"/><stop offset="0.5" stop-color="#a9d0f5"/><stop offset="0.76" stop-color="#ee8a6e"/><stop offset="1" stop-color="#2a3160"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="216" height="284" rx="24" fill="url(#sky)" stroke="#e6eef8" filter="url(#shadow)"/>
    <circle cx="176" cy="36" r="15" fill="#ffd36b"/>
    <circle cx="176" cy="36" r="22" fill="#ffd36b" fill-opacity="0.25"/>
    ${clockFace(108, 128, 84, { h: 10, m: 10, s: 32 })}
    <rect x="22" y="244" width="172" height="10" rx="5" fill="${bar}"/>
    <circle cx="${22 + 172 * (10.17 / 24)}" cy="249" r="10" fill="#fff" stroke="#e1e5ec"/>
    <circle cx="${22 + 172 * (10.17 / 24)}" cy="249" r="5" fill="#ffb84d"/>`
}

/** 3D 太阳系：深色星空卡片，太阳、轨道、行星，底下一排月相。 */
function solarArt() {
  let seed = 7
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  const stars = Array.from({ length: 46 }, () =>
    `<circle cx="${(rand() * 216).toFixed(1)}" cy="${(rand() * 220).toFixed(1)}" r="${(0.5 + rand() * 1.1).toFixed(2)}" fill="#ffffff" fill-opacity="${(0.35 + rand() * 0.5).toFixed(2)}"/>`).join('')
  const cx = 108
  const cy = 128
  const orbit = (rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.42}" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>`
  const on = (rx, deg) => {
    const a = (deg * Math.PI) / 180
    return [cx + rx * Math.cos(a), cy + rx * 0.42 * Math.sin(a)].map((v) => v.toFixed(1))
  }
  const [mx, my] = on(40, 200)
  const [ex, ey] = on(64, 35)
  const [jx, jy] = on(92, 160)
  const phases = [0, 50, 90, 135, 180].map((E, i) => {
    const x = 40 + i * 34
    const y = 246
    const r = 11
    const cos = Math.cos((E * Math.PI) / 180)
    const lit = '#f4f1e6'
    const dark = '#2a3048'
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/>
      <path d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z" fill="${lit}"/>
      <ellipse cx="${x}" cy="${y}" rx="${(Math.abs(cos) * r).toFixed(2)}" ry="${r}" fill="${E > 90 ? lit : dark}"/>`
  }).join('')
  return `
    <defs>
      <linearGradient id="space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2446"/><stop offset="1" stop-color="#090c1a"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffcc66" stop-opacity="0.7"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
      <radialGradient id="sunCore" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#ffe9a8"/><stop offset="0.55" stop-color="#ffb340"/><stop offset="1" stop-color="#f1652f"/></radialGradient>
      <linearGradient id="earthFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#2f6fe0"/></linearGradient>
      <linearGradient id="jupiterFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f1e2c8"/><stop offset="0.3" stop-color="#d9a877"/><stop offset="0.5" stop-color="#f3e6cf"/><stop offset="0.72" stop-color="#c98f5e"/><stop offset="1" stop-color="#ead6b6"/>
      </linearGradient>
      <linearGradient id="saturnFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7bf"/><stop offset="1" stop-color="#d7b878"/></linearGradient>
    </defs>
    <rect x="0" y="0" width="216" height="284" rx="24" fill="url(#space)" filter="url(#shadow)"/>
    ${stars}
    ${orbit(40)}${orbit(64)}${orbit(92)}
    <circle cx="${cx}" cy="${cy}" r="46" fill="url(#glow)"/>
    <circle cx="${cx}" cy="${cy}" r="20" fill="url(#sunCore)"/>
    <circle cx="${mx}" cy="${my}" r="3.5" fill="#b5aca3"/>
    <circle cx="${ex}" cy="${ey}" r="7" fill="url(#earthFill)"/>
    <circle cx="${Number(ex) + 11}" cy="${Number(ey) - 6}" r="2.4" fill="#d6d3cc"/>
    <circle cx="${jx}" cy="${jy}" r="12" fill="url(#jupiterFill)"/>
    <g transform="translate(168 52) rotate(-18)">
      <path d="M-24 0a24 7 0 0 1 48 0" fill="none" stroke="#e6cf94" stroke-opacity="0.55" stroke-width="3.2"/>
      <circle r="12" fill="url(#saturnFill)"/>
      <path d="M-24 0a24 7 0 0 0 48 0" fill="none" stroke="#e6cf94" stroke-width="3.2"/>
    </g>
    <rect x="16" y="222" width="184" height="48" rx="16" fill="#ffffff" fill-opacity="0.07"/>
    ${phases}`
}

/** 切披萨：八块里涂上 eaten 块，配几片意式香肠。 */
function pizzaArt(eaten) {
  const cx = 108
  const cy = 128
  const r = 96
  const count = 8
  const at = (x, y, angle, radius) => `${(x + Math.cos(angle) * radius).toFixed(1)} ${(y + Math.sin(angle) * radius).toFixed(1)}`
  const slices = Array.from({ length: count }, (_, index) => {
    const a0 = -Math.PI / 2 + (index * 2 * Math.PI) / count
    const a1 = a0 + (2 * Math.PI) / count
    const mid = (a0 + a1) / 2
    const out = index < eaten ? 16 : 7
    const ox = cx + Math.cos(mid) * out
    const oy = cy + Math.sin(mid) * out
    const crust = `<path d="M${at(ox, oy, a0, 8)} L${at(ox, oy, a0, r)} A${r} ${r} 0 0 1 ${at(ox, oy, a1, r)} Z" fill="#e39a4e"/>`
    const cheese = `<path d="M${at(ox, oy, a0, 14)} L${at(ox, oy, a0, r * 0.82)} A${r * 0.82} ${r * 0.82} 0 0 1 ${at(ox, oy, a1, r * 0.82)} Z" fill="${index < eaten ? '#f4efe6' : '#f7c873'}"/>`
    return crust + cheese
  }).join('')
  const pepperoni = [2, 4, 6].map((index) => {
    const angle = -Math.PI / 2 + ((index + 0.5) * 2 * Math.PI) / count
    const mid = angle
    const out = 7
    const ox = cx + Math.cos(mid) * out
    const oy = cy + Math.sin(mid) * out
    return `<circle cx="${(ox + Math.cos(angle) * r * 0.5).toFixed(1)}" cy="${(oy + Math.sin(angle) * r * 0.5).toFixed(1)}" r="7" fill="#e23b2f"/>`
  }).join('')
  return `
    <circle cx="${cx}" cy="${cy}" r="${r + 18}" fill="#f6f1ea"/>
    ${slices}
    ${pepperoni}`
}

/** 3D 几何体：上面一个正方体和一个四棱锥，箭头指向下面四棱锥的展开图。 */
function cubeArt() {
  const p = (pt) => `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`
  const poly = (points, fill) => `<path d="M${points.map(p).join('L')}Z" fill="${fill}"/>`
  const s = 40
  const c = s * Math.cos(Math.PI / 6)
  const T = [64, 30]
  const L = [T[0] - c, T[1] + s / 2]
  const R = [T[0] + c, T[1] + s / 2]
  const M = [T[0], T[1] + s]
  const LB = [L[0], L[1] + s]
  const RB = [R[0], R[1] + s]
  const B = [T[0], M[1] + s]
  const apex = [160, 30]
  const baseL = [124, 96]
  const baseF = [156, 112]
  const baseR = [194, 94]
  // 四棱锥展开图：中间正方形，四边各接一个三角形
  const cx = 108
  const cy = 212
  const h = 17
  const sq = [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]]
  const tri = 30
  const net = [
    poly([sq[0], sq[1], [cx, cy - h - tri]], '#4fa3ff'),
    poly([sq[1], sq[2], [cx + h + tri, cy]], '#2fcf8a'),
    poly([sq[2], sq[3], [cx, cy + h + tri]], '#ff8f5a'),
    poly([sq[3], sq[0], [cx - h - tri, cy]], '#a07bff'),
    poly(sq, '#ffcf4d'),
  ].join('')
  return card(`
    <g stroke="#2c3654" stroke-width="2" stroke-linejoin="round">
      ${poly([T, R, M, L], '#ffcf4d')}
      ${poly([L, M, B, LB], '#ff8f5a')}
      ${poly([M, R, RB, B], '#ffb26b')}
      ${poly([apex, baseL, baseF], '#4fa3ff')}
      ${poly([apex, baseF, baseR], '#2f86f6')}
    </g>
    <path d="M176 122 C182 146 172 160 152 170" fill="none" stroke="#ff7a45" stroke-width="2.4" stroke-dasharray="5 4"/>
    <path d="M150 162 L150 172 L160 173" fill="none" stroke="#ff7a45" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g stroke="#2c3654" stroke-width="1.6" stroke-linejoin="round">${net}</g>`)
}

/** 单位换算：天平左边一袋面粉、右边两个 500 克砝码，下面一把拉出卷尺的尺子。 */
function unitsArt() {
  const weight = (x, label) => `
    <path d="M${x - 14} 116l3-20h22l3 20z" fill="url(#gold)"/>
    <rect x="${x - 5}" y="90" width="10" height="7" rx="3" fill="#d99a2b"/>
    <text x="${x}" y="111" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="800" fill="#6b3f05">${label}</text>`
  const ticks = Array.from({ length: 51 }, (_, index) => {
    const x = 24 + index * 3.36
    const h = index % 10 === 0 ? 12 : index % 5 === 0 ? 8 : 5
    return `<path d="M${x.toFixed(2)} 222v${h}" stroke="#6b5313" stroke-width="${index % 10 === 0 ? 1.4 : 0.8}"/>`
  }).join('')
  const labels = [0, 1, 2, 3, 4, 5].map((n) => `<text x="${24 + n * 33.6}" y="246" text-anchor="middle" font-family="${NUM}" font-size="10" font-weight="800" fill="#6b5313">${n}</text>`).join('')
  return card(`
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d48a1f"/></linearGradient>
      <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be0a8"/><stop offset="1" stop-color="#34c77b"/></linearGradient>
    </defs>
    <rect x="104" y="46" width="8" height="96" rx="4" fill="#a3acbd"/>
    <rect x="80" y="140" width="56" height="10" rx="5" fill="#7d889e"/>
    <rect x="26" y="42" width="164" height="8" rx="4" fill="url(#beamG)"/>
    <circle cx="108" cy="46" r="6" fill="#2c3654"/>
    <path d="M40 50l-20 68M40 50l20 68M176 50l-20 68M176 50l20 68" stroke="#9aa3b5" stroke-width="1.4"/>
    <path d="M14 118h52a26 9 0 0 1-52 0zM150 118h52a26 9 0 0 1-52 0z" fill="#9aa3b5"/>
    <path d="M22 80c0-8 36-8 36 0v32a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="#f3e2c3"/>
    <path d="M22 80c0-8 36-8 36 0-7 3-29 3-36 0z" fill="#e2c899"/>
    <g fill="#e8b04a"><ellipse cx="36" cy="96" rx="2.6" ry="4.6" transform="rotate(-30 36 96)"/><ellipse cx="44" cy="96" rx="2.6" ry="4.6" transform="rotate(30 44 96)"/><ellipse cx="36" cy="104" rx="2.6" ry="4.6" transform="rotate(-30 36 104)"/><ellipse cx="44" cy="104" rx="2.6" ry="4.6" transform="rotate(30 44 104)"/></g>
    ${weight(161, '500克')}
    ${weight(191, '500克')}
    <text x="108" y="184" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="800" fill="#ff6a33">1 千克 = 1000 克</text>
    <rect x="24" y="200" width="114" height="12" rx="3" fill="#ff9a4d"/>
    <rect x="134" y="196" width="8" height="20" rx="3" fill="#f15a36"/>
    <rect x="14" y="220" width="188" height="34" rx="4" fill="#fff1c4" stroke="#f0cf74"/>
    ${ticks}${labels}`)
}

/** 3D 人体器官：左边一个玻璃小人露出器官，右边三个演示的小标签。 */
function bodyArt() {
  const callout = (y, color, title, sub, line) => `
    <path d="${line}" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="3 3"/>
    <rect x="128" y="${y}" width="84" height="44" rx="12" fill="#ffffff" stroke="${color}" stroke-width="1.6"/>
    <circle cx="142" cy="${y + 22}" r="6" fill="${color}"/>
    <text x="154" y="${y + 19}" font-family="${SANS}" font-size="12" font-weight="800" fill="${INK}">${title}</text>
    <text x="154" y="${y + 34}" font-family="${SANS}" font-size="9.5" font-weight="700" fill="#7a8396">${sub}</text>`
  return card(`
    <defs>
      <linearGradient id="glassB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef7ff"/><stop offset="1" stop-color="#c7e3fb"/></linearGradient>
      <radialGradient id="lungB" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#ffd6dd"/><stop offset="1" stop-color="#ff8fa3"/></radialGradient>
    </defs>
    <g fill="url(#glassB)" stroke="#8cc4f5" stroke-width="2" stroke-linejoin="round">
      <path d="M50 252l4-92M90 252l-4-92" stroke-width="15" stroke-linecap="round"/>
      <path d="M30 70c-8 14-12 50-12 82M110 70c8 14 12 50 12 82" stroke-width="12" stroke-linecap="round"/>
      <path d="M44 62h52c8 0 13 6 13 13l-5 86c-1 10-8 16-18 16H54c-10 0-17-6-18-16l-5-86c0-7 5-13 13-13z"/>
      <circle cx="70" cy="34" r="22"/>
    </g>
    <g stroke="none">
      <path d="M62 74c-13 0-20 15-20 31 0 10 5 14 11 14 9 0 14-6 14-18V80c0-3-2-6-5-6z" fill="url(#lungB)"/>
      <path d="M78 74c13 0 20 15 20 31 0 10-5 14-11 14-9 0-14-6-14-18V80c0-3 2-6 5-6z" fill="url(#lungB)"/>
      <path d="M70 56v18M70 74l-8 7M70 74l8 7" stroke="#6fc0ec" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M73 124c-8-6-15-10-15-17 0-4 3-7 7-7 3 0 6 2 8 5 2-3 5-5 8-5 4 0 7 3 7 7 0 7-7 11-15 17z" fill="#ff4f66"/>
      <path d="M68 128c12-5 24 0 24 9 0 7-7 11-16 11-6 0-9-3-9-6 0-4 6-5 6-9 0-2-3-4-5-5z" fill="#ffa064"/>
      <path d="M52 152c6-4 30-4 36 0v16c-6 4-30 4-36 0z" fill="#e0a04e"/>
      <path d="M58 156c4 3 20 3 24 0M58 162c4 3 20 3 24 0" stroke="#ffb3a0" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="63" cy="32" r="2.6" fill="#2c3654"/>
    <circle cx="77" cy="32" r="2.6" fill="#2c3654"/>
    <path d="M63 41c4 3 10 3 14 0" stroke="#2c3654" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    ${callout(40, '#ff8fa3', '肺的呼吸', '吸气 · 呼气', 'M98 96 C112 92 116 70 128 64')}
    ${callout(112, '#ff4f66', '心脏跳动', '血液绕全身', 'M88 113 C106 116 114 132 128 134')}
    ${callout(184, '#ffa064', '食物旅行', '从嘴巴到大肠', 'M92 140 C110 150 112 196 128 206')}`)
}

/** 逻辑思维：过河的船，和要点灭的灯。 */
function logicArt() {
  const lamps = [0, 1, 2].map((index) => {
    const x = 28 + index * 52
    const on = index !== 1
    return `<circle cx="${x}" cy="48" r="16" fill="${on ? '#ffd15c' : '#2a3142'}"/>`
  }).join('')
  return card(`
    ${lamps}
    <rect x="24" y="118" width="64" height="78" rx="16" fill="#e7f6ea"/>
    <rect x="132" y="118" width="64" height="78" rx="16" fill="#e7f6ea"/>
    <rect x="96" y="132" width="36" height="64" rx="14" fill="#d7b48a"/>
    <circle cx="46" cy="150" r="10" fill="#f15a36"/>
    <circle cx="70" cy="168" r="10" fill="#ffd15c"/>
    <circle cx="154" cy="156" r="10" fill="#5aa6e6"/>`)
}

/** 拼音听写：四线格里的 pīn yīn，下面一个喇叭和两个田字格。 */
function pinyinArt() {
  const strip = (y) => [0, 1, 2, 3].map((index) => `<path d="M24 ${y + index * 16}h168" stroke="${index === 2 ? '#f1a3a3' : '#c6d3e6'}" stroke-width="1.4"/>`).join('')
  const tian = (x) => `
    <rect x="${x}" y="150" width="56" height="56" fill="#ffffff" stroke="#7d8ba3" stroke-width="2"/>
    <path d="M${x + 28} 150v56M${x} 178h56" stroke="#c9d1de" stroke-width="1.4" stroke-dasharray="4 3"/>`
  return card(`
    ${strip(40)}
    <text x="108" y="72" text-anchor="middle" font-family="${SANS}" font-size="34" font-weight="700" fill="#3b82f6">pīn yīn</text>
    ${tian(80)}${tian(140)}
    <text x="108" y="190" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${INK}">拼</text>
    <text x="168" y="190" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${INK}">音</text>
    <circle cx="42" cy="178" r="24" fill="#ff7a45"/>
    <path d="M32 172h6l8-7v26l-8-7h-6z" fill="#ffffff"/>
    <path d="M50 171a9 9 0 0 1 0 14" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M28 236h160" stroke="#edf0f5" stroke-width="2"/>
    <g font-family="${SANS}" font-size="15" font-weight="700" text-anchor="middle">
      <text x="48" y="262" fill="#ff7a45">ā</text><text x="88" y="262" fill="#34c77b">á</text><text x="128" y="262" fill="#3b82f6">ǎ</text><text x="168" y="262" fill="#8b6cf0">à</text>
    </g>`)
}

/** 像素小镇：复用工具图标里的小邮差，旁边的小猫对应下方的拼读卡片。 */
async function phonicsArt() {
  const tiles = ['c', 'a', 't'].map((letter, i) => `
    <g transform="translate(${6 + 14 * i} 53)">
      <path fill="#96532f" d="M1 0h8v1h1v9H9v1H1v-1H0V1h1z"/>
      <path fill="#ffda74" d="M1 1h8v8H1z"/>
      <path fill="#fff9dc" d="M1 1h8v7H1z"/>
      <text x="5" y="7.1" font-family="${SANS}" font-size="8" font-weight="700" text-anchor="middle" fill="#753a26">${letter}</text>
    </g>`).join('')
  return card(`
    <defs><clipPath id="town"><rect x="8" y="8" width="200" height="268" rx="17"/></clipPath></defs>
    <g clip-path="url(#town)">
      <g transform="translate(8 8) scale(4)">
        <path fill="#bde9f8" d="M0 0h50v67H0z"/>
        <path fill="#ffcd49" d="M7 3h6v1h2v2h1v5h-1v2h-2v1H7v-1H5v-2H4V6h1V4h2z"/>
        <path fill="#fffdf0" d="M0 12h5v-2h6v2h3v2h2v2H0zM19 7h3V5h3V3h6v2h3v2h3v2H19z"/>
        <path fill="#8fcf62" d="M0 23h15v-3h5v-2h7v2h6v3h17v44H0z"/>
        <path fill="#b4e968" d="M0 34h50v33H0z"/>
        <path fill="#ffe09a" d="M32 32h7v3h-2v4h-3v4h-4v4h5v3h7v3h8v14H0V55h4v-3h6v-4h7v-4h5v-4h4v-4h6z"/>
        <path fill="#8a4a2f" d="M6 21h4v13H6z"/>
        <path fill="#46924e" d="M0 23h2v-4h3v-2h6v2h3v3h2v6h-3v2H2v-2H0z"/>
        <path fill="#70c64c" d="M0 23h2v-4h3v-2h6v2h2v5h-3v2H0z"/>
        <path fill="#e45832" d="M4 22h2v2H4zM9 19h2v2H9z"/>
        <path fill="#9a5437" d="M25 21h21v12H25zM40 10h4v9h-4z"/>
        <path fill="#fff2c4" d="M26 22h19v10H26z"/>
        <path fill="#a14c2c" d="M22 21h2v-2h2v-2h2v-2h2v-2h2v-2h7v2h2v2h2v2h2v2h2v2h2v2H22z"/>
        <path fill="#f16d41" d="M25 21h2v-2h2v-2h2v-2h2v-2h5v2h2v2h2v2h2v2h2v1H25z"/>
        <path fill="#9a5437" d="M33 33v-7h1v-1h3v1h1v7zM40 25h4v4h-4zM27 25h4v4h-4z"/>
        <path fill="#ffce4b" d="M36 29h1v1h-1zM41 26h2v2h-2zM28 26h2v2h-2z"/>
        <path fill="#719f44" d="M5 48h23v2H5zM32 48h15v2H32z"/>
        <image href="${await dataUri('static/tools/phonics.png')}" x="1" y="21" width="30" height="30"/>
        <path fill="#713b29" d="M32 35h2v1h1v1h4v-1h1v-1h2v9h-1v2h3v-4h3v5h-1v2H32v-4h1v-1h-1z"/>
        <path fill="#ffb844" d="M33 37h1v1h6v-1h1v6h-1v4h5v-4h1v4h-1v1H33v-2h1v-3h-1z"/>
        <path fill="#fff0cc" d="M35 42h4v2h-1v3h1v1h-4z"/>
        <path fill="#713b29" d="M34 40h1v2h-1zM39 40h1v2h-1zM36 42h2v1h-2z"/>
        ${tiles}
      </g>
    </g>`)
}

async function toolboxArt() {
  const tiles = [
    ['static/tools/copybook.png', '字帖生成'],
    ['static/tools/maths.png', '计算题'],
    ['static/tools/clock.png', '认识时钟'],
    ['static/tools/pizza.png', '认识分数'],
    ['static/tools/solar.png', '3D 太阳系'],
    ['static/tools/cube.png', '3D 几何体'],
    ['static/tools/units.png', '单位换算'],
    ['static/tools/body.png', '3D 人体'],
    ['static/tools/logic.png', '逻辑思维'],
    ['static/tools/pinyin.png', '拼音听写'],
  ]
  const parts = []
  // 工具排成三列，最后一行不满时居中
  const cols = 3
  const dense = tiles.length > 9
  const tile = dense ? 46 : 54
  const colPitch = 76
  const rowPitch = dense ? 72 : 88
  for (const [index, [file, label]] of tiles.entries()) {
    const row = Math.floor(index / cols)
    const inRow = Math.min(cols, tiles.length - row * cols)
    const x = (216 - (inRow - 1) * colPitch - tile) / 2 + (index % cols) * colPitch
    const y = 10 + row * rowPitch
    parts.push(`
      <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="16" fill="url(#glass)" stroke="#ffffff" stroke-width="1.5" filter="url(#shadow)"/>
      <image href="${await dataUri(file)}" x="${x + tile * 0.18}" y="${y + tile * 0.18}" width="${tile * 0.64}" height="${tile * 0.64}"/>
      <text x="${x + tile / 2}" y="${y + tile + 15}" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="${INK}">${label}</text>`)
  }
  return `
    <defs>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#f6f7fd"/><stop offset="1" stop-color="#e9ecfa"/>
      </linearGradient>
    </defs>
    ${parts.join('')}`
}

const ORANGE = ['#ff7a45', '#fff1e8']
function cellArt() {
  return card(`
    <defs>
      <radialGradient id="cMem" cx="0.38" cy="0.34" r="0.72">
        <stop offset="0" stop-color="#f7f2ff"/><stop offset="0.65" stop-color="#dac8f7"/><stop offset="1" stop-color="#a583dc"/>
      </radialGradient>
      <radialGradient id="cNuc" cx="0.38" cy="0.35" r="0.7">
        <stop offset="0" stop-color="#b983ff"/><stop offset="1" stop-color="#6d3eb5"/>
      </radialGradient>
    </defs>
    <circle cx="108" cy="118" r="76" fill="url(#cMem)" stroke="#8b65cb" stroke-width="3.5"/>
    <circle cx="100" cy="108" r="28" fill="url(#cNuc)"/>
    <circle cx="94" cy="102" r="9.5" fill="#472185"/>
    <g transform="translate(148 138) rotate(-30)">
      <rect x="-20" y="-11" width="40" height="22" rx="11" fill="#e86a4c"/>
      <path d="M-13 0c3-5 6 5 10 0s6 5 10 0s5 5 6 0" fill="none" stroke="#ffe5d6" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g transform="translate(68 152) rotate(22)">
      <rect x="-18" y="-10" width="36" height="20" rx="10" fill="#3eb170"/>
      <path d="M-8 -4v8M0 -5v10M8 -4v8" stroke="#dcfce7" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <path d="M128 74c12 5 19 15 19 26" fill="none" stroke="#c87e96" stroke-width="5" stroke-linecap="round"/>
    <path d="M122 65c15 5 25 18 27 33" fill="none" stroke="#df99b0" stroke-width="4" stroke-linecap="round"/>
    <rect x="20" y="218" width="54" height="26" rx="13" fill="#f0ecff"/>
    <text x="47" y="235" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="700" fill="#7c5cf0">细胞</text>
    <rect x="81" y="218" width="54" height="26" rx="13" fill="#fff0e8"/>
    <text x="108" y="235" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="700" fill="#e8582c">病毒</text>
    <rect x="142" y="218" width="54" height="26" rx="13" fill="#e6f5ec"/>
    <text x="169" y="235" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="700" fill="#17824a">DNA</text>
    <text x="108" y="268" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="600" fill="#6b7385">自由旋转 · 展开结构 · 课本讲解</text>
  `)
}

const GREEN = ['#17824a', '#e6f5ec']
const BLUE = ['#3b82f6', '#eaf2ff']
const PURPLE = ['#7c5cf0', '#f0ecff']

const covers = [
  {
    file: 'share/toolbox.jpg',
    accent: '#ffb45c', accent2: '#7c5cf0',
    title: '孩子练习工具箱', sub: '字帖 · 计算 · 拼音 · 分数 · 3D',
    tags: [['一键生成', ...ORANGE], ['A4 打印', ...BLUE], ['持续更新', ...PURPLE]],
    art: await toolboxArt(),
  },
  {
    file: 'share/copybook.jpg',
    accent: '#3fbf7f', accent2: '#ffb45c',
    title: '字帖生成', sub: '汉字、英文单词都能练',
    tags: [['田字格', ...GREEN], ['拼音', ...ORANGE], ['笔顺', ...BLUE]],
    art: copybookArt(),
  },
  {
    file: 'share/maths.jpg',
    accent: '#ffb45c', accent2: '#3b82f6',
    title: '计算题生成', sub: '凑十法 · 破十法 · 加减混合',
    tags: [['随机出题', ...ORANGE], ['自定义', ...BLUE], ['A4 打印', ...GREEN]],
    art: mathsArt(),
  },
  {
    file: 'share/clock.jpg',
    accent: '#7cc4ff', accent2: '#ffb45c',
    title: '认识时钟', sub: '拨一拨指针，天空跟着变',
    tags: [['拖动指针', ...BLUE], ['白天黑夜', ...ORANGE], ['小测验', ...GREEN]],
    art: clockArt(),
  },
  {
    file: 'share/solar.jpg',
    accent: '#7cc4ff', accent2: '#ffb340',
    title: '3D 太阳系', sub: '行星大小、公转、月相和四季',
    tags: [['动手玩', ...BLUE], ['月相', ...PURPLE], ['四季', ...ORANGE]],
    art: solarArt(),
  },
  {
    file: 'share/pizza.jpg',
    accent: '#f7c873', accent2: '#e23b2f',
    title: '认识分数', sub: '切开披萨，认识分子和分母',
    tags: [['动手切', ...ORANGE], ['几分之几', ...GREEN], ['小测验', ...BLUE]],
    art: pizzaArt(3),
  },
  {
    file: 'share/cube.jpg',
    accent: '#7cc4ff', accent2: '#ff7a45',
    title: '3D 几何体', sub: '正方体、棱柱、棱锥，展开看看',
    tags: [['展开图', ...ORANGE], ['三视图', ...BLUE], ['小测验', ...GREEN]],
    art: cubeArt(),
  },
  {
    file: 'share/units.jpg',
    accent: '#ffcf4d', accent2: '#34c77b',
    title: '单位换算', sub: '量一量、称一称，单位一看就懂',
    tags: [['小天平', ...ORANGE], ['卷尺', ...BLUE], ['A4 打印', ...GREEN]],
    art: unitsArt(),
  },
  {
    file: 'share/body.jpg',
    accent: '#7cc4ff', accent2: '#ff4f66',
    title: '3D 人体器官', sub: '一层层剖开，看看身体里有什么',
    tags: [['剖开看', ...BLUE], ['心跳呼吸', ...ORANGE], ['食物旅行', ...GREEN]],
    art: bodyArt(),
  },
  {
    file: 'share/logic.jpg',
    accent: '#7eb6ff', accent2: '#8b6cf0',
    title: '逻辑思维', sub: '过河、关灯，动手解开',
    tags: [['闯关', ...ORANGE], ['过河', ...BLUE], ['关灯', ...GREEN]],
    art: logicArt(),
  },
  {
    file: 'share/pinyin.jpg',
    accent: '#7cc4ff', accent2: '#ff7a45',
    title: '拼音听写', sub: '认一认、拼一拼、听一听、写一写',
    tags: [['四声', ...ORANGE], ['手机报听写', ...BLUE], ['A4 打印', ...GREEN]],
    art: pinyinArt(),
  },
  {
    file: 'share/phonics.jpg',
    accent: '#70c64c', accent2: '#ffbd3e',
    title: '自然拼读闯关', sub: '跟小邮差去像素小镇找物品',
    tags: [['拼读', ...GREEN], ['听写', '#986214', '#fff0bf'], ['组句开门', '#a14c2c', '#ffe9dc']],
    art: await phonicsArt(),
  },
  {
    file: 'share/cell.jpg',
    accent: '#9865a9', accent2: '#3eb170',
    title: '3D 细胞结构', sub: '细胞 · 病毒 · DNA 与 RNA',
    tags: [['自由旋转', ...PURPLE], ['展开观察', ...ORANGE], ['课本考点', ...GREEN]],
    art: cellArt(),
  },
]

// 传工具 key 时只更新对应的分享图，例如 node scripts/render-share-covers.mjs phonics。
const key = process.argv[2]
const selected = covers.filter(({ file }) => !key || file === `share/${key}.jpg`)
if (!selected.length) throw new Error(`Unknown share cover: ${key}`)
const font = await openFontOptions()
for (const { file, ...cover } of selected) {
  const markup = frame(cover)
  const png = new Resvg(markup, { fitTo: { mode: 'width', value: W * SCALE }, font }).render().asPng()
  const out = path.join(root, '../cloud-storage', file)
  await mkdir(path.dirname(out), { recursive: true })
  const image = await Jimp.read(png)
  await writeFile(out, await image.quality(80).getBufferAsync(Jimp.MIME_JPEG))
}
console.log(`rendered ${selected.length} share covers`)
