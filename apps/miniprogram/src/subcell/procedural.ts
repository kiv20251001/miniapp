/**
 * 兜底 3D 模型（当云存储 UCM1 模型尚未上传或下载超时时使用）。
 * 用 three.js 基础几何体快速拼出 8 类标本的全部可点选结构，保持与云存储模型相同的部件 ID。
 */
import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhongMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from './vendor/three.js'
import type { SpecimenId } from './specimens'
import { disposeTree, type CellModel, type CellPart } from './model'

function mat(color: string, shell = false) {
  return new MeshPhongMaterial({ color, shininess: shell ? 20 : 38, specular: 0x262626, side: DoubleSide })
}

function makePart(id: string, center: [number, number, number], meshes: Mesh[], shell = false): CellPart {
  const group = new Group()
  group.position.set(center[0], center[1], center[2])
  for (const m of meshes) group.add(m)
  return { id, object: group, center: new Vector3(...center), shell }
}

function meshAt(geo: BufferGeometry, color: string, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1], shell = false) {
  const m = new Mesh(geo, mat(color, shell))
  m.position.set(...pos)
  m.rotation.set(...rot)
  m.scale.set(...scale)
  return m
}

function rodBetween(p0: [number, number, number], p1: [number, number, number], r: number, color: string) {
  const a = new Vector3(...p0)
  const b = new Vector3(...p1)
  const dir = b.clone().sub(a)
  const len = dir.length() || 0.01
  const m = new Mesh(new CylinderGeometry(r, r, len, 8), mat(color))
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize())
  return m
}

function buildAnimal(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.membrane = makePart('membrane', [0, -0.05, 0], [
    meshAt(new SphereGeometry(0.92, 24, 16, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.64), '#9986ba', [0, 0, 0], [0, 0, 0], [1, 0.78, 1], true),
  ], true)
  parts.nucleus = makePart('nucleus', [0, 0.08, -0.04], [
    meshAt(new SphereGeometry(0.32, 20, 14, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75), '#85519f'),
    meshAt(new SphereGeometry(0.11, 14, 10), '#562f70', [0, 0.02, 0]),
  ])
  parts.mitochondria = makePart('mitochondria', [0.46, -0.04, 0.16], [
    meshAt(new SphereGeometry(0.14, 14, 10), '#cc6c52', [0, 0, 0], [0, 0.4, 0.5], [1.6, 0.75, 0.85]),
    meshAt(new SphereGeometry(0.12, 14, 10), '#cc6c52', [-0.88, -0.06, 0.18], [0.2, -0.5, -0.3], [1.5, 0.75, 0.8]),
  ])
  parts.er = makePart('er', [-0.26, 0.02, 0.24], [
    meshAt(new TorusGeometry(0.26, 0.045, 8, 18, Math.PI * 1.15), '#8b69a6', [0.16, 0.02, -0.18], [Math.PI / 2, 0, 0.6]),
    meshAt(new TorusGeometry(0.34, 0.038, 8, 18, Math.PI * 0.9), '#9d7cb8', [0.16, -0.06, -0.18], [Math.PI / 2, 0, 0.8]),
  ])
  parts.golgi = makePart('golgi', [0.22, -0.1, 0.46], [
    meshAt(new TorusGeometry(0.16, 0.028, 8, 14, Math.PI * 0.8), '#c87e96', [0, 0.05, 0], [Math.PI / 2, 0, -0.6]),
    meshAt(new TorusGeometry(0.19, 0.026, 8, 14, Math.PI * 0.8), '#d490a6', [0, 0, 0.04], [Math.PI / 2, 0, -0.6]),
    meshAt(new TorusGeometry(0.14, 0.024, 8, 14, Math.PI * 0.8), '#c87e96', [0, -0.05, 0.08], [Math.PI / 2, 0, -0.6]),
  ])
  parts.centrioles = makePart('centrioles', [0.32, 0.12, -0.34], [
    meshAt(new CylinderGeometry(0.04, 0.04, 0.18, 9), '#c39b45', [0, 0, 0]),
    meshAt(new CylinderGeometry(0.04, 0.04, 0.18, 9), '#c39b45', [0.06, -0.04, 0.04], [0, 0, Math.PI / 2]),
  ])
  parts.vesicles = makePart('vesicles', [-0.42, -0.08, -0.26], [
    meshAt(new SphereGeometry(0.075, 12, 8), '#d4b15d', [0, 0, 0]),
    meshAt(new SphereGeometry(0.065, 12, 8), '#d4b15d', [0.16, -0.06, 0.12]),
    meshAt(new SphereGeometry(0.06, 12, 8), '#d4b15d', [0.85, -0.02, 0.52]),
  ])
  parts.ribosomes = makePart('ribosomes', [-0.15, 0.06, 0.36], [
    meshAt(new SphereGeometry(0.028, 8, 6), '#b49ac5', [0, 0, 0]),
    meshAt(new SphereGeometry(0.028, 8, 6), '#b49ac5', [0.12, -0.04, -0.08]),
    meshAt(new SphereGeometry(0.028, 8, 6), '#b49ac5', [-0.14, 0.03, -0.12]),
    meshAt(new SphereGeometry(0.028, 8, 6), '#b49ac5', [0.28, -0.08, 0.14]),
    meshAt(new SphereGeometry(0.028, 8, 6), '#b49ac5', [-0.22, -0.06, 0.1]),
  ])
  parts.fibers = makePart('fibers', [0, -0.18, 0], [
    rodBetween([-0.55, 0, -0.2], [0.55, 0.05, 0.25], 0.014, '#80abba'),
    rodBetween([-0.3, 0.06, 0.5], [0.35, -0.05, -0.45], 0.014, '#80abba'),
  ])
  return parts
}

