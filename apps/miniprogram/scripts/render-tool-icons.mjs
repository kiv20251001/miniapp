// 工具箱图标：白色玻璃底上的彩色图案，每个工具一种颜色。
// 字帖的「米」取自 hanzi-writer-data 的楷体笔画，页面只引用生成的 PNG。
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { OPEN_SANS, openFontOptions } from './open-fonts.mjs'

const require = createRequire(import.meta.url)
const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/static/tools')
// 工具箱图标显示 64px，128 已是 2 倍图，再大只会占主包体积。
const SIZE = 128

function glyph(char) {
  return require(`hanzi-writer-data/${char}.json`).strokes
}

function copybook() {
  const strokes = glyph('米')
    .map((d) => `<path d="${d}"/>`)
    .join('')
  return `
    <rect x="18" y="18" width="84" height="84" fill="#ffffff" stroke="#7d8798" stroke-width="2.6"/>
    <path d="M60 20v80M20 60h80" stroke="#b7c0ce" stroke-width="1.5" stroke-dasharray="3.5 3.5"/>
    <g fill="#17824a" fill-opacity="0.62">
      <g transform="translate(23 23) scale(0.0723) translate(0 900) scale(1 -1)">${strokes}</g>
    </g>`
}

function maths() {
  return `
    <defs>
      <linearGradient id="plus" gradientUnits="userSpaceOnUse" x1="22" y1="23" x2="58" y2="59"><stop offset="0" stop-color="#ffb45c"/><stop offset="1" stop-color="#f15a36"/></linearGradient>
      <linearGradient id="minus" gradientUnits="userSpaceOnUse" x1="62" y1="23" x2="98" y2="59"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="times" gradientUnits="userSpaceOnUse" x1="22" y1="61" x2="58" y2="97"><stop offset="0" stop-color="#b9a4ff"/><stop offset="1" stop-color="#7c5cf0"/></linearGradient>
      <linearGradient id="divide" gradientUnits="userSpaceOnUse" x1="62" y1="61" x2="98" y2="97"><stop offset="0" stop-color="#6fe0b4"/><stop offset="1" stop-color="#1fae7e"/></linearGradient>
    </defs>
    <g stroke-width="9" stroke-linecap="round">
      <path d="M26 41h28M40 27v28" stroke="url(#plus)"/>
      <path d="M66 41h28" stroke="url(#minus)"/>
      <path d="M29 68l22 22M51 68 29 90" stroke="url(#times)"/>
      <path d="M66 79h28" stroke="url(#divide)"/>
    </g>
    <circle cx="80" cy="67" r="5" fill="url(#divide)"/>
    <circle cx="80" cy="91" r="5" fill="url(#divide)"/>`
}

