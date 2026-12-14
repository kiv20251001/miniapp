/**
 * 「3D 细胞结构」标本清单与结构元数据。
 * 涵盖初高中生物学核心微粒与结构：四类细胞（动物、植物、原核蓝细菌、神经元）、
 * 两类病毒（T4 噬菌体、冠状病毒）、两类核酸（DNA 双螺旋、RNA 单链）。
 */

export type Vec3 = [number, number, number]

export type SpecimenCategory = 'cell' | 'virus' | 'nucleic'

export type SpecimenId =
  | 'animal'
  | 'plant'
  | 'bacteria'
  | 'neuron'
  | 'phage'
  | 'coronavirus'
  | 'dna'
  | 'rna'

export const SPECIMEN_ORDER: SpecimenId[] = [
  'animal',
  'plant',
  'bacteria',
  'neuron',
  'phage',
  'coronavirus',
  'dna',
  'rna',
]

export type PartMeta = {
  id: string
  color: string
  /** 是否属于外层包膜/外壳（点击「隐藏外壳」时隐藏） */
  shell?: boolean
  /** 展开时的手动方向偏好；不写则按该部件相对模型中心的径向方向自动飞出 */
  explode?: Vec3
}

export type SpecimenMeta = {
  id: SpecimenId
  category: SpecimenCategory
  color: string
  /** 云存储模型文件名（cloud-storage/cell/ 下） */
  file: string
  /** 是否来自开源 Cell Atelier (MIT) */
  fromCellAtelier?: boolean
  /** 是否支持「隐藏外壳」按钮 */
  hasShell: boolean
  /** 默认镜头角度 [yaw, pitch, dist] */
  camera: [number, number, number]
  parts: PartMeta[]
}