function buildPlant(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.wall = makePart('wall', [0, -0.12, 0], [
    meshAt(new BoxGeometry(1.56, 0.72, 1.32), '#78934b', [0, 0, 0], [0, 0, 0], [1, 1, 1], true),
  ], true)
  parts.membrane = makePart('membrane', [0, -0.08, 0], [
    meshAt(new BoxGeometry(1.42, 0.64, 1.18), '#9ec488', [0, 0, 0], [0, 0, 0], [1, 1, 1], true),
  ], true)
  parts.vacuole = makePart('vacuole', [0.14, 0.08, -0.06], [
    meshAt(new SphereGeometry(0.42, 18, 12), '#5fa4ad', [0, 0, 0], [0, 0, 0], [1.15, 0.72, 0.92]),
  ])
  parts.nucleus = makePart('nucleus', [-0.38, 0.16, -0.18], [
    meshAt(new SphereGeometry(0.24, 16, 12), '#85519f'),
    meshAt(new SphereGeometry(0.08, 10, 8), '#562f70', [0, 0.06, 0.06]),
  ])
  parts.chloroplast = makePart('chloroplast', [0.46, 0.16, 0.3], [
    meshAt(new SphereGeometry(0.14, 14, 10), '#5c8a3d', [0, 0, 0], [0, 0.4, 0.2], [1.5, 0.7, 0.9]),
    meshAt(new SphereGeometry(0.13, 14, 10), '#5c8a3d', [-0.88, 0.02, 0.08], [0.2, -0.5, 0], [1.45, 0.7, 0.85]),
    meshAt(new SphereGeometry(0.12, 14, 10), '#5c8a3d', [-0.28, 0.06, -0.68], [0, 0.9, 0], [1.4, 0.7, 0.85]),
  ])
  parts.mitochondria = makePart('mitochondria', [-0.14, 0.14, 0.36], [
    meshAt(new SphereGeometry(0.11, 12, 8), '#cc6c52', [0, 0, 0], [0, 0.3, 0.4], [1.5, 0.7, 0.8]),
  ])
  parts.er = makePart('er', [-0.38, 0.12, 0.12], [
    meshAt(new TorusGeometry(0.22, 0.036, 8, 16, Math.PI), '#8b69a6', [0, 0, -0.22], [Math.PI / 2, 0, 0.5]),
  ])
  parts.golgi = makePart('golgi', [0.06, 0.14, 0.42], [
    meshAt(new TorusGeometry(0.13, 0.024, 8, 12, Math.PI * 0.8), '#c87e96', [0, 0.03, 0], [Math.PI / 2, 0, -0.4]),
    meshAt(new TorusGeometry(0.15, 0.024, 8, 12, Math.PI * 0.8), '#d490a6', [0, -0.02, 0.03], [Math.PI / 2, 0, -0.4]),
  ])
  parts.ribosomes = makePart('ribosomes', [-0.22, 0.18, 0.24], [
    meshAt(new SphereGeometry(0.026, 8, 6), '#b49ac5', [0, 0, 0]),
    meshAt(new SphereGeometry(0.026, 8, 6), '#b49ac5', [0.12, 0.02, -0.08]),
    meshAt(new SphereGeometry(0.026, 8, 6), '#b49ac5', [-0.14, -0.03, 0.1]),
  ])
  return parts
}

