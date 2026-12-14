/**
 * 生成「3D 细胞结构」的模型文件 cloud-storage/cell/{id}-v1.bin，上传云存储后小程序按需下载。
 *
 * 数据来源：
 * - 动物细胞、植物细胞、蓝细菌、神经元：来自开源项目 Irissunsun/cell-atelier（MIT License），
 *   固定到 main 分支具体提交，经节点矩阵变换、按细胞器分组、顶点焊接、meshoptimizer 减面、
 *   归一化到半径 1.0 并量化为 UCM1 二进制格式。
 * - T4 噬菌体、冠状病毒、DNA 双螺旋、RNA 单链：本脚本用几何算法程序化生成高精度三角网格，
 *   按相同 UCM1 格式打包输出，零第三方版权风险。
 *
 * 文件格式（UCM1）：'UCM1' + u32 文件头长度 + JSON 文件头 + 对齐后的二进制顶点/法线/索引数据。
 * 位置 int16（按 offset、scale 还原）、法线 int8、索引 uint16。
 *
 * 用法：node scripts/build-cell-models.mjs
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MeshoptSimplifier } from 'meshoptimizer'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const CACHE = path.join(root, '.cache/cell')
const OUT_DIR = path.join(root, 'cloud-storage/cell')

const CELL_ATELIER_BASE = 'https://raw.githubusercontent.com/Irissunsun/cell-atelier/main/public'

await MeshoptSimplifier.ready

// ---- 下载和缓存 ----

async function cached(name, url) {
  const file = path.join(CACHE, name)
  if (existsSync(file)) return readFile(file)
  await mkdir(path.dirname(file), { recursive: true })
  const res = await fetch(url)
  if (!res.ok) throw new Error(`下载失败 ${url}: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(file, buf)
  console.log(`downloaded ${name} (${(buf.length / 1e6).toFixed(2)} MB)`)
  return buf
}

// ---- 4x4 矩阵工具 ----

function mat4Identity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
}

function mat4Mul(a, b) {
  const out = new Array(16).fill(0)
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3]
    }
  }
  return out
}

function mat4FromTRS(t = [0, 0, 0], q = [0, 0, 0, 1], s = [1, 1, 1]) {
  const [x, y, z, w] = q
  const x2 = x + x, y2 = y + y, z2 = z + z
  const xx = x * x2, xy = x * y2, xz = x * z2
  const yy = y * y2, yz = y * z2, zz = z * z2
  const wx = w * x2, wy = w * y2, wz = w * z2
  const [sx, sy, sz] = s
  return [
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    t[0], t[1], t[2], 1,
  ]
}

function transformPos(pos, m) {
  const out = new Float32Array(pos.length)
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2]
    out[i] = m[0] * x + m[4] * y + m[8] * z + m[12]
    out[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]
    out[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
  }
  return out
}

function srgbHex(rgba) {
  if (!rgba) return '#9986ba'
  const ch = (v) => {
    const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055
    return Math.max(0, Math.min(255, Math.round(s * 255))).toString(16).padStart(2, '0')
  }
  return `#${ch(rgba[0])}${ch(rgba[1])}${ch(rgba[2])}`
}

// ---- GLB 读取（带节点层级矩阵与 extras.organelle） ----

function readGlbScene(buf) {
  const jsonLength = buf.readUInt32LE(12)
  const json = JSON.parse(buf.subarray(20, 20 + jsonLength).toString('utf8'))
  const binStart = 20 + jsonLength + 8
  const bin = buf.subarray(binStart)

  const accessor = (index) => {
    const a = json.accessors[index]
    const view = json.bufferViews[a.bufferView]
    const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]
    const Type = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType]
    const byteStride = view.byteStride || 0
    const start = bin.byteOffset + (view.byteOffset || 0) + (a.byteOffset || 0)
    if (byteStride && byteStride !== size * Type.BYTES_PER_ELEMENT) {
      const out = new Type(a.count * size)
      for (let i = 0; i < a.count; i += 1) {
        const off = start + i * byteStride
        const elem = new Type(bin.buffer, off, size)
        out.set(elem, i * size)
      }
      return out
    }
    return new Type(bin.buffer.slice(start, start + a.count * size * Type.BYTES_PER_ELEMENT))
  }

  const out = []
  const walk = (nodeIndex, parentMat, parentOrganelle) => {
    const node = json.nodes[nodeIndex]
    const local = node.matrix ? node.matrix : mat4FromTRS(node.translation, node.rotation, node.scale)
    const world = mat4Mul(parentMat, local)
    const org = node.extras?.organelle || parentOrganelle || node.name || ''
    if (node.mesh !== undefined) {
      const mesh = json.meshes[node.mesh]
      const meshOrg = mesh.extras?.organelle || org
      for (const prim of mesh.primitives) {
        const rawPos = accessor(prim.attributes.POSITION)
        const pos = transformPos(rawPos, world)
        const idx = prim.indices !== undefined
          ? Uint32Array.from(accessor(prim.indices))
          : Uint32Array.from({ length: pos.length / 3 }, (_, i) => i)
        const mat = prim.material !== undefined ? json.materials?.[prim.material] : null
        const color = srgbHex(mat?.pbrMetallicRoughness?.baseColorFactor)
        out.push({ organelle: meshOrg, name: node.name || '', pos, idx, color })
      }
    }
    for (const child of node.children ?? []) walk(child, world, org)
  }

  const scene = json.scenes?.[json.scene ?? 0]
  for (const rootIdx of scene?.nodes ?? []) walk(rootIdx, mat4Identity(), '')
  return out
}

// ---- 网格工具 ----

function merge(list) {
  let vertices = 0
  let indices = 0
  for (const m of list) {
    vertices += m.pos.length / 3
    indices += m.idx.length
  }
  const pos = new Float32Array(vertices * 3)
  const idx = new Uint32Array(indices)
  let v = 0
  let i = 0
  for (const m of list) {
    pos.set(m.pos, v * 3)
    for (let k = 0; k < m.idx.length; k += 1) idx[i + k] = m.idx[k] + v
    v += m.pos.length / 3
    i += m.idx.length
  }
  return { pos, idx }
}

function compact({ pos, idx }) {
  const remap = new Int32Array(pos.length / 3).fill(-1)
  const out = []
  const index = new Uint32Array(idx.length)
  for (let i = 0; i < idx.length; i += 1) {
    const v = idx[i]
    if (remap[v] < 0) {
      remap[v] = out.length / 3
      out.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])
    }
    index[i] = remap[v]
  }
  return { pos: new Float32Array(out), idx: index }
}

function weld({ pos, idx }, eps = 1e-4) {
  const map = new Map()
  const remap = new Uint32Array(pos.length / 3)
  const out = []
  for (let i = 0; i < pos.length / 3; i += 1) {
    const key = `${Math.round(pos[i * 3] / eps)},${Math.round(pos[i * 3 + 1] / eps)},${Math.round(pos[i * 3 + 2] / eps)}`
    let at = map.get(key)
    if (at === undefined) {
      at = out.length / 3
      map.set(key, at)
      out.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
    }
    remap[i] = at
  }
  const keep = []
  for (let i = 0; i < idx.length; i += 3) {
    const a = remap[idx[i]], b = remap[idx[i + 1]], c = remap[idx[i + 2]]
    if (a === b || b === c || a === c) continue
    keep.push(a, b, c)
  }
  return compact({ pos: new Float32Array(out), idx: Uint32Array.from(keep) })
}

function simplify(mesh, triangles, error = 0.03) {
  if (mesh.idx.length / 3 <= triangles) return mesh
  let [idx] = MeshoptSimplifier.simplify(mesh.idx, mesh.pos, 3, triangles * 3, error, [])
  if (idx.length / 3 > triangles * 1.4) {
    ;[idx] = MeshoptSimplifier.simplifySloppy(mesh.idx, mesh.pos, 3, null, triangles * 3, error * 2)
  }
  return compact({ pos: mesh.pos, idx })
}

function computeNormals({ pos, idx }) {
  const n = new Float32Array(pos.length)
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    for (const v of [a, b, c]) {
      n[v] += nx
      n[v + 1] += ny
      n[v + 2] += nz
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1
    n[i] /= l
    n[i + 1] /= l
    n[i + 2] /= l
  }
  return n
}

function bounds(pos) {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < pos.length; i += 3) {
    for (let k = 0; k < 3; k += 1) {
      if (pos[i + k] < min[k]) min[k] = pos[i + k]
      if (pos[i + k] > max[k]) max[k] = pos[i + k]
    }
  }
  return {
    min,
    max,
    center: min.map((v, k) => (v + max[k]) / 2),
    size: min.map((v, k) => max[k] - v),
  }
}

// ---- 程序化几何基元（用于病毒、DNA、RNA） ----

function sphere(cx, cy, cz, r, segU = 14, segV = 10, sx = 1, sy = 1, sz = 1) {
  const pos = []
  const idx = []
  for (let v = 0; v <= segV; v += 1) {
    const phi = (v / segV) * Math.PI
    const sp = Math.sin(phi), cp = Math.cos(phi)
    for (let u = 0; u <= segU; u += 1) {
      const theta = (u / segU) * Math.PI * 2
      pos.push(cx + r * sx * sp * Math.cos(theta), cy + r * sy * cp, cz + r * sz * sp * Math.sin(theta))
    }
  }
  const stride = segU + 1
  for (let v = 0; v < segV; v += 1) {
    for (let u = 0; u < segU; u += 1) {
      const a = v * stride + u
      const b = a + 1
      const c = a + stride
      const d = c + 1
      if (v > 0) idx.push(a, c, b)
      if (v < segV - 1) idx.push(b, c, d)
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) }
}

function cylinderBetween(p0, p1, r0, r1 = r0, radial = 10, cap = true) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2]
  const len = Math.hypot(dx, dy, dz) || 1
  const tx = dx / len, ty = dy / len, tz = dz / len
  let ux = Math.abs(ty) < 0.9 ? 0 : 1
  let uy = Math.abs(ty) < 0.9 ? 1 : 0
  let uz = 0
  const dot = ux * tx + uy * ty + uz * tz
  ux -= dot * tx; uy -= dot * ty; uz -= dot * tz
  const ul = Math.hypot(ux, uy, uz) || 1
  ux /= ul; uy /= ul; uz /= ul
  const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux

  const pos = []
  const idx = []
  for (let ring = 0; ring < 2; ring += 1) {
    const p = ring === 0 ? p0 : p1
    const r = ring === 0 ? r0 : r1
    for (let k = 0; k < radial; k += 1) {
      const a = (k / radial) * Math.PI * 2
      const ca = Math.cos(a) * r, sa = Math.sin(a) * r
      pos.push(p[0] + ux * ca + vx * sa, p[1] + uy * ca + vy * sa, p[2] + uz * ca + vz * sa)
    }
  }
  for (let k = 0; k < radial; k += 1) {
    const n = (k + 1) % radial
    idx.push(k, radial + k, n, n, radial + k, radial + n)
  }
  if (cap) {
    const c0 = pos.length / 3
    pos.push(p0[0], p0[1], p0[2])
    const c1 = pos.length / 3
    pos.push(p1[0], p1[1], p1[2])
    for (let k = 0; k < radial; k += 1) {
      const n = (k + 1) % radial
      idx.push(c0, k, n)
      idx.push(c1, radial + n, radial + k)
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) }
}

function tubeAlong(points, radius, radial = 10) {
  const pos = []
  const idx = []
  let prevN = null
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i]
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(points.length - 1, i + 1)]
    let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2]
    const tl = Math.hypot(tx, ty, tz) || 1
    tx /= tl; ty /= tl; tz /= tl
    let nx, ny, nz
    if (!prevN) {
      nx = Math.abs(ty) < 0.9 ? 0 : 1
      ny = Math.abs(ty) < 0.9 ? 1 : 0
      nz = 0
    } else {
      ;[nx, ny, nz] = prevN
    }
    const dot = nx * tx + ny * ty + nz * tz
    nx -= dot * tx; ny -= dot * ty; nz -= dot * tz
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl; ny /= nl; nz /= nl
    prevN = [nx, ny, nz]
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx
    const r = typeof radius === 'function' ? radius(i / Math.max(1, points.length - 1)) : radius
    for (let k = 0; k < radial; k += 1) {
      const a = (k / radial) * Math.PI * 2
      const ca = Math.cos(a) * r, sa = Math.sin(a) * r
      pos.push(p[0] + nx * ca + bx * sa, p[1] + ny * ca + by * sa, p[2] + nz * ca + bz * sa)
    }
  }
  for (let i = 0; i < points.length - 1; i += 1) {
    for (let k = 0; k < radial; k += 1) {
      const a = i * radial + k
      const b = i * radial + ((k + 1) % radial)
      const c = b + radial
      const d = a + radial
      idx.push(a, d, b, b, d, c)
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) }
}

function torusRing(cx, cy, cz, majorR, minorR, segU = 22, segV = 8) {
  const pos = []
  const idx = []
  for (let u = 0; u < segU; u += 1) {
    const theta = (u / segU) * Math.PI * 2
    const ct = Math.cos(theta), st = Math.sin(theta)
    for (let v = 0; v < segV; v += 1) {
      const phi = (v / segV) * Math.PI * 2
      const r = majorR + minorR * Math.cos(phi)
      pos.push(cx + r * ct, cy + minorR * Math.sin(phi), cz + r * st)
    }
  }
  for (let u = 0; u < segU; u += 1) {
    const un = (u + 1) % segU
    for (let v = 0; v < segV; v += 1) {
      const vn = (v + 1) % segV
      const a = u * segV + v, b = un * segV + v, c = un * segV + vn, d = u * segV + vn
      idx.push(a, b, c, a, c, d)
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) }
}

/** 切掉前右上方八分之一的空心球壳（病毒脂质包膜剖面） */
function cutawayShell(rOuter, rInner, segU = 36, segV = 22) {
  const pos = []
  const idx = []
  const isCut = (u, v) => {
    const theta = (u / segU) * Math.PI * 2
    const phi = (v / segV) * Math.PI
    return theta > 0.15 && theta < Math.PI * 0.62 && phi > 0.18 && phi < Math.PI * 0.68
  }
  const addLayer = (r, flip) => {
    const base = pos.length / 3
    for (let v = 0; v <= segV; v += 1) {
      const phi = (v / segV) * Math.PI
      for (let u = 0; u <= segU; u += 1) {
        const theta = (u / segU) * Math.PI * 2
        pos.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
      }
    }
    const stride = segU + 1
    for (let v = 0; v < segV; v += 1) {
      for (let u = 0; u < segU; u += 1) {
        if (isCut(u + 0.5, v + 0.5)) continue
        const a = base + v * stride + u
        const b = a + 1
        const c = a + stride
        const d = c + 1
        if (flip) idx.push(a, b, c, b, d, c)
        else idx.push(a, c, b, b, c, d)
      }
    }
  }
  addLayer(rOuter, false)
  addLayer(rInner, true)
  return compact({ pos: new Float32Array(pos), idx: new Uint32Array(idx) })
}