function clock() {
  const ticks = Array.from({ length: 60 }, (_, index) => {
    const major = index % 5 === 0
    const angle = (index * 6 * Math.PI) / 180
    const outer = 46
    const inner = major ? 40.5 : 43.5
    const p = (r) => [60 + r * Math.sin(angle), 60 - r * Math.cos(angle)].map((value) => value.toFixed(2)).join(' ')
    return `<path d="M${p(outer)}L${p(inner)}" stroke="${major ? '#2b3340' : '#9aa1b2'}" stroke-width="${major ? 2.4 : 1}" stroke-linecap="round"/>`
  }).join('')
  const numbers = [
    ['12', 60, 31.5],
    ['3', 89, 60],
    ['6', 60, 88.5],
    ['9', 31, 60],
  ]
    .map(([label, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${OPEN_SANS}" font-size="12" font-weight="700" fill="#2b3340">${label}</text>`)
    .join('')
  const hand = (deg, length, width, color) => {
    const angle = (deg * Math.PI) / 180
    return `<path d="M60 60L${(60 + length * Math.sin(angle)).toFixed(2)} ${(60 - length * Math.cos(angle)).toFixed(2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
  }
  return `
    <defs>
      <radialGradient id="face" cx="0.5" cy="0.42" r="0.6">
        <stop offset="0.7" stop-color="#ffffff"/>
        <stop offset="1" stop-color="#eef0f5"/>
      </radialGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/>
        <stop offset="1" stop-color="#dfe3ec"/>
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="52" fill="url(#rim)"/>
    <circle cx="60" cy="60" r="48.5" fill="url(#face)" stroke="#e3e7ef" stroke-width="1"/>
    ${ticks}${numbers}
    ${hand(-60, 22, 5, '#2b3340')}
    ${hand(60, 33, 3.6, '#2b3340')}
    ${hand(200, 38, 1.4, '#f15a36')}
    <circle cx="60" cy="60" r="4" fill="#2b3340"/>
    <circle cx="60" cy="60" r="1.8" fill="#f15a36"/>`
}

function solar() {
  return `
    <defs>
      <radialGradient id="sun" cx="0.4" cy="0.36" r="0.7"><stop offset="0" stop-color="#ffe08a"/><stop offset="0.55" stop-color="#ffb340"/><stop offset="1" stop-color="#f15a36"/></radialGradient>
      <linearGradient id="earth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="ringed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a4ff"/><stop offset="1" stop-color="#7c5cf0"/></linearGradient>
    </defs>
    <ellipse cx="60" cy="64" rx="48" ry="21" transform="rotate(-20 60 64)" stroke="#c4cad8" stroke-width="2.2"/>
    <circle cx="60" cy="64" r="20" fill="url(#sun)"/>
    <circle cx="17" cy="76" r="8" fill="url(#earth)"/>
    <g transform="translate(88 27) rotate(-20)">
      <path d="M-19 0a19 5.5 0 0 1 38 0" stroke="#7c5cf0" stroke-width="2.6" stroke-opacity="0.45"/>
      <circle r="10.5" fill="url(#ringed)"/>
      <path d="M-19 0a19 5.5 0 0 0 38 0" stroke="#7c5cf0" stroke-width="2.6"/>
    </g>`
}

function pizza() {
  const cx = 60
  const cy = 62
  const r = 40
  const slice = (index, count, color) => {
    const a0 = -Math.PI / 2 + (index * 2 * Math.PI) / count
    const a1 = a0 + (2 * Math.PI) / count
    const arc = (angle, radius) => `${(cx + Math.cos(angle) * radius).toFixed(1)} ${(cy + Math.sin(angle) * radius).toFixed(1)}`
    return `<path d="M${cx} ${cy} L${arc(a0, r)} A${r} ${r} 0 0 1 ${arc(a1, r)} Z" fill="${color}"/>`
  }
  const pepperoni = (index) => {
    const angle = -Math.PI / 2 + ((index + 0.5) * 2 * Math.PI) / 6
    return `<circle cx="${(cx + Math.cos(angle) * r * 0.55).toFixed(1)}" cy="${(cy + Math.sin(angle) * r * 0.55).toFixed(1)}" r="4" fill="#e23b2f"/>`
  }
  return `
    <circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#e39a4e"/>
    ${Array.from({ length: 6 }, (_, index) => slice(index, 6, index < 2 ? '#f6f1e8' : '#f7c873')).join('')}
    ${[2, 4].map(pepperoni).join('')}
    <circle cx="86" cy="86" r="3" fill="#3fbf7f"/>`
}

/** 3D 几何体：后面一个四棱锥，前面一个等轴测正方体和一个正八面体。 */
function cube() {
  const p = (pt) => `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`
  const poly = (points, fill) => `<path d="M${points.map(p).join('L')}Z" fill="${fill}"/>`
  // 正方体
  const s = 30
  const c = s * Math.cos(Math.PI / 6)
  const T = [44, 52]
  const L = [T[0] - c, T[1] + s / 2]
  const R = [T[0] + c, T[1] + s / 2]
  const M = [T[0], T[1] + s]
  const LB = [L[0], L[1] + s]
  const RB = [R[0], R[1] + s]
  const B = [T[0], M[1] + s]
  // 四棱锥：底面是等轴测的正方形，只画前面两个三角形
  const apex = [82, 20]
  const baseL = [58, 58]
  const baseF = [82, 70]
  const baseR = [106, 58]
  // 正八面体
  const top = [90, 70]
  const bottom = [90, 114]
  const left = [73, 93]
  const right = [107, 93]
  const front = [86, 97]
  return `
    <defs>
      <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb84d"/></linearGradient>
      <linearGradient id="cubeLeft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a5c"/><stop offset="1" stop-color="#f15a36"/></linearGradient>
      <linearGradient id="cubeRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb26b"/><stop offset="1" stop-color="#ff7a45"/></linearGradient>
      <linearGradient id="pyrLeft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8d8ff"/><stop offset="1" stop-color="#5aa9ff"/></linearGradient>
      <linearGradient id="pyrRight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fb6ff"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="octTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9af0c8"/><stop offset="1" stop-color="#3fcf8e"/></linearGradient>
      <linearGradient id="octBottom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fcf8e"/><stop offset="1" stop-color="#14a86b"/></linearGradient>
    </defs>
    <g stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round">
      ${poly([apex, baseL, baseF], 'url(#pyrLeft)')}
      ${poly([apex, baseF, baseR], 'url(#pyrRight)')}
      ${poly([T, R, M, L], 'url(#cubeTop)')}
      ${poly([L, M, B, LB], 'url(#cubeLeft)')}
      ${poly([M, R, RB, B], 'url(#cubeRight)')}
      ${poly([top, left, front], 'url(#octTop)')}
      ${poly([top, front, right], 'url(#octTop)')}
      ${poly([left, bottom, front], 'url(#octBottom)')}
      ${poly([front, bottom, right], 'url(#octBottom)')}
    </g>`
}

/** 单位换算：一架天平，左盘一个苹果、右盘一个砝码，下面一把尺子。 */
function units() {
  const ticks = Array.from({ length: 17 }, (_, index) => {
    const x = 22 + index * 4.75
    const h = index % 4 === 0 ? 7 : 4
    return `<path d="M${x.toFixed(2)} 88v${h}" stroke="#8a6a1c" stroke-width="${index % 4 === 0 ? 1.6 : 1}"/>`
  }).join('')
  return `
    <defs>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#f2a93b"/></linearGradient>
      <linearGradient id="post" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a95ab"/><stop offset="0.5" stop-color="#c3c9d6"/><stop offset="1" stop-color="#8a95ab"/></linearGradient>
      <linearGradient id="weight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d48a1f"/></linearGradient>
      <radialGradient id="apple" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#e23b2f"/></radialGradient>
    </defs>
    <rect x="57" y="26" width="6" height="50" rx="3" fill="url(#post)"/>
    <rect x="44" y="74" width="32" height="7" rx="3.5" fill="#7d889e"/>
    <rect x="18" y="24" width="84" height="6" rx="3" fill="url(#beam)"/>
    <circle cx="60" cy="27" r="4.5" fill="#2c3654"/>
    <path d="M24 30l-9 26M24 30l9 26M96 30l-9 26M96 30l9 26" stroke="#9aa3b5" stroke-width="1.4"/>
    <path d="M11 56h26a13 6 0 0 1-26 0zM83 56h26a13 6 0 0 1-26 0z" fill="#9aa3b5"/>
    <circle cx="24" cy="46" r="10" fill="url(#apple)"/>
    <path d="M24 36c1-3 3-5 5-6" stroke="#7a4a2a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M26 35c3-3 7-3 8-1-3 3-6 3-8 1z" fill="#3fbf7f"/>
    <path d="M89 56l3-14h8l3 14z" fill="url(#weight)"/>
    <rect x="93" y="38" width="6" height="5" rx="2" fill="#d99a2b"/>
    <rect x="18" y="86" width="84" height="18" rx="3" fill="#ffe08a" stroke="#e8b84a" stroke-width="1.2"/>
    ${ticks}`
}

/** 3D 人体器官：一个淡蓝色的玻璃小人，胸口露出两片肺和一颗心，下面一个胃。 */
function body() {
  return `
    <defs>
      <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f2ff"/><stop offset="1" stop-color="#b9dcfb"/></linearGradient>
      <radialGradient id="lung" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#ffd0d8"/><stop offset="1" stop-color="#ff8fa3"/></radialGradient>
      <radialGradient id="heart" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#ff7d8f"/><stop offset="1" stop-color="#e8304a"/></radialGradient>
      <linearGradient id="stomach" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc58a"/><stop offset="1" stop-color="#ff8a45"/></linearGradient>
    </defs>
    <g fill="url(#glassBody)" stroke="#86bff2" stroke-width="2">
      <path d="M36 46c-6 12-9 28-9 46M84 46c6 12 9 28 9 46" fill="none" stroke="#86bff2" stroke-width="13" stroke-linecap="round"/>
      <path d="M36 46c-6 12-9 28-9 46M84 46c6 12 9 28 9 46" fill="none" stroke="#d4eafd" stroke-width="9" stroke-linecap="round"/>
      <path d="M38 40h44c4 0 7 3 7 7l-3 46c0 6-5 11-11 11H45c-6 0-11-5-11-11l-3-46c0-4 3-7 7-7z"/>
      <circle cx="60" cy="22" r="14"/>
    </g>
    <path d="M52 48c-8 0-12 9-12 19 0 6 3 9 7 9 6 0 9-4 9-11V52c0-2-2-4-4-4z" fill="url(#lung)"/>
    <path d="M68 48c8 0 12 9 12 19 0 6-3 9-7 9-6 0-9-4-9-11V52c0-2 2-4 4-4z" fill="url(#lung)"/>
    <path d="M60 32v14M60 46l-6 5M60 46l6 5" stroke="#7cc6ee" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M62 78c-5-4-10-7-10-12 0-3 2-5 5-5 2 0 4 1 5 3 1-2 3-3 5-3 3 0 5 2 5 5 0 5-5 8-10 12z" fill="url(#heart)"/>
    <path d="M58 82c8-3 16 0 16 6 0 5-5 8-11 8-4 0-6-2-6-4 0-3 4-3 4-6 0-2-2-3-3-4z" fill="url(#stomach)"/>
    <circle cx="55" cy="20" r="1.8" fill="#2c3654"/>
    <circle cx="65" cy="20" r="1.8" fill="#2c3654"/>
    <path d="M55 26c3 2.4 7 2.4 10 0" stroke="#2c3654" stroke-width="1.8" stroke-linecap="round"/>`
}

/** 逻辑思维：一条镜子，左右盖子颜色对称。 */
function logic() {
  return `
    <rect x="56" y="22" width="8" height="76" rx="4" fill="#5aa6e6"/>
    <circle cx="32" cy="40" r="16" fill="#8b6cf0"/>
    <circle cx="32" cy="80" r="16" fill="#ffd15c"/>
    <circle cx="88" cy="40" r="16" fill="#8b6cf0"/>
    <circle cx="88" cy="80" r="16" fill="#ffd15c"/>`
}

/** 拼音听写：四线格里一个带一声的 ā，右边是声波。 */
function pinyin() {
  return `
    <defs>
      <linearGradient id="letterA" gradientUnits="userSpaceOnUse" x1="30" y1="46" x2="70" y2="84"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="macron" gradientUnits="userSpaceOnUse" x1="32" y1="0" x2="68" y2="0"><stop offset="0" stop-color="#ffb45c"/><stop offset="1" stop-color="#f15a36"/></linearGradient>
    </defs>
    <path d="M14 24h92M14 46h92M14 92h92" stroke="#c6d3e6" stroke-width="1.6"/>
    <path d="M14 82h92" stroke="#f1a3a3" stroke-width="1.8"/>
    <circle cx="47" cy="66" r="14" stroke="url(#letterA)" stroke-width="8"/>
    <path d="M65 50v32" stroke="url(#letterA)" stroke-width="8" stroke-linecap="round"/>
    <path d="M34 33h32" stroke="url(#macron)" stroke-width="7" stroke-linecap="round"/>
    <g stroke="#8b6cf0" stroke-width="4.5" stroke-linecap="round" fill="none">
      <path d="M82 58a10 10 0 0 1 0 16"/>
      <path d="M90 51a20 20 0 0 1 0 30" opacity="0.7"/>
      <path d="M98 44a30 30 0 0 1 0 44" opacity="0.45"/>
    </g>`
}

/** 自然拼读闯关：30 格像素邮差，帽徽是一封信，手里举着 ABC。 */
function phonics() {
  return `
    <g transform="scale(4)" fill="#572f24">
      <path d="M9 2h12v1h3v1h1v2h1v5h-1v2h1v4h-2v2H6v-2H4v-4h1v-2H4V6h1V4h1V3h3z"/>
      <path fill="#a15332" d="M6 10h18v6H6z"/>
      <path fill="#ffce92" d="M8 11h14v3h3v2h-3v3H8v-3H5v-2h3z"/>
      <path fill="#ffe1af" d="M9 11h12v2h1v4h-2v1H10v-1H8v-4h1z"/>
      <path d="M10 12h2v3h-2zM18 12h2v3h-2zM13 15h1v1h2v-1h1v1h-1v1h-2v-1h-1z"/>
      <path fill="#f58c65" d="M8 15h2v1H8zM20 15h2v1h-2z"/>
      <path fill="#54ad48" d="M9 3h12v1h3v2h1v3H5V6h1V4h3z"/>
      <path fill="#99dc55" d="M9 3h11v1H9v1H7v2H6V5h1V4h2z"/>
      <path fill="#216543" d="M5 8h20v2h-3v1H8v-1H5z"/>
      <path fill="#ffcb42" d="M12 5h6v4h-6z"/>
      <path d="M12 5l3 2 3-2" stroke="#9c5026" stroke-width=".7" fill="none"/>
      <path d="M3 18h24v10H3z"/>
      <path fill="#ffb936" d="M4 19h22v8H4z"/>
      <path fill="#ffe278" d="M4 19h22v1h-3v1h-2v1H9v-1H7v-1H4z"/>
      <text x="15" y="26" text-anchor="middle" font-family="${OPEN_SANS}" font-size="7.5" font-weight="700">ABC</text>
      <path d="M2 21h1v-1h3v1h1v4H6v1H3v-1H2zM23 21h1v-1h3v1h1v4h-1v1h-3v-1h-1z"/>
      <path fill="#ffdaa5" d="M3 21h3v4H3zM24 21h3v4h-3z"/>
    </g>`
}

/** 3D 细胞结构：柔和的剖面细胞，里面是细胞核、线粒体和绿色叶绿体。 */
function cell() {
  return `
    <defs>
      <radialGradient id="cellBody" cx="0.38" cy="0.32" r="0.72">
        <stop offset="0" stop-color="#f5efff"/>
        <stop offset="0.65" stop-color="#d7c4f5"/>
        <stop offset="1" stop-color="#a585dc"/>
      </radialGradient>
      <radialGradient id="cellNuc" cx="0.38" cy="0.35" r="0.7">
        <stop offset="0" stop-color="#b983ff"/>
        <stop offset="1" stop-color="#6d3eb5"/>
      </radialGradient>
      <linearGradient id="mito" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffad7a"/>
        <stop offset="1" stop-color="#e35d42"/>
      </linearGradient>
      <linearGradient id="chloro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7ce09b"/>
        <stop offset="1" stop-color="#2fa366"/>
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="46" fill="url(#cellBody)" stroke="#8b65cb" stroke-width="3.2"/>
    <circle cx="56" cy="54" r="17" fill="url(#cellNuc)"/>
    <circle cx="52" cy="50" r="6" fill="#472185"/>
    <g transform="translate(83 72) rotate(-32)">
      <rect x="-12" y="-6.5" width="24" height="13" rx="6.5" fill="url(#mito)"/>
      <path d="M-8 0c2-3 4 3 6 0s4 3 6 0s4 3 4 0" stroke="#ffe5d6" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <g transform="translate(36 80) rotate(22)">
      <rect x="-11" y="-6" width="22" height="12" rx="6" fill="url(#chloro)"/>
      <path d="M-5 -2v4M0 -3v6M5 -2v4" stroke="#dcfce7" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M72 34c7 3 11 9 11 16" stroke="#c87e96" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M68 29c9 3 15 11 16 20" stroke="#df99b0" stroke-width="3" stroke-linecap="round"/>
    <circle cx="33" cy="40" r="3.2" fill="#f3b755"/>
    <circle cx="88" cy="46" r="2.6" fill="#5aa6e6"/>`
}

function soon() {
  return `
    <defs>
      <linearGradient id="mark" gradientUnits="userSpaceOnUse" x1="36" y1="22" x2="84" y2="98">
        <stop offset="0" stop-color="#c3c9d6"/>
        <stop offset="1" stop-color="#8f97a8"/>
      </linearGradient>
    </defs>
    <path d="M42 44c0-11 8.5-18 18-18s18 6.8 18 16.5c0 7.5-4.6 11.6-10 15.2-4.8 3.2-8 5.6-8 11.3v3" stroke="url(#mark)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="60" cy="91" r="6.5" fill="url(#mark)"/>`
}

const icons = { copybook, maths, clock, pizza, solar, cube, units, body, logic, pinyin, cell, phonics, soon }
// 传工具 key 时只更新对应的图标，例如 node scripts/render-tool-icons.mjs phonics。
const key = process.argv[2]
const selected = Object.entries(icons).filter(([name]) => !key || name === key)
if (!selected.length) throw new Error(`Unknown tool icon: ${key}`)

await mkdir(outDir, { recursive: true })
const font = await openFontOptions()
for (const [name, draw] of selected) {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">${draw()}</svg>`
  const png = new Resvg(markup, { fitTo: { mode: 'width', value: SIZE }, font }).render().asPng()
  await writeFile(path.join(outDir, `${name}.png`), png)
}
console.log(`rendered ${selected.length} tool icons`)