function buildBacteria(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.wall = makePart('wall', [0, -0.08, 0], [
    meshAt(new SphereGeometry(0.88, 22, 14, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62), '#5d8f89', [0, 0, 0], [0, 0, 0], [1.15, 0.78, 0.85], true),
  ], true)
  parts.membrane = makePart('membrane', [0, -0.06, 0], [
    meshAt(new SphereGeometry(0.82, 20, 12, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62), '#8eb88a', [0, 0, 0], [0, 0, 0], [1.14, 0.76, 0.84], true),
  ], true)
  parts.cytoplasm = makePart('cytoplasm', [0, -0.14, 0], [
    meshAt(new CylinderGeometry(0.76, 0.74, 0.06, 20), '#a8c6ab', [0, 0, 0], [0, 0, 0], [1.1, 1, 0.8]),
  ])
  const pts = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23
    const a = t * Math.PI * 6
    return new Vector3(Math.cos(a) * 0.24 * Math.sin(t * Math.PI + 0.3), Math.sin(t * Math.PI * 4) * 0.09, Math.sin(a) * 0.18)
  })
  parts.nucleoid = makePart('nucleoid', [0, 0.04, 0], [
    meshAt(new TubeGeometry(new CatmullRomCurve3(pts), 40, 0.032, 8, false), '#c89b50'),
  ])
  parts.thylakoids = makePart('thylakoids', [0, 0, 0], [
    meshAt(new TorusGeometry(0.58, 0.035, 8, 22, Math.PI * 1.4), '#378b82', [0, 0.02, 0], [Math.PI / 2, 0, 0.4], [1.1, 0.8, 1]),
    meshAt(new TorusGeometry(0.46, 0.032, 8, 20, Math.PI * 1.3), '#3fa096', [0, -0.04, 0], [Math.PI / 2, 0, 1.1], [1.1, 0.8, 1]),
  ])
  parts.ribosomes = makePart('ribosomes', [0.22, 0.06, 0.18], [
    meshAt(new SphereGeometry(0.032, 8, 6), '#927494', [0, 0, 0]),
    meshAt(new SphereGeometry(0.032, 8, 6), '#927494', [-0.45, -0.02, -0.14]),
    meshAt(new SphereGeometry(0.032, 8, 6), '#927494', [-0.15, 0.02, -0.32]),
    meshAt(new SphereGeometry(0.032, 8, 6), '#927494', [0.18, -0.03, -0.22]),
  ])
  return parts
}