/** 拉长二十面体（T4 噬菌体衣壳头部，留正面剖切窗看内部 DNA） */
function prolateCapsid(r = 0.34, h = 0.44, cy = 0.58) {
  const t = (1 + Math.sqrt(5)) / 2
  const raw = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z)
    return [(x / l) * r, (y / l) * h + cy, (z / l) * r]
  })
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]
  // 去掉正面 3 个面作为观察窗，同时画内外两层使外壳有厚度
  const openFaces = new Set([5, 6, 15])
  const pos = []
  const idx = []
  const emitShell = (scale, flip) => {
    const base = pos.length / 3
    for (const [x, y, z] of raw) pos.push(x * scale, (y - cy) * scale + cy, z * scale)
    faces.forEach(([a, b, c], fi) => {
      if (openFaces.has(fi)) return
      if (flip) idx.push(base + a, base + c, base + b)
      else idx.push(base + a, base + b, base + c)
    })
  }
  emitShell(1, false)
  emitShell(0.9, true)
  return compact({ pos: new Float32Array(pos), idx: new Uint32Array(idx) })
}

// ---- 打包成 UCM1 二进制 ----

async function writeUcm(filename, partMeshes, credits) {
  // partMeshes: Array<{ id, meshes: Array<{ pos, idx, color, shell? }> }>
  const allPos = []
  for (const p of partMeshes) {
    for (const m of p.meshes) allPos.push({ pos: m.pos, idx: new Uint32Array(0) })
  }
  const overall = bounds(merge(allPos).pos)
  const maxSpan = Math.max(...overall.size) || 1
  const normScale = 1.9 / maxSpan
  const [ocx, ocy, ocz] = overall.center

  // 归一化到 [-0.95, 0.95] 居中
  const normalized = partMeshes.map((p) => ({
    id: p.id,
    meshes: p.meshes.map((m) => {
      const pos = new Float32Array(m.pos.length)
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] = (m.pos[i] - ocx) * normScale
        pos[i + 1] = (m.pos[i + 1] - ocy) * normScale
        pos[i + 2] = (m.pos[i + 2] - ocz) * normScale
      }
      return { ...m, pos }
    }),
  }))

  const normAll = bounds(merge(normalized.flatMap((p) => p.meshes.map((m) => ({ pos: m.pos, idx: new Uint32Array(0) })))).pos)
  const offset = normAll.min
  const scale = normAll.size.map((v) => v || 1)

  const blobs = []
  let byteLength = 0
  const align = () => {
    const pad = (4 - (byteLength % 4)) % 4
    if (pad) {
      blobs.push(Buffer.alloc(pad))
      byteLength += pad
    }
  }
  const put = (buf) => {
    align()
    const at = byteLength
    blobs.push(buf)
    byteLength += buf.length
    return at
  }

  const round = (v) => Math.round(v * 1e4) / 1e4
  const r3 = (p) => p.map(round)

  let totalTris = 0
  const header = { version: 1, offset: r3(offset), scale: r3(scale), parts: [], credits }

  for (const part of normalized) {
    const partBounds = bounds(merge(part.meshes.map((m) => ({ pos: m.pos, idx: new Uint32Array(0) }))).pos)
    const center = partBounds.center
    const outMeshes = []
    for (const mesh of part.meshes) {
      const count = mesh.pos.length / 3
      if (count === 0 || mesh.idx.length === 0) continue
      if (count > 65535) throw new Error(`${filename}/${part.id} 顶点超过 uint16 上限: ${count}`)
      const nrm = computeNormals(mesh)
      const q = new Int16Array(count * 3)
      for (let i = 0; i < count * 3; i += 1) {
        q[i] = Math.round(((mesh.pos[i] - offset[i % 3]) / scale[i % 3]) * 65535 - 32768)
      }
      const nn = new Int8Array(count * 3)
      for (let i = 0; i < count * 3; i += 1) nn[i] = Math.round(nrm[i] * 127)
      const ii = Uint16Array.from(mesh.idx)
      totalTris += ii.length / 3
      outMeshes.push({
        v: count,
        i: ii.length,
        pos: put(Buffer.from(q.buffer)),
        nrm: put(Buffer.from(nn.buffer)),
        idx: put(Buffer.from(ii.buffer)),
        color: mesh.color,
        ...(mesh.shell ? { shell: 1 } : {}),
      })
    }
    if (outMeshes.length) {
      header.parts.push({ id: part.id, center: r3(center), meshes: outMeshes })
    }
  }

  const json = Buffer.from(JSON.stringify(header), 'ascii')
  const jsonPadded = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)])
  const head = Buffer.alloc(8)
  head.write('UCM1', 0, 'ascii')
  head.writeUInt32LE(jsonPadded.length, 4)
  align()

  await mkdir(OUT_DIR, { recursive: true })
  const outPath = path.join(OUT_DIR, filename)
  const file = Buffer.concat([head, jsonPadded, ...blobs])
  await writeFile(outPath, file)
  console.log(`wrote ${path.relative(root, outPath).padEnd(36)} ${String(Math.round(file.length / 1024)).padStart(4)} KB  ${String(totalTris).padStart(6)} tris  (${header.parts.length} parts)`)
}

