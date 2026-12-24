/**
 * 写实 3D 细胞/病毒/核酸模型加载器：读取 scripts/build-cell-models.mjs 生成的 UCM1 二进制文件。
 * 放在云存储 cloud-storage/cell/{id}-v1.bin，首次打开某个标本时按需下载并缓存到本地用户目录，
 * 之后秒开；云存储未上传、无网络或超时时返回 null，页面自动回退到 procedural.ts 兜底模型。
 */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshPhongMaterial,
  Vector3,
} from './vendor/three.js'
import { cloudFile } from '@/config'
import { SPECIMENS, type SpecimenId, type Vec3 } from './specimens'
import { disposeTree, type CellModel, type CellPart } from './model'

type MeshInfo = { v: number; i: number; pos: number; nrm: number; idx: number; color: string; shell?: 1 }
type Header = {
  version: number
  offset: Vec3
  scale: Vec3
  parts: Array<{ id: string; center: Vec3; meshes: MeshInfo[] }>
  credits: string
}

function ascii(bytes: Uint8Array) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return out
}

function readHeader(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  if (ascii(bytes.subarray(0, 4)) !== 'UCM1') throw new Error('不是细胞模型文件')
  const length = new DataView(buffer).getUint32(4, true)
  const header = JSON.parse(ascii(bytes.subarray(8, 8 + length))) as Header
  return { header, data: 8 + length }
}

export function parseCellModel(specimen: SpecimenId, buffer: ArrayBuffer): CellModel {
  const { header, data } = readHeader(buffer)
  const [ox, oy, oz] = header.offset
  const [sx, sy, sz] = header.scale.map((v) => v / 65535)
  const parts: Record<string, CellPart> = {}

  for (const part of header.parts) {
    const [cx, cy, cz] = part.center
    const group = new Group()
    group.position.set(cx, cy, cz)
    let isShell = false

    for (const info of part.meshes) {
      const q = new Int16Array(buffer, data + info.pos, info.v * 3)
      const pos = new Float32Array(info.v * 3)
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] = ox + (q[i] + 32768) * sx - cx
        pos[i + 1] = oy + (q[i + 1] + 32768) * sy - cy
        pos[i + 2] = oz + (q[i + 2] + 32768) * sz - cz
      }
      const n = new Int8Array(buffer, data + info.nrm, info.v * 3)
      const nrm = new Float32Array(info.v * 3)
      for (let i = 0; i < nrm.length; i += 1) nrm[i] = n[i] / 127
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new BufferAttribute(pos, 3))
      geometry.setAttribute('normal', new BufferAttribute(nrm, 3))
      geometry.setIndex(new BufferAttribute(new Uint16Array(buffer.slice(data + info.idx, data + info.idx + info.i * 2)), 1))
      geometry.computeBoundingSphere()

      const material = new MeshPhongMaterial({
        color: info.color,
        shininess: info.shell ? 20 : 38,
        specular: 0x262626,
        side: DoubleSide,
      })
      const mesh = new Mesh(geometry, material)
      if (info.shell) isShell = true
      group.add(mesh)
    }

    parts[part.id] = {
      id: part.id,
      object: group,
      center: new Vector3(cx, cy, cz),
      shell: isShell,
    }
  }

  return {
    specimen,
    parts,
    realistic: true,
    dispose() {
      for (const part of Object.values(parts)) disposeTree(part.object)
    },
  }
}

// ---- 下载和本地缓存 ----

type Fail = (err: { errMsg?: string }) => void
type FileApi = {
  getFileSystemManager: () => {
    access: (options: { path: string; success?: () => void; fail?: Fail }) => void
    copyFile: (options: { srcPath: string; destPath: string; success?: () => void; fail?: Fail }) => void
    readFile: (options: { filePath: string; success?: (res: { data: ArrayBuffer }) => void; fail?: Fail }) => void
    unlink: (options: { filePath: string; success?: () => void; fail?: Fail }) => void
  }
  env: { USER_DATA_PATH: string }
  cloud?: { downloadFile: (options: { fileID: string; success?: (res: { tempFilePath: string }) => void; fail?: Fail }) => void }
}

const api = () => wx as unknown as FileApi

function hash(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

function exists(path: string) {
  return new Promise<boolean>((resolve) =>
    api().getFileSystemManager().access({ path, success: () => resolve(true), fail: () => resolve(false) }),
  )
}

function download(fileID: string) {
  return new Promise<string>((resolve, reject) => {
    const cloud = api().cloud
    if (!cloud) return reject(new Error('wx.cloud 不可用'))
    cloud.downloadFile({
      fileID,
      success: (res) => resolve(res.tempFilePath),
      fail: (err) => reject(new Error(`下载 ${fileID} 失败：${err?.errMsg || ''}`)),
    })
  })
}

function read(filePath: string) {
  return new Promise<ArrayBuffer>((resolve, reject) => {
    api().getFileSystemManager().readFile({
      filePath,
      success: (res) => resolve(res.data),
      fail: (err) => reject(new Error(err?.errMsg || '读取失败')),
    })
  })
}

const inflight = new Map<SpecimenId, Promise<ArrayBuffer | null>>()

async function fetchBuffer(id: SpecimenId): Promise<ArrayBuffer | null> {
  const source = cloudFile(SPECIMENS[id].file)
  if (!source) return null
  const cached = `${api().env.USER_DATA_PATH}/cell-${id}-v1-${hash(source)}.bin`
  if (await exists(cached)) {
    try {
      const buffer = await read(cached)
      readHeader(buffer)
      return buffer
    } catch {
      api().getFileSystemManager().unlink({ filePath: cached })
    }
  }
  const temp = await download(source)
  const buffer = await read(temp)
  api().getFileSystemManager().copyFile({ srcPath: temp, destPath: cached })
  return buffer
}

/**
 * 加载指定标本的 3D 模型。没配置云存储、下载失败或超时返回 null，页面用 procedural.ts 兜底。
 */
export async function loadCellModel(id: SpecimenId, timeout = 14000): Promise<CellModel | null> {
  let job = inflight.get(id)
  if (!job) {
    job = fetchBuffer(id).catch((error) => {
      console.warn(`[cell] model ${id} unavailable`, error)
      inflight.delete(id)
      return null
    })
    inflight.set(id, job)
  }
  const buffer = await Promise.race([job, new Promise<null>((resolve) => setTimeout(() => resolve(null), timeout))])
  if (!buffer) return null
  try {
    return parseCellModel(id, buffer)
  } catch (error) {
    console.warn(`[cell] model ${id} broken`, error)
    return null
  }
}
