/**
 * 「3D 细胞结构」的模型抽象接口。
 * 场景只认 CellModel，不关心网格是云存储 UCM1 二进制模型（models.ts）还是兜底程序化模型（procedural.ts）。
 */
import { Mesh, Vector3, type BufferGeometry, type Material, type Object3D } from './vendor/three.js'
import type { SpecimenId } from './specimens'

export type CellPart = {
  id: string
  object: Object3D
  /** 部件中心，等于 object 的初始位置 */
  center: Vector3
  shell?: boolean
}

export type CellModel = {
  specimen: SpecimenId
  parts: Record<string, CellPart>
  realistic: boolean
  dispose(): void
}

export function disposeTree(root: Object3D) {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  root.traverse((object) => {
    const mesh = object as Mesh
    if (mesh.geometry) geometries.add(mesh.geometry)
    const material = (mesh as { material?: Material | Material[] }).material
    for (const one of Array.isArray(material) ? material : material ? [material] : []) materials.add(one)
  })
  geometries.forEach((geometry) => geometry.dispose())
  materials.forEach((material) => material.dispose())
}