// ---- 1. 从 Cell Atelier (MIT) 转换四类细胞 ----

async function buildFromCellAtelier(spec) {
  const buf = await cached(spec.glb, `${CELL_ATELIER_BASE}/${spec.glb}`)
  const rawMeshes = readGlbScene(buf)
  const grouped = new Map()

  for (const m of rawMeshes) {
    let key = m.organelle
    if (key === 'nucleolus') key = 'nucleus'
    if (spec.remap?.[key]) key = spec.remap[key]
    if (!spec.keep.includes(key)) continue
    if (!grouped.has(key)) grouped.set(key, new Map())
    const byColor = grouped.get(key)
    const color = m.color
    if (!byColor.has(color)) byColor.set(color, [])
    byColor.get(color).push({ pos: m.pos, idx: m.idx })
  }

  const partMeshes = []
  for (const key of spec.keep) {
    const byColor = grouped.get(key)
    if (!byColor) continue
    const budget = spec.budgets[key] ?? 2400
    const colorEntries = [...byColor.entries()]
    const totalInputTris = colorEntries.reduce((s, [, list]) => s + list.reduce((a, m) => a + m.idx.length / 3, 0), 0)
    const meshes = []
    for (const [color, list] of colorEntries) {
      const merged = weld(merge(list), 2e-4)
      const share = Math.max(250, Math.round(budget * (merged.idx.length / 3 / Math.max(1, totalInputTris))))
      const simplified = simplify(merged, share, 0.03)
      if (simplified.pos.length / 3 > 65000) {
        const tighter = simplify(simplified, Math.floor(share * 0.6), 0.06)
        meshes.push({ ...tighter, color, shell: spec.shells.includes(key) })
      } else {
        meshes.push({ ...simplified, color, shell: spec.shells.includes(key) })
      }
    }
    partMeshes.push({ id: key, meshes })
  }

  await writeUcm(
    `${spec.id}-v1.bin`,
    partMeshes,
    '3D cell model adapted from Cell Atelier (github.com/Irissunsun/cell-atelier), MIT License. Simplified and quantized by Uday.',
  )
}