function buildNeuron(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.membrane = makePart('membrane', [-0.52, 0, 0], [
    meshAt(new SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), '#9986ba', [0, 0, 0], [0, 0, 0], [1, 0.8, 1], true),
  ], true)
  parts.soma = makePart('soma', [-0.52, 0, 0], [
    meshAt(new SphereGeometry(0.31, 16, 12), '#a897bf', [0, 0, 0], [0, 0, 0], [1, 0.72, 1]),
  ])
  parts.nucleus = makePart('nucleus', [-0.52, 0.08, 0], [
    meshAt(new SphereGeometry(0.14, 14, 10), '#85519f'),
  ])
  parts.dendrites = makePart('dendrites', [-0.72, 0.02, 0], [
    rodBetween([0.1, 0, 0], [-0.25, 0.24, 0.16], 0.026, '#9b79ad'),
    rodBetween([0.1, 0, 0], [-0.28, -0.18, 0.22], 0.026, '#9b79ad'),
    rodBetween([0.1, 0, 0], [-0.26, 0.12, -0.26], 0.026, '#9b79ad'),
    rodBetween([0.1, 0, 0], [-0.24, -0.22, -0.18], 0.024, '#9b79ad'),
  ])
  parts.axon = makePart('axon', [0.12, 0, 0], [
    rodBetween([-0.42, 0, 0], [0.58, 0, 0], 0.032, '#bc809f'),
  ])
  parts.myelin = makePart('myelin', [0.14, 0, 0], [
    meshAt(new CylinderGeometry(0.085, 0.085, 0.22, 12), '#7bb2b7', [-0.24, 0, 0], [0, 0, Math.PI / 2]),
    meshAt(new CylinderGeometry(0.085, 0.085, 0.22, 12), '#7bb2b7', [0.04, 0, 0], [0, 0, Math.PI / 2]),
    meshAt(new CylinderGeometry(0.085, 0.085, 0.22, 12), '#7bb2b7', [0.32, 0, 0], [0, 0, Math.PI / 2]),
  ])
  parts.terminals = makePart('terminals', [0.76, 0, 0], [
    rodBetween([-0.12, 0, 0], [0.18, 0.18, 0.1], 0.022, '#a777b1'),
    rodBetween([-0.12, 0, 0], [0.2, -0.16, 0.12], 0.022, '#a777b1'),
    rodBetween([-0.12, 0, 0], [0.18, 0.06, -0.18], 0.022, '#a777b1'),
    meshAt(new SphereGeometry(0.045, 10, 8), '#a777b1', [0.18, 0.18, 0.1]),
    meshAt(new SphereGeometry(0.045, 10, 8), '#a777b1', [0.2, -0.16, 0.12]),
    meshAt(new SphereGeometry(0.045, 10, 8), '#a777b1', [0.18, 0.06, -0.18]),
  ])
  return parts
}

function buildPhage(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.capsid = makePart('capsid', [0, 0.52, 0], [
    meshAt(new IcosahedronGeometry(0.36, 0), '#5b8def', [0, 0, 0], [0, 0, 0], [0.92, 1.18, 0.92], true),
  ], true)
  const pts = Array.from({ length: 30 }, (_, i) => {
    const t = i / 29
    const a = t * Math.PI * 8
    const r = Math.sin(t * Math.PI) * 0.18
    return new Vector3(Math.cos(a) * r, -0.22 + t * 0.44, Math.sin(a) * r)
  })
  parts.dna = makePart('dna', [0, 0.52, 0], [
    meshAt(new TubeGeometry(new CatmullRomCurve3(pts), 44, 0.024, 8, false), '#ff8a4c'),
  ])
  parts.collar = makePart('collar', [0, 0.1, 0], [
    meshAt(new TorusGeometry(0.11, 0.03, 8, 16), '#78c6a3', [0, 0, 0], [Math.PI / 2, 0, 0]),
  ])
  parts.sheath = makePart('sheath', [0, -0.22, 0], Array.from({ length: 8 }, (_, i) =>
    meshAt(new TorusGeometry(0.095, 0.026, 8, 16), '#63b3ed', [0, 0.22 - i * 0.064, 0], [Math.PI / 2, 0, 0]),
  ))
  parts.tailTube = makePart('tailTube', [0, -0.22, 0], [
    meshAt(new CylinderGeometry(0.045, 0.045, 0.64, 12), '#a78bfa'),
  ])
  parts.baseplate = makePart('baseplate', [0, -0.58, 0], [
    meshAt(new CylinderGeometry(0.16, 0.19, 0.09, 6), '#4db6ac'),
  ])
  const fibers: Mesh[] = []
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2
    const p0: [number, number, number] = [Math.cos(a) * 0.16, 0.08, Math.sin(a) * 0.16]
    const p1: [number, number, number] = [Math.cos(a) * 0.52, 0.34, Math.sin(a) * 0.52]
    const p2: [number, number, number] = [Math.cos(a) * 0.68, -0.28, Math.sin(a) * 0.68]
    fibers.push(rodBetween(p0, p1, 0.018, '#52b788'), rodBetween(p1, p2, 0.015, '#52b788'))
  }
  parts.fibers = makePart('fibers', [0, -0.66, 0], fibers)
  return parts
}