export const SPECIMENS: Record<SpecimenId, SpecimenMeta> = {
  animal: {
    id: 'animal',
    category: 'cell',
    color: '#9865a9',
    file: 'cell/animal-v1.bin',
    fromCellAtelier: true,
    hasShell: true,
    camera: [0.35, 0.42, 3.3],
    parts: [
      { id: 'nucleus', color: '#85519f', explode: [0, 0.45, 0] },
      { id: 'mitochondria', color: '#cc6c52' },
      { id: 'er', color: '#8b69a6' },
      { id: 'golgi', color: '#c87e96' },
      { id: 'ribosomes', color: '#b49ac5' },
      { id: 'centrioles', color: '#c39b45' },
      { id: 'vesicles', color: '#d4b15d' },
      { id: 'fibers', color: '#80abba' },
      { id: 'membrane', color: '#9986ba', shell: true, explode: [0, -0.55, 0] },
    ],
  },
  plant: {
    id: 'plant',
    category: 'cell',
    color: '#6e9447',
    file: 'cell/plant-v1.bin',
    fromCellAtelier: true,
    hasShell: true,
    camera: [0.38, 0.45, 3.35],
    parts: [
      { id: 'chloroplast', color: '#5c8a3d' },
      { id: 'vacuole', color: '#5fa4ad' },
      { id: 'nucleus', color: '#85519f', explode: [0, 0.45, 0] },
      { id: 'mitochondria', color: '#cc6c52' },
      { id: 'er', color: '#8b69a6' },
      { id: 'golgi', color: '#c87e96' },
      { id: 'ribosomes', color: '#b49ac5' },
      { id: 'membrane', color: '#9ec488', shell: true, explode: [0, -0.35, 0] },
      { id: 'wall', color: '#78934b', shell: true, explode: [0, -0.62, 0] },
    ],
  },
  bacteria: {
    id: 'bacteria',
    category: 'cell',
    color: '#378b82',
    file: 'cell/bacteria-v1.bin',
    fromCellAtelier: true,
    hasShell: true,
    camera: [0.35, 0.46, 3.3],
    parts: [
      { id: 'nucleoid', color: '#c89b50', explode: [0, 0.5, 0] },
      { id: 'thylakoids', color: '#378b82' },
      { id: 'ribosomes', color: '#927494' },
      { id: 'cytoplasm', color: '#a8c6ab', explode: [0, -0.25, 0] },
      { id: 'membrane', color: '#8eb88a', shell: true, explode: [0, -0.45, 0] },
      { id: 'wall', color: '#5d8f89', shell: true, explode: [0, -0.65, 0] },
    ],
  },
  neuron: {
    id: 'neuron',
    category: 'cell',
    color: '#6b93a3',
    file: 'cell/neuron-v1.bin',
    fromCellAtelier: true,
    hasShell: true,
    camera: [0.15, 0.52, 3.35],
    parts: [
      { id: 'soma', color: '#a897bf' },
      { id: 'nucleus', color: '#85519f', explode: [0, 0.45, 0] },
      { id: 'dendrites', color: '#9b79ad' },
      { id: 'axon', color: '#bc809f' },
      { id: 'myelin', color: '#7bb2b7' },
      { id: 'terminals', color: '#a777b1' },
      { id: 'membrane', color: '#9986ba', shell: true, explode: [0, -0.45, 0] },
    ],
  },
  phage: {
    id: 'phage',
    category: 'virus',
    color: '#5b8def',
    file: 'cell/phage-v1.bin',
    hasShell: true,
    camera: [0.3, 0.22, 3.35],
    parts: [
      { id: 'capsid', color: '#5b8def', shell: true, explode: [0, 0.55, 0] },
      { id: 'dna', color: '#ff8a4c', explode: [0, 0.35, 0.42] },
      { id: 'collar', color: '#78c6a3', explode: [0, 0.12, 0] },
      { id: 'sheath', color: '#63b3ed', explode: [-0.36, -0.05, 0] },
      { id: 'tailTube', color: '#a78bfa', explode: [0.36, -0.05, 0] },
      { id: 'baseplate', color: '#4db6ac', explode: [0, -0.35, 0] },
      { id: 'fibers', color: '#52b788', explode: [0, -0.58, 0] },
    ],
  },
  coronavirus: {
    id: 'coronavirus',
    category: 'virus',
    color: '#ef6351',
    file: 'cell/coronavirus-v1.bin',
    hasShell: true,
    camera: [0.45, 0.28, 3.25],
    parts: [
      { id: 'spike', color: '#ef6351', explode: [0, 0.52, 0] },
      { id: 'envelope', color: '#7ea8be', shell: true, explode: [-0.45, 0, -0.3] },
      { id: 'membrane', color: '#f3b755', explode: [0.48, -0.2, 0] },
      { id: 'nucleocapsid', color: '#9c78c8', explode: [0, 0.15, 0.42] },
      { id: 'rna', color: '#4cc9b0', explode: [0, -0.2, 0.52] },
    ],
  },
  dna: {
    id: 'dna',
    category: 'nucleic',
    color: '#f27d42',
    file: 'cell/dna-v1.bin',
    hasShell: false,
    camera: [0.25, 0.15, 3.35],
    parts: [
      { id: 'phosphate', color: '#f27d42', explode: [0, 0.42, 0] },
      { id: 'deoxyribose', color: '#45b7aa', explode: [0, -0.42, 0] },
      { id: 'baseA', color: '#ef5350', explode: [-0.45, 0.15, 0] },
      { id: 'baseT', color: '#ffa726', explode: [0.45, 0.15, 0] },
      { id: 'baseG', color: '#42a5f5', explode: [-0.45, -0.15, 0] },
      { id: 'baseC', color: '#66bb6a', explode: [0.45, -0.15, 0] },
      { id: 'hbonds', color: '#9aa8bc', explode: [0, 0, 0.48] },
    ],
  },
  rna: {
    id: 'rna',
    category: 'nucleic',
    color: '#ab47bc',
    file: 'cell/rna-v1.bin',
    hasShell: false,
    camera: [0.2, 0.18, 3.35],
    parts: [
      { id: 'phosphate', color: '#ab47bc', explode: [0, 0.42, 0] },
      { id: 'ribose', color: '#26a69a', explode: [0, -0.42, 0] },
      { id: 'baseA', color: '#ef5350', explode: [-0.45, 0.15, 0] },
      { id: 'baseU', color: '#ffca28', explode: [0.45, 0.15, 0] },
      { id: 'baseG', color: '#42a5f5', explode: [-0.45, -0.15, 0] },
      { id: 'baseC', color: '#66bb6a', explode: [0.45, -0.15, 0] },
      { id: 'hairpin', color: '#9aa8bc', explode: [0, 0, 0.48] },
    ],
  },
}