const CELL_SPECS = [
  {
    id: 'animal',
    glb: 'animal-cell.glb',
    keep: ['membrane', 'nucleus', 'mitochondria', 'er', 'golgi', 'fibers', 'centrioles', 'vesicles', 'ribosomes'],
    shells: ['membrane'],
    budgets: { membrane: 2400, nucleus: 2400, mitochondria: 3200, er: 3600, golgi: 2200, fibers: 1600, centrioles: 1400, vesicles: 1200, ribosomes: 1400 },
  },
  {
    id: 'plant',
    glb: 'plant-cell.glb',
    keep: ['wall', 'membrane', 'nucleus', 'chloroplast', 'vacuole', 'mitochondria', 'er', 'golgi', 'ribosomes'],
    shells: ['wall', 'membrane'],
    budgets: { wall: 2200, membrane: 1800, nucleus: 2000, chloroplast: 3400, vacuole: 2000, mitochondria: 2200, er: 2800, golgi: 1800, ribosomes: 1200 },
  },
  {
    id: 'bacteria',
    glb: 'cyanobacterium.glb',
    keep: ['wall', 'membrane', 'cytoplasm', 'nucleoid', 'thylakoids', 'ribosomes'],
    shells: ['wall', 'membrane'],
    budgets: { wall: 2400, membrane: 2000, cytoplasm: 1400, nucleoid: 2800, thylakoids: 3600, ribosomes: 1800 },
  },
  {
    id: 'neuron',
    glb: 'neuron.glb',
    keep: ['membrane', 'soma', 'nucleus', 'dendrites', 'axon', 'myelin', 'terminals'],
    shells: ['membrane'],
    budgets: { membrane: 1800, soma: 2000, nucleus: 1600, dendrites: 2800, axon: 1600, myelin: 2400, terminals: 2000 },
  },
]

