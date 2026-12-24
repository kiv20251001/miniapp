/**
 * 「3D 细胞结构」WebGL 交互场景。
 * - 支持自由单指旋转、双指缩放、自动旋转、预设视角（正面 / 侧面 / 俯视）、复位。
 * - 支持点击 3D 结构高亮并拉近镜头，其余部件淡化，同时显示 3D 浮标名称。
 * - 支持 0–100% 径向展开（Explode）与「隐藏外壳」，方便观察细胞/病毒内部结构。
 */
import {
  AmbientLight,
  Box3,
  Color,
  ColorManagement,
  DirectionalLight,
  Group,
  HemisphereLight,
  LinearSRGBColorSpace,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from './vendor/three.js'
import type { CanvasNode, TouchPoint } from './canvas'
import { createLabel, disposeLabel, fitLabel, type Label } from './labels'
import { SPECIMENS, type SpecimenId } from './specimens'
import type { CellModel, CellPart } from './model'

export type { CanvasNode, TouchPoint }
export type ViewPreset = 'front' | 'side' | 'top'

export type CellSceneOptions = {
  canvas: CanvasNode
  width: number
  height: number
  pixelRatio: number
  background: string
  dark: boolean
  onPick?: (partId: string | null) => void
  onTouch?: () => void
}

const FOV = 38
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

function patchCanvas(canvas: CanvasNode) {
  if (!canvas.style) canvas.style = { width: '', height: '' }
  if (!canvas.addEventListener) canvas.addEventListener = () => {}
  if (!canvas.removeEventListener) canvas.removeEventListener = () => {}
}

type PartRuntime = {
  id: string
  part: CellPart
  meshes: Mesh[]
  materials: Array<{ mat: MeshPhongMaterial; baseColor: Color }>
  explodeDir: Vector3
  radius: number
  label: Label | null
}

export class CellScene {
  private readonly opts: CellSceneOptions
  private readonly canvas: CanvasNode
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly camera: PerspectiveCamera
  private readonly holder = new Group()
  private width: number
  private height: number
  private dark: boolean
  private running = false
  private frameId = 0
  private lastTime = 0

  private model: CellModel | null = null
  private specimen: SpecimenId = 'animal'
  private parts = new Map<string, PartRuntime>()
  private pickable: Mesh[] = []
  private names: Record<string, string> = {}

  private readonly cam = { yaw: 0.35, pitch: 0.42, dist: 3.3 }
  private readonly goal = { yaw: 0.35, pitch: 0.42, dist: 3.3 }
  private readonly target = new Vector3()
  private readonly targetGoal = new Vector3()

  private selected: string | null = null
  private explode = 0
  private explodeGoal = 0
  private hideShell = false
  private autoRotate = true

  private readonly raycaster = new Raycaster()
  private readonly ndc = new Vector2()
  private dragStart: TouchPoint | null = null
  private dragLast: TouchPoint | null = null
  private dragged = false
  private pinchDist = 0

  constructor(opts: CellSceneOptions) {
    this.opts = opts
    this.canvas = opts.canvas
    this.width = opts.width
    this.height = opts.height
    this.dark = opts.dark

    patchCanvas(this.canvas)
    ColorManagement.enabled = false

    this.renderer = new WebGLRenderer({ canvas: this.canvas as unknown as HTMLCanvasElement, antialias: true, alpha: false })
    this.renderer.setPixelRatio(opts.pixelRatio)
    this.renderer.setSize(this.width, this.height, false)
    this.renderer.outputColorSpace = LinearSRGBColorSpace
    this.renderer.setClearColor(new Color(opts.background), 1)

    this.camera = new PerspectiveCamera(FOV, this.width / Math.max(1, this.height), 0.05, 50)

    this.scene.add(new AmbientLight(0xffffff, 0.58))
    this.scene.add(new HemisphereLight(0xfff9f0, 0x7b89a6, 0.55))
    const key = new DirectionalLight(0xfff8ec, 0.95)
    key.position.set(3.2, 5.5, 4.2)
    this.scene.add(key)
    const rim = new DirectionalLight(0xcfe4ff, 0.45)
    rim.position.set(-4, 2.5, -3.5)
    this.scene.add(rim)

    this.scene.add(this.holder)
  }

  setBackground(hex: string, dark: boolean) {
    this.dark = dark
    this.renderer.setClearColor(new Color(hex), 1)
    this.rebuildLabels()
  }

  setNames(names: Record<string, string>) {
    this.names = names
    this.rebuildLabels()
  }

  setModel(model: CellModel) {
    this.clearModel()
    this.model = model
    this.specimen = model.specimen
    this.selected = null
    this.hideShell = false
    this.explode = 0
    this.explodeGoal = 0

    const meta = SPECIMENS[model.specimen]
    const metaMap = new Map(meta.parts.map((p) => [p.id, p]))

    for (const [id, part] of Object.entries(model.parts)) {
      const meshes: Mesh[] = []
      const materials: Array<{ mat: MeshPhongMaterial; baseColor: Color }> = []
      part.object.traverse((obj) => {
        const mesh = obj as Mesh
        if (!mesh.isMesh) return
        mesh.userData.partId = id
        meshes.push(mesh)
        this.pickable.push(mesh)
        const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const m of list) {
          const pm = m as MeshPhongMaterial
          if (pm && pm.color) materials.push({ mat: pm, baseColor: pm.color.clone() })
        }
      })

      const box = new Box3().setFromObject(part.object)
      const size = box.getSize(new Vector3())
      const radius = Math.max(0.12, size.length() * 0.5)

      const partMeta = metaMap.get(id)
      let dir: Vector3
      if (partMeta?.explode) {
        dir = new Vector3(...partMeta.explode)
      } else {
        const len = part.center.length()
        if (len > 0.08) {
          dir = part.center.clone().normalize().multiplyScalar(0.55)
        } else {
          dir = new Vector3(0, 0.45, 0)
        }
      }

      this.holder.add(part.object)
      this.parts.set(id, { id, part, meshes, materials, explodeDir: dir, radius, label: null })
    }

    this.rebuildLabels()
    this.resetCamera(true)
    this.applyAppearance()
  }

  private clearModel() {
    for (const rt of this.parts.values()) {
      if (rt.label) {
        rt.label.sprite.removeFromParent()
        disposeLabel(rt.label)
      }
      rt.part.object.removeFromParent()
    }
    this.parts.clear()
    this.pickable = []
    this.model?.dispose()
    this.model = null
  }

  private rebuildLabels() {
    const fg = this.dark ? '#eef2ff' : '#ffffff'
    const pill = this.dark ? 'rgba(28, 36, 48, 0.88)' : 'rgba(28, 36, 48, 0.82)'
    for (const rt of this.parts.values()) {
      if (rt.label) {
        rt.label.sprite.removeFromParent()
        disposeLabel(rt.label)
        rt.label = null
      }
      const text = this.names[rt.id]
      if (!text) continue
      const label = createLabel(text, fg, pill)
      if (!label) continue
      fitLabel(label, this.height, FOV)
      label.sprite.visible = false
      rt.part.object.add(label.sprite)
      rt.label = label
    }
    this.updateLabels()
  }

  private updateLabels() {
    const showAll = this.explodeGoal > 0.25
    for (const rt of this.parts.values()) {
      if (!rt.label) continue
      const visible = rt.part.object.visible && (rt.id === this.selected || (showAll && !this.selected))
      rt.label.sprite.visible = visible
      rt.label.sprite.position.set(0, Math.min(0.45, rt.radius * 0.55 + 0.08), 0)
    }
  }

  hasPart(id: string) {
    return this.parts.has(id)
  }

  resetCamera(immediate = false) {
    const [yaw, pitch, dist] = SPECIMENS[this.specimen].camera
    this.goal.yaw = yaw
    this.goal.pitch = pitch
    this.goal.dist = dist
    this.targetGoal.set(0, 0, 0)
    if (immediate) {
      this.cam.yaw = yaw
      this.cam.pitch = pitch
      this.cam.dist = dist
      this.target.set(0, 0, 0)
      this.syncCamera()
    }
  }

  viewFrom(preset: ViewPreset) {
    const dist = SPECIMENS[this.specimen].camera[2]
    if (preset === 'front') {
      this.goal.yaw = 0.25
      this.goal.pitch = 0.35
    } else if (preset === 'side') {
      this.goal.yaw = Math.PI * 0.5
      this.goal.pitch = 0.22
    } else {
      this.goal.yaw = 0
      this.goal.pitch = 1.28
    }
    this.goal.dist = dist
    this.targetGoal.set(0, 0, 0)
  }

  setAutoRotate(on: boolean) {
    this.autoRotate = on
  }

  setHideShell(hide: boolean) {
    this.hideShell = hide
    this.applyAppearance()
  }

  setExplode(ratio: number) {
    this.explodeGoal = clamp(ratio, 0, 1)
    if (this.explodeGoal > 0.05) {
      this.goal.dist = Math.max(this.goal.dist, SPECIMENS[this.specimen].camera[2] + this.explodeGoal * 0.85)
    }
    this.updateLabels()
  }

  select(id: string | null) {
    this.selected = id && this.parts.has(id) ? id : null
    if (this.selected) {
      const rt = this.parts.get(this.selected)!
      // 如果选中了外壳且外壳被隐藏了，自动取消隐藏外壳
      if (rt.part.shell && this.hideShell) this.hideShell = false
      const pos = rt.part.object.position
      this.targetGoal.copy(pos)
      this.goal.dist = clamp(rt.radius * 3.1 + 1.35, 1.8, 3.6)
    } else {
      this.targetGoal.set(0, 0, 0)
      this.goal.dist = SPECIMENS[this.specimen].camera[2] + this.explodeGoal * 0.85
    }
    this.applyAppearance()
  }

  private applyAppearance() {
    const dimColor = new Color(this.dark ? '#384152' : '#cfd5e0')
    for (const rt of this.parts.values()) {
      const hidden = this.hideShell && !!rt.part.shell && rt.id !== this.selected
      rt.part.object.visible = !hidden
      const chosen = this.selected === rt.id
      const dimmed = !!this.selected && !chosen
      for (const item of rt.materials) {
        if (dimmed) {
          item.mat.color.copy(item.baseColor).lerp(dimColor, 0.72)
          item.mat.emissive.setHex(0x000000)
          item.mat.emissiveIntensity = 0
          item.mat.transparent = true
          item.mat.opacity = 0.28
          item.mat.depthWrite = false
        } else {
          item.mat.color.copy(item.baseColor)
          item.mat.emissive.copy(chosen ? item.baseColor : new Color(0x000000))
          item.mat.emissiveIntensity = chosen ? 0.24 : 0
          item.mat.transparent = false
          item.mat.opacity = 1
          item.mat.depthWrite = true
        }
        item.mat.needsUpdate = true
      }
    }
    this.updateLabels()
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / Math.max(1, height)
    this.camera.updateProjectionMatrix()
    for (const rt of this.parts.values()) {
      if (rt.label) fitLabel(rt.label, height, FOV)
    }
  }

  // ---- 触摸交互 ----

  touchStart(points: TouchPoint[]) {
    if (points.length === 1) {
      this.dragStart = points[0]
      this.dragLast = points[0]
      this.dragged = false
      this.pinchDist = 0
    } else if (points.length >= 2) {
      this.dragStart = null
      this.dragLast = null
      this.dragged = true
      this.pinchDist = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y)
    }
  }

  touchMove(points: TouchPoint[]) {
    if (points.length >= 2) {
      const d = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y)
      if (this.pinchDist > 0 && d > 0) {
        const ratio = this.pinchDist / d
        this.goal.dist = clamp(this.goal.dist * ratio, 1.35, 6.2)
        this.opts.onTouch?.()
      }
      this.pinchDist = d
      this.dragged = true
      return
    }
    if (points.length === 1 && this.dragLast) {
      const dx = points[0].x - this.dragLast.x
      const dy = points[0].y - this.dragLast.y
      if (this.dragStart && Math.hypot(points[0].x - this.dragStart.x, points[0].y - this.dragStart.y) > 6) {
        this.dragged = true
        this.opts.onTouch?.()
      }
      this.goal.yaw -= dx * 0.009
      this.goal.pitch = clamp(this.goal.pitch + dy * 0.008, -1.35, 1.35)
      this.dragLast = points[0]
    }
  }

  touchEnd(points: TouchPoint[]) {
    if (points.length === 0) {
      if (!this.dragged && this.dragStart) this.pickAt(this.dragStart)
      this.dragStart = null
      this.dragLast = null
      this.pinchDist = 0
    } else if (points.length === 1) {
      this.dragLast = points[0]
      this.pinchDist = 0
    }
  }

  private pickAt(point: TouchPoint) {
    if (!this.pickable.length) return
    this.ndc.set((point.x / this.width) * 2 - 1, -(point.y / this.height) * 2 + 1)
    this.raycaster.setFromCamera(this.ndc, this.camera)
    const visible = this.pickable.filter((m) => m.parent?.visible !== false && m.visible)
    const hits = this.raycaster.intersectObjects(visible, false)
    const hitId = (hits[0]?.object?.userData?.partId as string | undefined) ?? null
    const next = hitId && hitId === this.selected ? null : hitId
    this.select(next)
    this.opts.onPick?.(this.selected)
  }

  // ---- 渲染循环 ----

  private syncCamera() {
    const cp = Math.cos(this.cam.pitch)
    this.camera.position.set(
      this.target.x + this.cam.dist * cp * Math.sin(this.cam.yaw),
      this.target.y + this.cam.dist * Math.sin(this.cam.pitch),
      this.target.z + this.cam.dist * cp * Math.cos(this.cam.yaw),
    )
    this.camera.lookAt(this.target)
  }

  private tick = () => {
    if (!this.running) return
    this.frameId = this.canvas.requestAnimationFrame(this.tick)
    const now = Date.now()
    const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000)
    this.lastTime = now

    if (this.autoRotate && !this.dragLast && !this.selected) {
      this.goal.yaw += dt * 0.28
    }

    const k = 1 - Math.exp(-dt * 8.5)
    this.cam.yaw += (this.goal.yaw - this.cam.yaw) * k
    this.cam.pitch += (this.goal.pitch - this.cam.pitch) * k
    this.cam.dist += (this.goal.dist - this.cam.dist) * k
    this.target.lerp(this.targetGoal, k)

    if (Math.abs(this.explodeGoal - this.explode) > 0.001) {
      this.explode += (this.explodeGoal - this.explode) * k
      for (const rt of this.parts.values()) {
        rt.part.object.position.copy(rt.part.center).addScaledVector(rt.explodeDir, this.explode)
      }
      if (this.selected) {
        const rt = this.parts.get(this.selected)
        if (rt) this.targetGoal.copy(rt.part.object.position)
      }
    }

    this.syncCamera()
    this.renderer.render(this.scene, this.camera)
  }

  start() {
    if (this.running) return
    this.running = true
    this.lastTime = Date.now()
    this.frameId = this.canvas.requestAnimationFrame(this.tick)
  }

  stop() {
    this.running = false
    if (this.frameId) this.canvas.cancelAnimationFrame(this.frameId)
    this.frameId = 0
  }

  dispose() {
    this.stop()
    this.clearModel()
    this.renderer.dispose()
  }
}