function buildCoronavirus(): Record<string, CellPart> {
  const parts: Record<string, CellPart> = {}
  parts.envelope = makePart('envelope', [0, 0, 0], [
    meshAt(new SphereGeometry(0.64, 24, 16, Math.PI * 0.45, Math.PI * 1.55), '#7ea8be', [0, 0, 0], [0, 0, 0], [1, 1, 1], true),
  ], true)
  const spikes: Mesh[] = []
  const mems: Mesh[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < 24; i += 1) {
    const y = 1 - (i / 23) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const a = golden * i
    const nx = Math.cos(a) * r, ny = y, nz = Math.sin(a) * r
    if (nx > 0.25 && ny > 0.1 && nz > 0.25) continue
    spikes.push(
      rodBetween([nx * 0.63, ny * 0.63, nz * 0.63], [nx * 0.84, ny * 0.84, nz * 0.84], 0.028, '#ef6351'),
      meshAt(new SphereGeometry(0.072, 10, 8), '#ef6351', [nx * 0.9, ny * 0.9, nz * 0.9]),
    )
    mems.push(meshAt(new SphereGeometry(0.032, 8, 6), '#f3b755', [nx * 0.65, -ny * 0.65, -nz * 0.65]))
  }
  parts.spike = makePart('spike', [0, 0, 0], spikes)
  parts.membrane = makePart('membrane', [0, 0, 0], mems)
  const pts: Vector3[] = []
  const nMeshes: Mesh[] = []
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40
    const a = t * Math.PI * 8
    const rad = Math.sin(t * Math.PI) * 0.38
    const p = new Vector3(Math.cos(a) * rad, -0.38 + t * 0.76, Math.sin(a) * rad)
    pts.push(p)
    if (i % 3 === 0) nMeshes.push(meshAt(new SphereGeometry(0.048, 8, 6), '#9c78c8', [p.x, p.y, p.z]))
  }
  parts.nucleocapsid = makePart('nucleocapsid', [0, 0, 0], nMeshes)
  parts.rna = makePart('rna', [0, 0, 0], [
    meshAt(new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.024, 8, false), '#4cc9b0'),
  ])
  return parts
}

function buildDna(): Record<string, CellPart> {
  const pairs: Array<['A' | 'T' | 'G' | 'C', 'A' | 'T' | 'G' | 'C']> = [
    ['A', 'T'], ['G', 'C'], ['C', 'G'], ['T', 'A'], ['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G'], ['G', 'C'], ['A', 'T'],
  ]
  const s1: Vector3[] = []
  const s2: Vector3[] = []
  const phos: Mesh[] = []
  const sug: Mesh[] = []
  const bases: Record<string, Mesh[]> = { A: [], T: [], G: [], C: [] }
  const hbonds: Mesh[] = []
  const colors = { A: '#ef5350', T: '#ffa726', G: '#42a5f5', C: '#66bb6a' }
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32
    const y = -0.88 + t * 1.76
    const a = t * Math.PI * 2.6
    s1.push(new Vector3(Math.cos(a) * 0.4, y, Math.sin(a) * 0.4))
    s2.push(new Vector3(Math.cos(a + 2.44) * 0.4, y, Math.sin(a + 2.44) * 0.4))
  }
  phos.push(
    meshAt(new TubeGeometry(new CatmullRomCurve3(s1), 44, 0.036, 8, false), '#f27d42'),
    meshAt(new TubeGeometry(new CatmullRomCurve3(s2), 44, 0.036, 8, false), '#f27d42'),
  )
  pairs.forEach(([b1, b2], i) => {
    const t = (i + 0.5) / pairs.length
    const y = -0.88 + t * 1.76
    const a1 = t * Math.PI * 2.6
    const a2 = a1 + 2.44
    const p1: [number, number, number] = [Math.cos(a1) * 0.4, y, Math.sin(a1) * 0.4]
    const p2: [number, number, number] = [Math.cos(a2) * 0.4, y, Math.sin(a2) * 0.4]
    const mid: [number, number, number] = [(p1[0] + p2[0]) / 2, y, (p1[2] + p2[2]) / 2]
    phos.push(meshAt(new SphereGeometry(0.05, 8, 6), '#f27d42', p1), meshAt(new SphereGeometry(0.05, 8, 6), '#f27d42', p2))
    sug.push(
      meshAt(new SphereGeometry(0.044, 8, 6), '#45b7aa', [Math.cos(a1) * 0.33, y, Math.sin(a1) * 0.33]),
      meshAt(new SphereGeometry(0.044, 8, 6), '#45b7aa', [Math.cos(a2) * 0.33, y, Math.sin(a2) * 0.33]),
    )
    bases[b1].push(rodBetween(p1, mid, 0.032, colors[b1]))
    bases[b2].push(rodBetween(p2, mid, 0.032, colors[b2]))
    hbonds.push(meshAt(new SphereGeometry(0.028, 8, 6), '#9aa8bc', mid))
  })
  return {
    phosphate: makePart('phosphate', [0, 0, 0], phos),
    deoxyribose: makePart('deoxyribose', [0, 0, 0], sug),
    baseA: makePart('baseA', [0, 0, 0], bases.A),
    baseT: makePart('baseT', [0, 0, 0], bases.T),
    baseG: makePart('baseG', [0, 0, 0], bases.G),
    baseC: makePart('baseC', [0, 0, 0], bases.C),
    hbonds: makePart('hbonds', [0, 0, 0], hbonds),
  }
}