for (const spec of CELL_SPECS) await buildFromCellAtelier(spec)

// ---- 2. T4 噬菌体 ----

{
  const capsid = prolateCapsid(0.36, 0.44, 0.56)

  // 头部内部紧密盘绕的双链 DNA
  const dnaPts = []
  for (let i = 0; i <= 110; i += 1) {
    const t = i / 110
    const y = 0.28 + t * 0.56
    const env = Math.sin(t * Math.PI) * 0.21
    const a = t * Math.PI * 12
    dnaPts.push([Math.cos(a) * env, y, Math.sin(a) * env])
  }
  const dna = tubeAlong(dnaPts, 0.022, 8)

  // 颈环
  const collar = merge([
    torusRing(0, 0.13, 0, 0.11, 0.032, 20, 8),
    cylinderBetween([0, 0.15, 0], [0, 0.08, 0], 0.095, 0.085, 16),
  ])

  // 可收缩尾鞘（螺旋叠环）
  const sheathRings = []
  for (let i = 0; i < 11; i += 1) {
    const y = 0.04 - i * 0.056
    sheathRings.push(torusRing(0, y, 0, 0.095, 0.028, 18, 8))
  }
  const sheath = merge(sheathRings)

  // 中心尾管
  const tailTube = cylinderBetween([0, 0.1, 0], [0, -0.62, 0], 0.048, 0.048, 14)

  // 六边形基板 + 6 根尾刺
  const baseParts = [cylinderBetween([0, -0.56, 0], [0, -0.65, 0], 0.16, 0.19, 6)]
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2
    baseParts.push(cylinderBetween([Math.cos(a) * 0.15, -0.64, Math.sin(a) * 0.15], [Math.cos(a) * 0.17, -0.75, Math.sin(a) * 0.17], 0.022, 0.005, 8))
  }
  const baseplate = merge(baseParts)

  // 6 条折角尾纤维
  const fiberParts = []
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6
    const p0 = [Math.cos(a) * 0.17, -0.61, Math.sin(a) * 0.17]
    const knee = [Math.cos(a) * 0.56, -0.34, Math.sin(a) * 0.56]
    const foot = [Math.cos(a) * 0.72, -0.96, Math.sin(a) * 0.72]
    fiberParts.push(
      cylinderBetween(p0, knee, 0.02, 0.017, 8),
      sphere(knee[0], knee[1], knee[2], 0.026, 8, 6),
      cylinderBetween(knee, foot, 0.017, 0.012, 8),
      sphere(foot[0], foot[1], foot[2], 0.02, 8, 6),
    )
  }
  const fibers = merge(fiberParts)

  await writeUcm(
    'phage-v1.bin',
    [
      { id: 'capsid', meshes: [{ ...capsid, color: '#5b8def', shell: true }] },
      { id: 'dna', meshes: [{ ...dna, color: '#ff8a4c' }] },
      { id: 'collar', meshes: [{ ...collar, color: '#78c6a3' }] },
      { id: 'sheath', meshes: [{ ...sheath, color: '#63b3ed' }] },
      { id: 'tailTube', meshes: [{ ...tailTube, color: '#a78bfa' }] },
      { id: 'baseplate', meshes: [{ ...baseplate, color: '#4db6ac' }] },
      { id: 'fibers', meshes: [{ ...fibers, color: '#52b788' }] },
    ],
    'Procedural 3D Bacteriophage T4 model generated by Uday.',
  )
}

// ---- 3. 冠状病毒 ----

{
  const envelope = cutawayShell(0.68, 0.61, 36, 22)

  // Fibonacci 球面均匀分布刺突蛋白 (S蛋白) 和膜蛋白 (M蛋白)
  const spikeList = []
  const memList = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  const isInCut = (x, y, z) => {
    const theta = (Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2)
    const phi = Math.acos(Math.max(-1, Math.min(1, y)))
    return theta > 0.1 && theta < Math.PI * 0.66 && phi > 0.12 && phi < Math.PI * 0.72
  }

  for (let i = 0; i < 42; i += 1) {
    const y = 1 - (i / 41) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const nx = Math.cos(theta) * r, ny = y, nz = Math.sin(theta) * r
    if (isInCut(nx, ny, nz)) continue
    const base = [nx * 0.67, ny * 0.67, nz * 0.67]
    const mid = [nx * 0.85, ny * 0.85, nz * 0.85]
    const tip = [nx * 0.93, ny * 0.93, nz * 0.93]
    // 三聚体冠状头
    spikeList.push(cylinderBetween(base, mid, 0.025, 0.042, 8))
    spikeList.push(sphere(tip[0], tip[1], tip[2], 0.078, 10, 8))
  }

  for (let i = 0; i < 64; i += 1) {
    const y = 1 - ((i + 0.5) / 64) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * (i + 17)
    const nx = Math.cos(theta) * r, ny = y, nz = Math.sin(theta) * r
    if (isInCut(nx, ny, nz)) continue
    memList.push(sphere(nx * 0.68, ny * 0.68, nz * 0.68, 0.032, 8, 6))
  }

  // 内部单链 RNA 与螺旋核衣壳蛋白 (N蛋白)
  const rnaPts = []
  const nProteins = []
  for (let i = 0; i <= 140; i += 1) {
    const t = i / 140
    const y = -0.42 + t * 0.84
    const rad = Math.sin(t * Math.PI) * 0.42
    const a = t * Math.PI * 10
    const p = [Math.cos(a) * rad, y, Math.sin(a) * rad]
    rnaPts.push(p)
    if (i % 4 === 0 && i > 2 && i < 138) {
      nProteins.push(sphere(p[0], p[1], p[2], 0.048, 8, 6))
    }
  }
  const rna = tubeAlong(rnaPts, 0.024, 8)

  await writeUcm(
    'coronavirus-v1.bin',
    [
      { id: 'envelope', meshes: [{ ...envelope, color: '#7ea8be', shell: true }] },
      { id: 'spike', meshes: [{ ...merge(spikeList), color: '#ef6351' }] },
      { id: 'membrane', meshes: [{ ...merge(memList), color: '#f3b755' }] },
      { id: 'nucleocapsid', meshes: [{ ...merge(nProteins), color: '#9c78c8' }] },
      { id: 'rna', meshes: [{ ...rna, color: '#4cc9b0' }] },
    ],
    'Procedural 3D Coronavirus model generated by Uday.',
  )
}

// ---- 4. DNA 双螺旋 ----