function buildRna(): Record<string, CellPart> {
  const pts = [
    new Vector3(-0.62, -0.78, 0.06),
    new Vector3(-0.28, -0.52, 0),
    new Vector3(-0.24, 0.25, -0.14),
    new Vector3(0, 0.68, 0.08),
    new Vector3(0.24, 0.25, 0.14),
    new Vector3(0.28, -0.52, 0),
    new Vector3(0.64, -0.78, -0.06),
  ]
  const curve = new CatmullRomCurve3(pts)
  const phos: Mesh[] = [meshAt(new TubeGeometry(curve, 48, 0.036, 8, false), '#ab47bc')]
  const rib: Mesh[] = []
  const bases: Record<string, Mesh[]> = { A: [], U: [], G: [], C: [] }
  const hairpin: Mesh[] = []
  const colors = { A: '#ef5350', U: '#ffca28', G: '#42a5f5', C: '#66bb6a' }
  const stem: Array<['A' | 'U' | 'G' | 'C', 'A' | 'U' | 'G' | 'C']> = [['A', 'U'], ['G', 'C'], ['U', 'A'], ['C', 'G']]
  stem.forEach(([b1, b2], i) => {
    const y = -0.38 + i * 0.19
    const p1: [number, number, number] = [-0.25, y, -0.05]
    const p2: [number, number, number] = [0.25, y, 0.05]
    const mid: [number, number, number] = [0, y, 0]
    rib.push(meshAt(new SphereGeometry(0.046, 8, 6), '#26a69a', p1), meshAt(new SphereGeometry(0.046, 8, 6), '#26a69a', p2))
    bases[b1].push(rodBetween(p1, mid, 0.032, colors[b1]))
    bases[b2].push(rodBetween(p2, mid, 0.032, colors[b2]))
    hairpin.push(meshAt(new SphereGeometry(0.028, 8, 6), '#9aa8bc', mid))
  })
  return {
    phosphate: makePart('phosphate', [0, 0, 0], phos),
    ribose: makePart('ribose', [0, 0, 0], rib),
    baseA: makePart('baseA', [0, 0, 0], bases.A),
    baseU: makePart('baseU', [0, 0, 0], bases.U),
    baseG: makePart('baseG', [0, 0, 0], bases.G),
    baseC: makePart('baseC', [0, 0, 0], bases.C),
    hairpin: makePart('hairpin', [0, 0, 0], hairpin),
  }
}

export function buildProceduralCell(id: SpecimenId): CellModel {
  const builders: Record<SpecimenId, () => Record<string, CellPart>> = {
    animal: buildAnimal,
    plant: buildPlant,
    bacteria: buildBacteria,
    neuron: buildNeuron,
    phage: buildPhage,
    coronavirus: buildCoronavirus,
    dna: buildDna,
    rna: buildRna,
  }
  const parts = builders[id]()
  return {
    specimen: id,
    parts,
    realistic: false,
    dispose() {
      for (const part of Object.values(parts)) disposeTree(part.object)
    },
  }
}