{
  const pairs = [
    ['A', 'T'], ['G', 'C'], ['C', 'G'], ['T', 'A'],
    ['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G'],
    ['G', 'C'], ['A', 'T'], ['C', 'G'], ['T', 'A'],
    ['A', 'T'], ['G', 'C'],
  ]
  const radius = 0.42
  const height = 1.85
  const turns = 1.45
  const strand1Pts = []
  const strand2Pts = []
  const phosphateParts = []
  const sugarParts = []
  const bases = { A: [], T: [], G: [], C: [] }
  const hbondParts = []

  const samples = 84
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples
    const y = -height / 2 + t * height
    const a = t * Math.PI * 2 * turns
    strand1Pts.push([Math.cos(a) * radius, y, Math.sin(a) * radius])
    // 真实 DNA 具有大沟与小沟，两条链相位差约 140°（~2.44 rad）
    const a2 = a + 2.44
    strand2Pts.push([Math.cos(a2) * radius, y, Math.sin(a2) * radius])
  }
  phosphateParts.push(tubeAlong(strand1Pts, 0.036, 10), tubeAlong(strand2Pts, 0.036, 10))

  for (let i = 0; i < pairs.length; i += 1) {
    const t = (i + 0.5) / pairs.length
    const y = -height / 2 + t * height
    const a1 = t * Math.PI * 2 * turns
    const a2 = a1 + 2.44
    const p1 = [Math.cos(a1) * radius, y, Math.sin(a1) * radius]
    const p2 = [Math.cos(a2) * radius, y, Math.sin(a2) * radius]
    const s1 = [Math.cos(a1) * (radius - 0.08), y, Math.sin(a1) * (radius - 0.08)]
    const s2 = [Math.cos(a2) * (radius - 0.08), y, Math.sin(a2) * (radius - 0.08)]

    phosphateParts.push(sphere(p1[0], p1[1], p1[2], 0.056, 10, 8), sphere(p2[0], p2[1], p2[2], 0.056, 10, 8))
    sugarParts.push(sphere(s1[0], s1[1], s1[2], 0.05, 8, 6, 1.15, 0.85, 1.15), sphere(s2[0], s2[1], s2[2], 0.05, 8, 6, 1.15, 0.85, 1.15))

    const [b1, b2] = pairs[i]
    const lerp = (u) => [s1[0] + (s2[0] - s1[0]) * u, y, s1[2] + (s2[2] - s1[2]) * u]
    // 嘌呤 (A, G) 双环较长，嘧啶 (T, C) 单环较短
    const split = b1 === 'A' || b1 === 'G' ? 0.54 : 0.46
    bases[b1].push(cylinderBetween(s1, lerp(split - 0.06), 0.036, 0.036, 10))
    bases[b2].push(cylinderBetween(s2, lerp(split + 0.06), 0.036, 0.036, 10))

    // A-T 2 个氢键，G-C 3 个氢键
    const bondCount = (b1 === 'A' || b1 === 'T') ? 2 : 3
    for (let k = 0; k < bondCount; k += 1) {
      const dy = (k - (bondCount - 1) / 2) * 0.032
      const q1 = lerp(split - 0.055)
      const q2 = lerp(split + 0.055)
      hbondParts.push(cylinderBetween([q1[0], q1[1] + dy, q1[2]], [q2[0], q2[1] + dy, q2[2]], 0.011, 0.011, 6))
    }
  }

  await writeUcm(
    'dna-v1.bin',
    [
      { id: 'phosphate', meshes: [{ ...merge(phosphateParts), color: '#f27d42' }] },
      { id: 'deoxyribose', meshes: [{ ...merge(sugarParts), color: '#45b7aa' }] },
      { id: 'baseA', meshes: [{ ...merge(bases.A), color: '#ef5350' }] },
      { id: 'baseT', meshes: [{ ...merge(bases.T), color: '#ffa726' }] },
      { id: 'baseG', meshes: [{ ...merge(bases.G), color: '#42a5f5' }] },
      { id: 'baseC', meshes: [{ ...merge(bases.C), color: '#66bb6a' }] },
      { id: 'hbonds', meshes: [{ ...merge(hbondParts), color: '#d0d7e2' }] },
    ],
    'Procedural 3D DNA Double Helix model generated by Uday.',
  )
}

// ---- 5. RNA 单链（含发卡茎环二级结构） ----

{
  // 单链：下方单链尾 + 中部局部碱基配对形成发卡茎 + 顶部环
  const spinePts = []
  const leftStem = []
  const rightStem = []
  const loopPts = []
  const tailPts = []

  // 左下尾段
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12
    tailPts.push([-0.68 + t * 0.42, -0.85 + t * 0.28, Math.sin(t * Math.PI) * 0.14])
  }
  // 左茎向上（5 个配对位点）
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20
    const y = -0.57 + t * 0.88
    const a = t * Math.PI * 0.65
    leftStem.push([-0.26 * Math.cos(a), y, -0.26 * Math.sin(a)])
  }
  // 顶部发卡环
  for (let i = 1; i < 16; i += 1) {
    const t = i / 16
    const angle = Math.PI - t * Math.PI
    const cx = Math.cos(angle) * 0.34
    const cy = 0.31 + Math.sin(angle) * 0.42
    const cz = -0.26 * Math.sin(Math.PI * 0.65) * Math.cos(angle) + Math.sin(t * Math.PI) * 0.14
    loopPts.push([cx, cy, cz])
  }
  // 右茎向下
  for (let i = 0; i <= 20; i += 1) {
    const t = 1 - i / 20
    const y = -0.57 + t * 0.88
    const a = t * Math.PI * 0.65
    rightStem.push([0.26 * Math.cos(a), y, 0.26 * Math.sin(a)])
  }
  // 右下尾段
  const rightTail = []
  for (let i = 1; i <= 12; i += 1) {
    const t = i / 12
    rightTail.push([0.26 + t * 0.44, -0.57 - t * 0.26, -Math.sin(t * Math.PI) * 0.14])
  }

  spinePts.push(...tailPts, ...leftStem, ...loopPts, ...rightStem, ...rightTail)
  const phosphateParts = [tubeAlong(spinePts, 0.036, 10)]
  const riboseParts = []
  const bases = { A: [], U: [], G: [], C: [] }
  const hairpinParts = []

  // 茎部 5 对局部碱基互补配对（A-U, G-C）
  const stemPairs = [['A', 'U'], ['G', 'C'], ['U', 'A'], ['C', 'G'], ['A', 'U']]
  for (let i = 0; i < stemPairs.length; i += 1) {
    const idxL = Math.round(((i + 0.5) / stemPairs.length) * (leftStem.length - 1))
    const idxR = rightStem.length - 1 - idxL
    const p1 = leftStem[idxL]
    const p2 = rightStem[idxR]
    phosphateParts.push(sphere(p1[0], p1[1], p1[2], 0.056, 10, 8), sphere(p2[0], p2[1], p2[2], 0.056, 10, 8))
    const lerp = (u) => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u, p1[2] + (p2[2] - p1[2]) * u]
    const s1 = lerp(0.14), s2 = lerp(0.86)
    riboseParts.push(sphere(s1[0], s1[1], s1[2], 0.05, 8, 6), sphere(s2[0], s2[1], s2[2], 0.05, 8, 6))
    const [b1, b2] = stemPairs[i]
    bases[b1].push(cylinderBetween(s1, lerp(0.45), 0.036, 0.036, 10))
    bases[b2].push(cylinderBetween(s2, lerp(0.55), 0.036, 0.036, 10))
    const count = (b1 === 'A' || b1 === 'U') ? 2 : 3
    for (let k = 0; k < count; k += 1) {
      const dy = (k - (count - 1) / 2) * 0.032
      const q1 = lerp(0.45), q2 = lerp(0.55)
      hairpinParts.push(cylinderBetween([q1[0], q1[1] + dy, q1[2]], [q2[0], q2[1] + dy, q2[2]], 0.011, 0.011, 6))
    }
  }

  // 顶部环与两端单链上未配对的游离碱基
  const freeNodes = [
    { p: tailPts[3], dir: [0, 1, 0.3], b: 'A' },
    { p: tailPts[8], dir: [0.1, 1, 0.2], b: 'U' },
    { p: loopPts[3], dir: [0.3, -0.5, 0.6], b: 'G' },
    { p: loopPts[7], dir: [0, -0.8, 0.4], b: 'U' },
    { p: loopPts[11], dir: [-0.3, -0.5, 0.6], b: 'C' },
    { p: rightTail[4], dir: [0, 1, -0.2], b: 'G' },
    { p: rightTail[9], dir: [-0.1, 1, -0.3], b: 'U' },
  ]
  for (const node of freeNodes) {
    const dl = Math.hypot(...node.dir) || 1
    const d = node.dir.map((v) => v / dl)
    const s = [node.p[0] + d[0] * 0.08, node.p[1] + d[1] * 0.08, node.p[2] + d[2] * 0.08]
    const e = [node.p[0] + d[0] * 0.26, node.p[1] + d[1] * 0.26, node.p[2] + d[2] * 0.26]
    phosphateParts.push(sphere(node.p[0], node.p[1], node.p[2], 0.056, 10, 8))
    riboseParts.push(sphere(s[0], s[1], s[2], 0.05, 8, 6))
    bases[node.b].push(cylinderBetween(s, e, 0.036, 0.036, 10))
  }

  await writeUcm(
    'rna-v1.bin',
    [
      { id: 'phosphate', meshes: [{ ...merge(phosphateParts), color: '#ab47bc' }] },
      { id: 'ribose', meshes: [{ ...merge(riboseParts), color: '#26a69a' }] },
      { id: 'baseA', meshes: [{ ...merge(bases.A), color: '#ef5350' }] },
      { id: 'baseU', meshes: [{ ...merge(bases.U), color: '#ffca28' }] },
      { id: 'baseG', meshes: [{ ...merge(bases.G), color: '#42a5f5' }] },
      { id: 'baseC', meshes: [{ ...merge(bases.C), color: '#66bb6a' }] },
      { id: 'hairpin', meshes: [{ ...merge(hairpinParts), color: '#d0d7e2' }] },
    ],
    'Procedural 3D RNA Single-Strand & Hairpin model generated by Uday.',
  )
}
