/**
 * 「3D 细胞结构」中英文生物学知识点讲解、对照记忆表与首次操作引导。
 * 结合人教版初中生物与高中生物（必修1《分子与细胞》、必修2《遗传与进化》）核心知识点原创编写。
 */
import type { SpecimenCategory, SpecimenId } from './specimens'

export type Text = { zh: string; en: string }
export const pick = (text: Text, en: boolean) => (en ? text.en : text.zh)

export const CATEGORY_NAMES: Record<SpecimenCategory, Text> = {
  cell: { zh: '细胞', en: 'Cells' },
  virus: { zh: '病毒', en: 'Viruses' },
  nucleic: { zh: 'DNA / RNA', en: 'DNA / RNA' },
}

export type SpecimenLesson = {
  name: Text
  kind: Text
  size: Text
  summary: Text
  examTip: Text
  funFact: Text
}

export const SPECIMEN_LESSONS: Record<SpecimenId, SpecimenLesson> = {
  animal: {
    name: { zh: '动物细胞', en: 'Animal Cell' },
    kind: { zh: '真核细胞 · 异养', en: 'Eukaryote · Animal' },
    size: { zh: '10–30 微米', en: '10–30 μm' },
    summary: {
      zh: '没有细胞壁、叶绿体和大液泡，外层是柔韧的细胞膜，内部由细胞核指挥，线粒体、内质网、高尔基体等细胞器分工协作完成生命活动。',
      en: 'Lacks a cell wall, chloroplasts, and a large central vacuole. Enclosed by a flexible plasma membrane, with a nucleus and specialized organelles working together.',
    },
    examTip: {
      zh: '初高中必考：动物细胞和低等植物细胞含有「中心体」，参与有丝分裂时纺锤体的形成；动物细胞没有细胞壁，在清水中会吸水涨破。',
      en: 'Key point: Animal cells have centrioles for spindle formation during mitosis, and without a cell wall they swell and burst in pure water.',
    },
    funFact: {
      zh: '成年人体内大约有 37 万亿个细胞，它们每秒钟都在默默协作，组成正在看屏幕的你。',
      en: 'An adult human body has about 37 trillion cells cooperating every second.',
    },
  },
  plant: {
    name: { zh: '植物细胞', en: 'Plant Cell' },
    kind: { zh: '真核细胞 · 自养', en: 'Eukaryote · Plant' },
    size: { zh: '20–100 微米', en: '20–100 μm' },
    summary: {
      zh: '以成熟叶肉细胞为例：最外层有坚韧的细胞壁支撑，中央大液泡储存细胞液并维持膨压，叶绿体负责把阳光变成有机物。',
      en: 'Shown as a mature leaf mesophyll cell: protected by a cellulose cell wall, with a large central vacuole and chloroplasts for photosynthesis.',
    },
    examTip: {
      zh: '易错提醒：并不是所有植物细胞都有叶绿体（比如根尖细胞就没有）；也不是所有植物细胞都有大液泡（如分生区幼嫩细胞）。',
      en: 'Common trap: Not every plant cell has chloroplasts (root tip cells lack them) or a large vacuole (young meristem cells).',
    },
    funFact: {
      zh: '植物能笔直地站立不倒，靠的正是细胞壁和充满水分的中央液泡共同撑起的「膨压」。',
      en: 'Plants stand upright thanks to turgor pressure from water-filled vacuoles pushing against rigid cell walls.',
    },
  },
  bacteria: {
    name: { zh: '蓝细菌', en: 'Cyanobacterium' },
    kind: { zh: '原核细胞 · 细菌', en: 'Prokaryote · Bacterium' },
    size: { zh: '1–10 微米', en: '1–10 μm' },
    summary: {
      zh: '典型的原核生物，没有核膜包被的细胞核，遗传物质环状 DNA 集中在「拟核」区；细胞器只有核糖体这一种。',
      en: 'A classic prokaryote with no membrane-bound nucleus: circular DNA gathers in the nucleoid, and ribosomes are its only organelles.',
    },
    examTip: {
      zh: '高中高频考点：蓝细菌没有叶绿体，但含有藻蓝素、叶绿素和光合片层（类囊体），所以依然能进行光合作用，属于自养生物！',
      en: 'Key point: Cyanobacteria lack chloroplasts yet still photosynthesize using chlorophyll, phycocyanin, and internal thylakoid membranes.',
    },
    funFact: {
      zh: '大约 24 亿年前，正是蓝细菌持续放出氧气，改变了地球大气，才让后来的动植物得以出现。',
      en: 'Around 2.4 billion years ago, cyanobacteria filled Earth’s atmosphere with oxygen, enabling complex life.',
    },
  },
  neuron: {
    name: { zh: '神经元', en: 'Neuron' },
    kind: { zh: '特化动物细胞 · 神经', en: 'Specialized Animal Cell' },
    size: { zh: '轴突最长超 1 米', en: 'Axon up to >1 m' },
    summary: {
      zh: '神经系统结构与功能的基本单位，由胞体、多条短而分支的树突和一条细长的轴突组成，专门负责接收、整合和传导神经冲动。',
      en: 'The basic signaling unit of the nervous system, built from a cell body (soma), branched dendrites, and a long axon for electrical impulses.',
    },
    examTip: {
      zh: '传导方向：兴奋在单个神经元上通常由「树突 → 胞体 → 轴突 → 轴突末梢」传导；髓鞘包裹可显著加快神经冲动的跳跃传导速度。',
      en: 'Signal path: impulses usually travel dendrite → soma → axon → terminals. Myelin sheaths speed up conduction via saltatory jumping.',
    },
    funFact: {
      zh: '人脑里大约有 860 亿个神经元，神经信号最快能以每秒 120 米的速度飞奔，比高铁还快！',
      en: 'The human brain holds ~86 billion neurons, firing impulses up to 120 meters per second!',
    },
  },
  phage: {
    name: { zh: 'T4 噬菌体', en: 'Bacteriophage T4' },
    kind: { zh: 'DNA 病毒 · 专门寄生细菌', en: 'DNA Virus · Infects Bacteria' },
    size: { zh: '约 200 纳米', en: '~200 nm' },
    summary: {
      zh: '没有细胞结构！由蛋白质外壳和内部双链 DNA 组成，外形像一艘微型登月舱，专门侵染大肠杆菌。',
      en: 'Acellular! Built from a protein shell and double-stranded DNA inside, shaped like a tiny lunar lander that infects E. coli.',
    },
    examTip: {
      zh: '高中经典实验（赫尔希和蔡斯）：用 ³²P 标记 DNA、³⁵S 标记蛋白质外壳，证明了噬菌体侵染细菌时只有 DNA 进入细菌，证明 DNA 是遗传物质。',
      en: 'Hershey-Chase classic: ³²P-labeled DNA enters the bacterium while ³⁵S-labeled protein stays outside, proving DNA is the genetic material.',
    },
    funFact: {
      zh: '噬菌体是地球上数量最多的生物实体，估计有 10³¹ 个——比全宇宙已知恒星还多得多。',
      en: 'Bacteriophages are the most abundant biological entities on Earth—estimated at 10³¹!',
    },
  },
  coronavirus: {
    name: { zh: '冠状病毒', en: 'Coronavirus' },
    kind: { zh: 'RNA 病毒 · 有包膜', en: 'Enveloped RNA Virus' },
    size: { zh: '80–120 纳米', en: '80–120 nm' },
    summary: {
      zh: '没有细胞结构，外层是脂质包膜，表面插满像王冠一样的刺突蛋白（S 蛋白），核心包裹着一条单链 RNA 遗传物质。',
      en: 'Acellular virus with a lipid envelope studded with crown-like Spike proteins, enclosing a single-stranded RNA genome inside.',
    },
    examTip: {
      zh: '病毒共性：必须寄生在活细胞内才能增殖，不能用普通培养基独立培养；单链 RNA 结构不如双链 DNA 稳定，因此更容易发生变异。',
      en: 'Key point: Viruses must replicate inside living host cells. Single-stranded RNA mutates more readily than double-stranded DNA.',
    },
    funFact: {
      zh: '肥皂和酒精能破坏病毒外层的脂质包膜，就像洗掉盘子上的油一样，让包膜病毒迅速失活。',
      en: 'Soap and alcohol dissolve the outer lipid envelope just like grease on a plate, inactivating enveloped viruses.',
    },
  },
  dna: {
    name: { zh: 'DNA 双螺旋', en: 'DNA Double Helix' },
    kind: { zh: '脱氧核糖核酸 · 双链', en: 'Deoxyribonucleic Acid · Double Strand' },
    size: { zh: '螺旋直径约 2 纳米', en: 'Helix diameter ~2 nm' },
    summary: {
      zh: '由两条反向平行的脱氧核苷酸长链盘旋成规则双螺旋：外侧是磷酸和脱氧核糖交替连接的基本骨架，内侧是互补配对的碱基对。',
      en: 'Two antiparallel polynucleotide strands wound into a double helix: outer sugar-phosphate backbones with complementary base pairs inside.',
    },
    examTip: {
      zh: '碱基互补配对原则：A（腺嘌呤）一定配 T（胸腺嘧啶），之间有 2 个氢键；G（鸟嘌呤）一定配 C（胞嘧啶），之间有 3 个氢键。G-C 比例越高，DNA 越稳定！',
      en: 'Base pairing rule: A pairs with T via 2 hydrogen bonds; G pairs with C via 3 hydrogen bonds. Higher G-C content means higher thermal stability.',
    },
    funFact: {
      zh: '把人体单个细胞里的 DNA 拉直，长度约 2 米；把全身细胞的 DNA 首尾相连，能在地球和太阳之间往返几十次！',
      en: 'Stretched out, one human cell holds ~2 meters of DNA; all your cells combined would reach the Sun and back dozens of times!',
    },
  },
  rna: {
    name: { zh: 'RNA 单链', en: 'RNA Single Strand' },
    kind: { zh: '核糖核酸 · 单链折叠', en: 'Ribonucleic Acid · Single Strand' },
    size: { zh: '链宽约 1 纳米', en: 'Strand width ~1 nm' },
    summary: {
      zh: '通常为单链结构，由核糖核苷酸连接而成，可通过链内局部碱基互补配对折叠出「发卡」茎环等立体构象（如 tRNA、rRNA）。',
      en: 'Typically single-stranded ribonucleotide chain that can fold into local stem-loop ("hairpin") structures via intra-strand base pairing.',
    },
    examTip: {
      zh: 'DNA 与 RNA 三大区别：RNA 五碳糖是「核糖」（DNA 是脱氧核糖）；RNA 特有碱基是「U 尿嘧啶」（取代 T）；RNA 通常是单链，主要分布在细胞质中。',
      en: 'Three key differences from DNA: ribose sugar (not deoxyribose), Uracil (U) instead of Thymine (T), and usually single-stranded in the cytoplasm.',
    },
    funFact: {
      zh: '信使 RNA（mRNA）就像从细胞核「档案馆」抄出来的施工图纸，送到核糖体就能按图造出蛋白质！',
      en: 'Messenger RNA (mRNA) acts like a working blueprint copied from the nucleus archive and delivered to ribosomes to build proteins.',
    },
  },
}

export type PartLesson = {
  name: Text
  tag: Text
  fn: Text
  structure: Text
  tip: Text
}

const COMMON_PARTS: Record<string, PartLesson> = {
  nucleus: {
    name: { zh: '细胞核', en: 'Nucleus' },
    tag: { zh: '双层核膜 · 遗传控制中心', en: 'Double Membrane · Control Center' },
    fn: { zh: '储存遗传物质 DNA，控制细胞的代谢和遗传。', en: 'Stores DNA and controls cellular metabolism and heredity.' },
    structure: { zh: '由双层核膜（带核孔）、染色质和核仁组成。核仁与核糖体的形成有关。', en: 'Double nuclear envelope with pores, chromatin, and a dense nucleolus that helps assemble ribosomes.' },
    tip: { zh: '记忆口诀：细胞核是「遗传信息库」和「总指挥部」。', en: 'Analogy: the cell’s genetic library and command headquarters.' },
  },
  mitochondria: {
    name: { zh: '线粒体', en: 'Mitochondrion' },
    tag: { zh: '双层膜 · 动力车间', en: 'Double Membrane · Powerhouse' },
    fn: { zh: '有氧呼吸的主要场所，把有机物中的化学能转化为生命活动直接使用的 ATP。', en: 'Main site of aerobic respiration, converting chemical energy into ATP.' },
    structure: { zh: '双层膜结构，内膜向内折叠形成「嵴」，大大增大了酶附着的面积；内部含少量 DNA。', en: 'Double membrane whose inner folds (cristae) expand surface area; also carries its own small DNA.' },
    tip: { zh: '考点：心肌细胞、飞翔鸟类胸肌细胞代谢旺盛，线粒体数量特别多！', en: 'Exam tip: Energy-hungry cells like heart muscle cells are packed with mitochondria.' },
  },
  er: {
    name: { zh: '内质网', en: 'Endoplasmic Reticulum' },
    tag: { zh: '单层膜 · 加工车间', en: 'Single Membrane · Workshop' },
    fn: { zh: '蛋白质等大分子的合成、加工场所和运输通道；光面内质网还负责合成脂质。', en: 'Synthesizes, folds, and transports proteins (rough ER) and builds lipids (smooth ER).' },
    structure: { zh: '由单层膜围成的片层囊腔和管状网络，直接与核膜外层相连。', en: 'Interconnected single-membrane sheets and tubules continuous with the nuclear envelope.' },
    tip: { zh: '粗面内质网上附着大量核糖体，负责合成「分泌蛋白」（如抗体、消化酶）。', en: 'Rough ER is studded with ribosomes that make secreted proteins like antibodies and enzymes.' },
  },
  golgi: {
    name: { zh: '高尔基体', en: 'Golgi Apparatus' },
    tag: { zh: '单层膜 · 快递分拣站', en: 'Single Membrane · Sorting Hub' },
    fn: { zh: '对来自内质网的蛋白质进行加工、分类、包装，并用囊泡「发货」到目的地。', en: 'Modifies, sorts, and packages proteins into vesicles for delivery.' },
    structure: { zh: '由多层扁平膜囊堆叠而成，周围分布着出芽形成的运输囊泡。', en: 'Stacks of flattened membrane sacs surrounded by transport vesicles.' },
    tip: { zh: '动植物差异：高尔基体在植物细胞中还参与「细胞壁」的形成！', en: 'In plant cells, the Golgi also builds polysaccharides for the cell wall.' },
  },
  membrane: {
    name: { zh: '细胞膜', en: 'Plasma Membrane' },
    tag: { zh: '磷脂双分子层 · 边界', en: 'Phospholipid Bilayer · Boundary' },
    fn: { zh: '将细胞与外界分隔，选择性控制物质进出细胞，并进行细胞间信息交流。', en: 'Separates the cell from its environment, selectively controls transport, and relays signals.' },
    structure: { zh: '流动镶嵌模型：以磷脂双分子层为基本支架，蛋白质镶嵌、贯穿或覆盖其中。', en: 'Fluid mosaic model: a phospholipid bilayer studded with embedded and surface proteins.' },
    tip: { zh: '特点：结构上具有「一定的流动性」，功能上具有「选择透过性」。', en: 'Structural trait: fluidity. Functional trait: selective permeability.' },
  },
  ribosomes: {
    name: { zh: '核糖体', en: 'Ribosome' },
    tag: { zh: '无膜细胞器 · 蛋白质机器', en: 'Membraneless · Protein Factory' },
    fn: { zh: '根据 mRNA 上的密码子序列，把氨基酸脱水缩合组装成蛋白质。', en: 'Reads mRNA codons and links amino acids into polypeptide chains.' },
    structure: { zh: '没有膜包被，由 rRNA 和蛋白质构成大小两个亚基，是真核与原核细胞共有的细胞器。', en: 'No membrane; made of rRNA and proteins. Present in both eukaryotes and prokaryotes.' },
    tip: { zh: '必记：原核细胞和真核细胞「唯一共有」的细胞器就是核糖体！', en: 'Must know: Ribosomes are the only organelle shared by all prokaryotes and eukaryotes.' },
  },
  centrioles: {
    name: { zh: '中心粒 / 中心体', en: 'Centrioles / Centrosome' },
    tag: { zh: '无膜细胞器 · 分裂助手', en: 'Membraneless · Division Helper' },
    fn: { zh: '在细胞有丝分裂时发出星射线形成纺锤体，牵引染色体平均分配到两个子细胞。', en: 'Organizes spindle fibers during mitosis to pull chromosomes evenly apart.' },
    structure: { zh: '由两个互相垂直排列的中心粒及周围物质组成，不含膜结构。', en: 'A pair of perpendicular microtubule cylinders with no surrounding membrane.' },
    tip: { zh: '分布：存在于「动物细胞和低等植物细胞」中，高等植物细胞没有中心体。', en: 'Found in animal and lower plant cells; absent in higher flowering plants.' },
  },
  vesicles: {
    name: { zh: '囊泡 / 溶酶体', en: 'Vesicles / Lysosome' },
    tag: { zh: '单层膜 · 运输与消化', en: 'Single Membrane · Transport' },
    fn: { zh: '囊泡负责胞内货物运输；溶酶体内含多种水解酶，能分解衰老损伤的细胞器和吞噬的病菌。', en: 'Vesicles shuttle cargo; lysosomes carry digestive enzymes to recycle waste and destroy invaders.' },
    structure: { zh: '由单层膜围成的球形小囊，常在内质网、高尔基体和细胞膜之间穿梭。', en: 'Small single-membrane spheres shuttling between ER, Golgi, and plasma membrane.' },
    tip: { zh: '比喻：囊泡是「快递包裹」，溶酶体是「消化车间 / 回收站」。', en: 'Analogy: vesicles are delivery parcels; lysosomes are recycling centers.' },
  },
  fibers: {
    name: { zh: '细胞骨架', en: 'Cytoskeleton' },
    tag: { zh: '蛋白纤维网 · 钢筋支架', en: 'Protein Network · Scaffold' },
    fn: { zh: '维持细胞形态、锚定并支撑各种细胞器，也是细胞内囊泡运输的「轨道」。', en: 'Maintains cell shape, anchors organelles, and acts as tracks for vesicle transport.' },
    structure: { zh: '由微管、微丝和中间纤维等蛋白质纤维交织而成的网架结构。', en: 'A dynamic mesh of protein filaments: microtubules, microfilaments, and intermediate filaments.' },
    tip: { zh: '易错：细胞骨架是「蛋白质」纤维，不是纤维素（细胞壁才是纤维素）！', en: 'Note: Built from protein fibers, not cellulose (cellulose is in plant cell walls).' },
  },
  wall: {
    name: { zh: '细胞壁', en: 'Cell Wall' },
    tag: { zh: '全透性外壳 · 支持保护', en: 'Permeable Shell · Support' },
    fn: { zh: '对细胞起支持和保护作用，防止植物细胞在低渗溶液中吸水涨破。', en: 'Provides mechanical support and prevents osmotic bursting.' },
    structure: { zh: '植物细胞壁主要成分是「纤维素和果胶」；细菌细胞壁主要成分是「肽聚糖」。', en: 'Plant walls are mainly cellulose and pectin; bacterial walls contain peptidoglycan.' },
    tip: { zh: '考点：细胞壁是「全透性」的，控制物质进出的关卡是里面的细胞膜。', en: 'Exam tip: The cell wall is fully permeable; selective control happens at the plasma membrane.' },
  },
  chloroplast: {
    name: { zh: '叶绿体', en: 'Chloroplast' },
    tag: { zh: '双层膜 · 养料制造车间', en: 'Double Membrane · Solar Factory' },
    fn: { zh: '绿色植物进行光合作用的场所，利用光能把二氧化碳和水合成有机物并释放氧气。', en: 'Site of photosynthesis: converts light, CO₂, and water into sugars and oxygen.' },
    structure: { zh: '双层膜包被，内部由类囊体堆叠成「基粒」（光反应场所），周围是叶绿体基质（暗反应场所），含少量 DNA。', en: 'Double membrane enclosing stacked thylakoid grana (light reactions) and stroma (Calvin cycle), plus its own DNA.' },
    tip: { zh: '记忆：叶绿体是「养料制造车间」和「能量转换站」。', en: 'Analogy: the plant cell’s solar-powered food factory.' },
  },
  vacuole: {
    name: { zh: '中央液泡', en: 'Central Vacuole' },
    tag: { zh: '单层膜 · 储水与调节', en: 'Single Membrane · Storage' },
    fn: { zh: '储存糖类、无机盐、色素和蛋白质等细胞液，调节植物细胞内的环境并维持细胞坚挺。', en: 'Stores water, sugars, ions, and pigments, maintaining turgor pressure.' },
    structure: { zh: '由单层液泡膜包被的大型囊腔，在成熟植物细胞中可占体积的 90% 左右。', en: 'A large single-membrane sac occupying up to 90% of a mature plant cell.' },
    tip: { zh: '生活联系：西瓜的甜汁、花瓣的紫红色（花青素）都藏在液泡的细胞液里！', en: 'Fun link: Watermelon juice and red-purple flower pigments live inside the vacuole.' },
  },
  nucleoid: {
    name: { zh: '拟核', en: 'Nucleoid' },
    tag: { zh: '无核膜 · 环状 DNA 区', en: 'No Membrane · Circular DNA' },
    fn: { zh: '储存原核生物的主要遗传信息，指导细菌生长与繁殖。', en: 'Holds the prokaryote’s main circular DNA genome.' },
    structure: { zh: '没有核膜包裹，是一条大型环状裸露 DNA 分子（不与蛋白质结合成染色体）。', en: 'An unbounded region containing a naked circular DNA molecule without histones.' },
    tip: { zh: '区别真原核最根本的依据：有没有「以核膜为界限的细胞核」。', en: 'Defining trait: Presence or absence of a membrane-bound nucleus separates eukaryotes from prokaryotes.' },
  },
  thylakoids: {
    name: { zh: '类囊体 / 光合片层', en: 'Thylakoids' },
    tag: { zh: '光合膜系统 · 无叶绿体', en: 'Photosynthetic Membranes' },
    fn: { zh: '承载叶绿素和藻蓝素，直接进行光合作用的光反应阶段。', en: 'Carries chlorophyll and phycocyanin to drive the light reactions of photosynthesis.' },
    structure: { zh: '蓝细菌细胞内呈同心环或弧形排列的光合膜片层，直接位于细胞质中，不被叶绿体包裹。', en: 'Concentric photosynthetic membrane layers directly inside the cytoplasm, not enclosed in a chloroplast.' },
    tip: { zh: '高频辨析：有叶绿体一定能光合作用，但能光合作用不一定有叶绿体（如蓝细菌）！', en: 'Key distinction: Cyanobacteria photosynthesize without chloroplasts using these membranes.' },
  },
  cytoplasm: {
    name: { zh: '细胞质', en: 'Cytoplasm' },
    tag: { zh: '代谢主场所', en: 'Metabolic Matrix' },
    fn: { zh: '含水、无机盐、多种酶和代谢中间产物，是细胞新陈代谢的主要场所。', en: 'Gel-like solution rich in water, ions, and enzymes where most metabolic reactions occur.' },
    structure: { zh: '位于细胞膜以内，在原核细胞中只悬浮着核糖体和拟核，没有线粒体、叶绿体等有膜细胞器。', en: 'Fills the interior inside the plasma membrane; in prokaryotes it holds ribosomes and the nucleoid.' },
    tip: { zh: '细胞质基质是细胞呼吸第一阶段（糖酵解）的共同场所。', en: 'Glycolysis—the first step of cellular respiration—takes place right in the cytosol.' },
  },
  soma: {
    name: { zh: '胞体', en: 'Soma (Cell Body)' },
    tag: { zh: '代谢与整合中心', en: 'Metabolic & Integration Center' },
    fn: { zh: '维持神经元的营养代谢，并把各个树突传来的电信号汇总整合。', en: 'Sustains cell metabolism and integrates incoming signals from dendrites.' },
    structure: { zh: '神经元膨大的主体部分，内部含细胞核、线粒体及丰富的核糖体（尼氏体）。', en: 'The expanded core housing the nucleus, mitochondria, and abundant ribosomes.' },
    tip: { zh: '神经元的胞体主要集中在中枢神经系统的「灰质」里。', en: 'Neuron somas cluster in the gray matter of the brain and spinal cord.' },
  },
  dendrites: {
    name: { zh: '树突', en: 'Dendrites' },
    tag: { zh: '信号接收天线', en: 'Signal Receivers' },
    fn: { zh: '像树枝一样广泛伸展，专门接收来自其他神经元传来的神经递质信号。', en: 'Branch out widely to receive chemical and electrical signals from neighboring neurons.' },
    structure: { zh: '数量多、较短且呈多级分支状突起，大大增加了接收信号的表面积。', en: 'Multiple short, branching extensions maximizing surface area for synapses.' },
    tip: { zh: '口诀：树突「短而多，收信号」；轴突「长而单，传出去」。', en: 'Mnemonic: Dendrites are many & short (receive); axons are long & single (send).' },
  },
  axon: {
    name: { zh: '轴突', en: 'Axon' },
    tag: { zh: '长距离信号电缆', en: 'Long-Distance Cable' },
    fn: { zh: '把胞体整合后的动作电位（电信号）快速、长距离地传导到轴突末梢。', en: 'Conducts action potentials over long distances away from the soma.' },
    structure: { zh: '通常每个神经元只有一条，细长均匀，外层常被髓鞘包裹形成神经纤维。', en: 'A single slender fiber, often wrapped in myelin to form a nerve fiber.' },
    tip: { zh: '电信号在神经纤维上以「局部电流」形式传导，速度极快。', en: 'Impulses travel along axons as rapid waves of electrical depolarization.' },
  },
  myelin: {
    name: { zh: '髓鞘', en: 'Myelin Sheath' },
    tag: { zh: '绝缘加速套', en: 'Insulating Accelerator' },
    fn: { zh: '像电线的绝缘皮一样包裹轴突，使神经冲动在节间「跳跃传导」，速度提升数十倍。', en: 'Insulates the axon so impulses jump from node to node, boosting speed dramatically.' },
    structure: { zh: '由神经胶质细胞反复缠绕形成的多层脂质膜，分段包裹，节间留有「郎飞结」。', en: 'Segmented lipid wrappings made by glial cells, separated by tiny gaps (nodes of Ranvier).' },
    tip: { zh: '大脑的「白质」之所以发白，就是因为富含脂质的髓鞘！', en: 'Brain white matter looks white because of lipid-rich myelin sheaths.' },
  },
  terminals: {
    name: { zh: '轴突末梢', en: 'Axon Terminals' },
    tag: { zh: '突触信号发射站', en: 'Synaptic Transmitters' },
    fn: { zh: '电信号到达后释放「神经递质」，跨过突触间隙把信息传递给下一个神经元或肌肉。', en: 'Release neurotransmitters across the synapse to pass messages to the next cell.' },
    structure: { zh: '轴突远端分出的细小分支，末端膨大成「突触小体」，内含大量突触小泡。', en: 'Branched endings tipped with synaptic knobs packed with neurotransmitter vesicles.' },
    tip: { zh: '重要考点：兴奋在突触处是「单向传递」的（电信号 → 化学信号 → 电信号）。', en: 'Exam tip: Synaptic transmission is strictly one-way: electrical → chemical → electrical.' },
  },
  // ---- 病毒 ----
  capsid: {
    name: { zh: '蛋白质衣壳（头部）', en: 'Protein Capsid (Head)' },
    tag: { zh: '二十面体外壳 · 保护层', en: 'Icosahedral Shell · Armor' },
    fn: { zh: '像坚固的装甲胶囊一样保护内部的双链 DNA 遗传物质。', en: 'Protects the tightly packed double-stranded DNA genome inside.' },
    structure: { zh: '由许多蛋白质亚基拼成的拉长二十面体结构，不含磷脂膜。', en: 'An elongated icosahedral shell assembled from repeating protein subunits.' },
    tip: { zh: '赫尔希-蔡斯实验中，蛋白质外壳含硫（S）几乎不含磷（P），所以用 ³⁵S 标记它！', en: 'In Hershey-Chase, the protein capsid contains sulfur (³⁵S) and stays outside the bacterium.' },
  },
  dna: {
    name: { zh: '双链 DNA', en: 'Double-Stranded DNA' },
    tag: { zh: '病毒遗传物质', en: 'Viral Genome' },
    fn: { zh: '注入大肠杆菌后，接管细菌的原料和核糖体，按 DNA 指令批量组装新一代噬菌体。', en: 'Injected into the bacterium to hijack its ribosomes and mass-produce new phages.' },
    structure: { zh: '高度折叠盘绕在衣壳头部内的线状双链 DNA 分子。', en: 'A tightly coiled linear double-stranded DNA molecule inside the capsid.' },
    tip: { zh: '考点：子代噬菌体的蛋白质和 DNA 原料全部来自宿主「细菌」，模板来自亲代噬菌体 DNA！', en: 'Key exam point: Building blocks come from the host bacterium; the template comes from phage DNA.' },
  },
  collar: {
    name: { zh: '颈环', en: 'Collar' },
    tag: { zh: '头部与尾部连接件', en: 'Head-Tail Connector' },
    fn: { zh: '稳固连接二十面体头部与尾鞘，作为 DNA 向下注入的门户。', en: 'Links the capsid head to the tail sheath and serves as the DNA exit portal.' },
    structure: { zh: '位于衣壳底部与尾鞘顶端的环状蛋白质结构。', en: 'A protein ring positioned between the capsid and the contractile sheath.' },
    tip: { zh: '注入 DNA 时，头部和颈环都留在细菌细胞外面。', en: 'During injection, the head and collar remain outside the bacterial cell.' },
  },
  sheath: {
    name: { zh: '可收缩尾鞘', en: 'Contractile Tail Sheath' },
    tag: { zh: '微型弹簧注射器', en: 'Spring-Loaded Injector' },
    fn: { zh: '着陆后像弹簧一样猛然收缩，推动内部尾管刺穿细菌细胞壁。', en: 'Contracts like a loaded spring upon landing, driving the inner tube through the cell wall.' },
    structure: { zh: '由蛋白质亚基螺旋排列形成的套筒，包在尾管外侧。', en: 'A helical protein sleeve wrapped around the central tail tube.' },
    tip: { zh: '这是自然界最精巧的纳米机械装置之一！', en: 'One of nature’s most ingenious nanoscale mechanical injectors!' },
  },
  tailTube: {
    name: { zh: '中心尾管', en: 'Central Tail Tube' },
    tag: { zh: 'DNA 注入针头', en: 'DNA Injection Needle' },
    fn: { zh: '刺穿细菌包膜后，作为中空管道把头部的 DNA 精准注入细菌内部。', en: 'Pierces the bacterial envelope to channel viral DNA into the host cytoplasm.' },
    structure: { zh: '藏在尾鞘内部的细长中空蛋白质管。', en: 'A slender hollow protein core hidden inside the tail sheath.' },
    tip: { zh: '展开模型或隐藏外壳，就能清楚看到藏在尾鞘里面的尾管。', en: 'Use Explode to clearly see the hollow tail tube inside the sheath.' },
  },
  baseplate: {
    name: { zh: '六边形基板', en: 'Hexagonal Baseplate' },
    tag: { zh: '着陆触发器', en: 'Landing Trigger' },
    fn: { zh: '感受尾纤维结合信号，用底部尾刺锚定细菌表面，并触发尾鞘收缩。', en: 'Detects host binding, anchors with short tail pins, and triggers sheath contraction.' },
    structure: { zh: '尾部底端的六角形蛋白盘，下缘带短尾刺和溶菌酶。', en: 'A hexagonal protein hub at the tail base fitted with short pins and lysozyme.' },
    tip: { zh: '基板自带的溶菌酶能局部溶解细菌细胞壁，帮尾管顺利进入。', en: 'Built-in lysozyme digests a tiny opening in the bacterial wall for entry.' },
  },
  spike: {
    name: { zh: '刺突蛋白（S 蛋白）', en: 'Spike Protein (S)' },
    tag: { zh: '入侵钥匙 · 王冠外观', en: 'Entry Key · Crown Shape' },
    fn: { zh: '像一把钥匙，精准识别并结合宿主细胞表面受体（如 ACE2），打开进入细胞的门。', en: 'Acts like a molecular key binding host receptors (such as ACE2) to enter the cell.' },
    structure: { zh: '插在包膜外表面的棒状三聚体糖蛋白，在电镜下呈日冕/王冠花纹，冠状病毒因此得名。', en: 'Club-shaped trimeric glycoproteins forming a crown-like halo under electron microscopy.' },
    tip: { zh: '疫苗原理：许多疫苗就是让免疫系统提前记住「刺突蛋白」的长相，从而产生中和抗体！', en: 'Vaccine link: Vaccines train our immune system to recognize Spike proteins and block infection.' },
  },
  envelope: {
    name: { zh: '脂质包膜', en: 'Lipid Envelope' },
    tag: { zh: '双层脂质外壳', en: 'Lipid Bilayer Shell' },
    fn: { zh: '包裹并保护内部核酸，并帮助病毒与宿主细胞膜融合。', en: 'Protects the inner genome and fuses with the host cell membrane during entry.' },
    structure: { zh: '病毒从宿主细胞出芽释放时顺手「借来」的磷脂双分子层外壳。', en: 'A phospholipid bilayer acquired from the host cell membrane during budding.' },
    tip: { zh: '防护知识：75% 酒精和肥皂水能溶解这层脂质膜，所以勤洗手非常有效！', en: 'Hygiene science: Soap and 75% alcohol dissolve this lipid shell, inactivating the virus.' },
  },
  nucleocapsid: {
    name: { zh: '核衣壳蛋白（N 蛋白）', en: 'Nucleocapsid (N Protein)' },
    tag: { zh: '核酸护卫', en: 'Genome Protector' },
    fn: { zh: '紧密结合在单链 RNA 上，帮 RNA 盘绕成稳定的螺旋结构并协助复制。', en: 'Binds tightly along the single-stranded RNA to package, protect, and aid replication.' },
    structure: { zh: '一串串珠状排列的蛋白质，缠绕着内部的单链 RNA 形成螺旋核衣壳。', en: 'Bead-like protein units coiling around the RNA strand into a helical core.' },
    tip: { zh: '抗原检测试纸常常就是检测这个含量最丰富的 N 蛋白。', en: 'Rapid antigen tests commonly detect this abundant N protein.' },
  },
  rna: {
    name: { zh: '单链 RNA', en: 'Single-Stranded RNA' },
    tag: { zh: '病毒遗传物质', en: 'Viral RNA Genome' },
    fn: { zh: '携带病毒全部遗传指令，进入宿主细胞后可直接充当 mRNA 翻译出病毒蛋白。', en: 'Carries all viral genetic instructions and can be translated directly into viral proteins.' },
    structure: { zh: '一条很长的单链核糖核酸分子，被核衣壳蛋白包裹在病毒核心。', en: 'A long single-stranded RNA molecule coiled inside the viral core.' },
    tip: { zh: '考点：任何一种病毒「只含 DNA 或只含 RNA 中的一种」，不可能同时含两种核酸！', en: 'Exam rule: Every virus contains either DNA or RNA—never both!' },
  },
  // ---- DNA / RNA ----
  phosphate: {
    name: { zh: '磷酸基团（骨架）', en: 'Phosphate Backbone' },
    tag: { zh: '基本骨架 · 带负电', en: 'Outer Backbone' },
    fn: { zh: '与五碳糖通过磷酸二酯键交替连接，构成核酸分子坚固的外侧骨架。', en: 'Links alternating sugar units via phosphodiester bonds to form the sturdy outer backbone.' },
    structure: { zh: '位于螺旋最外侧，DNA 有两条反向平行骨架（5′→3′ 与 3′→5′），RNA 通常是一条。', en: 'Runs along the outside: two antiparallel strands in DNA, one single strand in RNA.' },
    tip: { zh: '组成元素：核酸都含 C、H、O、N、P 五种元素，其中的磷（P）就在磷酸基团里！', en: 'Elements: Nucleic acids contain C, H, O, N, P—the phosphorus sits right in these phosphate groups!' },
  },
  deoxyribose: {
    name: { zh: '脱氧核糖', en: 'Deoxyribose Sugar' },
    tag: { zh: '五碳糖 · DNA 专属', en: '5-Carbon Sugar · DNA Only' },
    fn: { zh: '既与磷酸相连构成外骨架，又向内连接含氮碱基，是脱氧核苷酸的中心枢纽。', en: 'Connects phosphate groups along the backbone and anchors each nitrogenous base inward.' },
    structure: { zh: '五元环状五碳糖，比核糖在 2 号碳上少一个氧原子，化学性质更稳定。', en: 'A 5-carbon ring with one fewer oxygen atom than ribose, making DNA extra stable.' },
    tip: { zh: '名称由来：DNA 中文全称「脱氧核糖核酸」，正是由这种糖得名！', en: 'Name origin: The "D" in DNA stands for Deoxyribose!' },
  },
  ribose: {
    name: { zh: '核糖', en: 'Ribose Sugar' },
    tag: { zh: '五碳糖 · RNA 专属', en: '5-Carbon Sugar · RNA Only' },
    fn: { zh: '连接磷酸和碱基，构成 RNA 的基本单位「核糖核苷酸」。', en: 'Connects phosphate and base to form RNA’s building block, a ribonucleotide.' },
    structure: { zh: '五元环状五碳糖，2 号碳上带有羟基（-OH），使 RNA 更灵活也更易被酶分解。', en: 'A 5-carbon ring with a 2′-OH group, making RNA more flexible and short-lived.' },
    tip: { zh: '对比记忆：DNA 用「脱氧核糖」，RNA 用「核糖」。', en: 'Quick compare: DNA uses deoxyribose; RNA uses ribose.' },
  },
  baseA: {
    name: { zh: '腺嘌呤（A）', en: 'Adenine (A)' },
    tag: { zh: '嘌呤碱基 · DNA/RNA 共有', en: 'Purine · In DNA & RNA' },
    fn: { zh: '在 DNA 中与胸腺嘧啶（T）配对；在 RNA 中与尿嘧啶（U）配对。', en: 'Pairs with Thymine (T) in DNA and with Uracil (U) in RNA.' },
    structure: { zh: '较大的双环含氮碱基（嘌呤），通过 2 个氢键与互补嘧啶配对。', en: 'A double-ring purine base forming 2 hydrogen bonds with its partner.' },
    tip: { zh: '额外联系：生命活动的直接能源 ATP 里的「A」（腺苷）也含腺嘌呤！', en: 'Bonus link: The "A" in ATP (energy currency) also contains adenine!' },
  },
  baseT: {
    name: { zh: '胸腺嘧啶（T）', en: 'Thymine (T)' },
    tag: { zh: '嘧啶碱基 · DNA 特有', en: 'Pyrimidine · DNA Only' },
    fn: { zh: '在 DNA 双螺旋中专门与腺嘌呤（A）互补配对。', en: 'Exclusively pairs with Adenine (A) across the DNA double helix.' },
    structure: { zh: '较小的单环含氮碱基（嘧啶），通过 2 个氢键与 A 相连。', en: 'A single-ring pyrimidine base linked to A by 2 hydrogen bonds.' },
    tip: { zh: '判别神器：只要题目里出现碱基「T」，这段核酸一定是 DNA！', en: 'Exam shortcut: If you see T, it must be DNA!' },
  },
  baseU: {
    name: { zh: '尿嘧啶（U）', en: 'Uracil (U)' },
    tag: { zh: '嘧啶碱基 · RNA 特有', en: 'Pyrimidine · RNA Only' },
    fn: { zh: '取代 DNA 中的 T，在转录和 RNA 折叠时与腺嘌呤（A）互补配对。', en: 'Replaces Thymine in RNA and pairs with Adenine (A) during transcription and folding.' },
    structure: { zh: '单环含氮碱基（嘧啶），与 A 之间形成 2 个氢键。', en: 'A single-ring pyrimidine forming 2 hydrogen bonds with A.' },
    tip: { zh: '判别神器：只要题目里出现碱基「U」，这段核酸一定是 RNA！', en: 'Exam shortcut: If you see U, it must be RNA!' },
  },
  baseG: {
    name: { zh: '鸟嘌呤（G）', en: 'Guanine (G)' },
    tag: { zh: '嘌呤碱基 · DNA/RNA 共有', en: 'Purine · In DNA & RNA' },
    fn: { zh: '与胞嘧啶（C）互补配对，之间形成 3 个氢键，是双螺旋里最牢固的「铆钉」。', en: 'Pairs with Cytosine (C) via 3 hydrogen bonds—the strongest rung in the helix.' },
    structure: { zh: '双环嘌呤碱基，与单环胞嘧啶配对恰好保持双螺旋直径恒定。', en: 'A double-ring purine pairing with single-ring C to keep helix width constant.' },
    tip: { zh: '大配小原则：永远是一个双环嘌呤（A/G）配一个单环嘧啶（T/U/C），所以 DNA 粗细均匀！', en: 'Purine always pairs with pyrimidine (1 big + 1 small), keeping DNA width uniform!' },
  },
  baseC: {
    name: { zh: '胞嘧啶（C）', en: 'Cytosine (C)' },
    tag: { zh: '嘧啶碱基 · DNA/RNA 共有', en: 'Pyrimidine · In DNA & RNA' },
    fn: { zh: '与鸟嘌呤（G）通过 3 个氢键互补配对，共同编码遗传信息。', en: 'Pairs with Guanine (G) via 3 hydrogen bonds to encode genetic information.' },
    structure: { zh: '单环嘧啶碱基，同时存在于 DNA 和 RNA 中。', en: 'A single-ring pyrimidine present in both DNA and RNA.' },
    tip: { zh: '卡伽夫法则：在双链 DNA 中，永远有 A = T、G = C，且 (A+G)/(T+C) = 1。', en: 'Chargaff’s rule: In double-stranded DNA, A = T and G = C always.' },
  },
  hbonds: {
    name: { zh: '氢键', en: 'Hydrogen Bonds' },
    tag: { zh: '碱基配对拉链', en: 'Base-Pair Zipper' },
    fn: { zh: '把两条 DNA 链像拉链一样拉在一起：既够牢固维持稳定，复制时又能在解旋酶作用下轻松拉开。', en: 'Zips the two DNA strands together—strong enough for stability, yet easy to unzip for replication.' },
    structure: { zh: 'A 与 T 之间是 2 个氢键，G 与 C 之间是 3 个氢键。放大模型就能数出来！', en: '2 hydrogen bonds between A–T and 3 between G–C. Zoom in to count them!' },
    tip: { zh: '考点：DNA 解旋酶破坏的是「氢键」，DNA 聚合酶连接的是「磷酸二酯键」。', en: 'Exam tip: Helicase breaks hydrogen bonds; DNA polymerase forms phosphodiester bonds.' },
  },
  hairpin: {
    name: { zh: '发卡配对区（茎环）', en: 'Hairpin Stem-Loop' },
    tag: { zh: '单链局部折叠', en: 'Local Folding' },
    fn: { zh: 'RNA 虽然是单链，但自身互补区可以折回来配对（A-U、G-C），形成具有特定功能的三维形状。', en: 'Even though RNA is single-stranded, complementary segments fold back (A–U, G–C) to form functional 3D shapes.' },
    structure: { zh: '配对区形成双螺旋「茎」，未配对的顶段弯成「环」，就像发卡或 tRNA 的三叶草一角。', en: 'A paired double-helical stem topped by an unpaired loop, like one arm of a tRNA cloverleaf.' },
    tip: { zh: '易错点：单链 RNA 里也可以存在「氢键」（比如转运 RNA，即 tRNA）！', en: 'Tricky exam point: Single-stranded RNA (like tRNA) CAN contain hydrogen bonds!' },
  },
}

/** 针对特定标本的局部文案覆写（如 T4 噬菌体的尾纤维、冠状病毒的膜蛋白 M、蓝细菌的细胞壁） */
const SPECIMEN_PART_OVERRIDES: Partial<Record<SpecimenId, Record<string, Partial<PartLesson>>>> = {
  phage: {
    fibers: {
      name: { zh: '尾纤维', en: 'Tail Fibers' },
      tag: { zh: '宿主识别探测器', en: 'Host Recognition Sensors' },
      fn: { zh: '像昆虫的六条腿一样，专门识别大肠杆菌表面受体并稳稳站住。', en: 'Six jointed legs that recognize specific receptors on E. coli and lock on.' },
      structure: { zh: '6 条带肘节的长条状蛋白质纤维，对称连在基板周围。', en: 'Six symmetrical, jointed protein legs attached around the baseplate.' },
      tip: { zh: '病毒的「专一性」：不同病毒的识别蛋白不同，T4 噬菌体只感染特定细菌，不感染人体细胞！', en: 'Host specificity: T4 phages only recognize bacteria and cannot infect human cells!' },
    },
  },
  coronavirus: {
    membrane: {
      name: { zh: '膜蛋白（M / E 蛋白）', en: 'Membrane Protein (M / E)' },
      tag: { zh: '包膜支架蛋白', en: 'Envelope Scaffold' },
      fn: { zh: '镶嵌在脂质包膜中，决定冠状病毒的球形外形，并协助新病毒组装出芽。', en: 'Embedded in the lipid envelope to shape the virus and help assemble new particles.' },
      structure: { zh: '大量跨膜分布的 M 蛋白和少量离子通道 E 蛋白。', en: 'Abundant transmembrane M proteins alongside E ion-channel proteins.' },
      tip: { zh: '注意区分：病毒的包膜蛋白不同于细胞的细胞膜，病毒没有细胞结构。', en: 'Note: Viral envelope proteins do not make it a cell—viruses are acellular.' },
    },
  },
  bacteria: {
    wall: {
      name: { zh: '细胞壁与外膜', en: 'Cell Wall & Outer Membrane' },
      tag: { zh: '肽聚糖外壳', en: 'Peptidoglycan Wall' },
      fn: { zh: '保护蓝细菌，维持细胞外形，抵御外界渗透压变化。', en: 'Protects the cyanobacterium and maintains its shape against osmotic stress.' },
      structure: { zh: '细菌细胞壁主要成分是「肽聚糖」，而不是植物的纤维素。', en: 'Contains peptidoglycan rather than plant cellulose.' },
      tip: { zh: '医学联系：青霉素正是通过抑制细菌「肽聚糖」细胞壁合成来杀菌，对没有细胞壁的人体细胞无害！', en: 'Medicine link: Penicillin blocks peptidoglycan wall synthesis in bacteria without harming human cells!' },
    },
  },
}

export function getPartLesson(specimen: SpecimenId, partId: string): PartLesson | null {
  const base = COMMON_PARTS[partId]
  if (!base) return null
  const over = SPECIMEN_PART_OVERRIDES[specimen]?.[partId]
  return over ? { ...base, ...over } : base
}

// ---- 对照记忆表（初高中必考对比） ----

export type CompareGroup = {
  id: 'cells' | 'virus' | 'nucleic'
  title: Text
  subtitle: Text
  columns: Text[]
  jumps: Array<{ id: SpecimenId; label: Text }>
  rows: Array<{ feature: Text; values: Text[] }>
}

export const COMPARE_GROUPS: CompareGroup[] = [
  {
    id: 'cells',
    title: { zh: '动物细胞 vs 植物细胞 vs 原核细胞', en: 'Animal vs Plant vs Prokaryote' },
    subtitle: { zh: '真核与原核、动植物细胞核心区别一表看懂', en: 'Core textbook comparison of major cell types' },
    columns: [
      { zh: '动物细胞', en: 'Animal' },
      { zh: '植物叶肉', en: 'Plant' },
      { zh: '蓝细菌', en: 'Prokaryote' },
    ],
    jumps: [
      { id: 'animal', label: { zh: '看动物细胞', en: 'Animal' } },
      { id: 'plant', label: { zh: '看植物细胞', en: 'Plant' } },
      { id: 'bacteria', label: { zh: '看蓝细菌', en: 'Bacteria' } },
    ],
    rows: [
      {
        feature: { zh: '细胞核（核膜）', en: 'Nucleus' },
        values: [{ zh: '有', en: 'Yes' }, { zh: '有', en: 'Yes' }, { zh: '无（拟核）', en: 'No (Nucleoid)' }],
      },
      {
        feature: { zh: '细胞壁', en: 'Cell Wall' },
        values: [{ zh: '无', en: 'No' }, { zh: '纤维素', en: 'Cellulose' }, { zh: '肽聚糖', en: 'Peptidoglycan' }],
      },
      {
        feature: { zh: '叶绿体', en: 'Chloroplast' },
        values: [{ zh: '无', en: 'No' }, { zh: '有', en: 'Yes' }, { zh: '无（有类囊体）', en: 'No (Thylakoids)' }],
      },
      {
        feature: { zh: '线粒体', en: 'Mitochondria' },
        values: [{ zh: '有', en: 'Yes' }, { zh: '有', en: 'Yes' }, { zh: '无', en: 'No' }],
      },
      {
        feature: { zh: '核糖体', en: 'Ribosomes' },
        values: [{ zh: '有', en: 'Yes' }, { zh: '有', en: 'Yes' }, { zh: '有（唯一细胞器）', en: 'Yes (only one)' }],
      },
      {
        feature: { zh: '中央大液泡', en: 'Large Vacuole' },
        values: [{ zh: '无', en: 'No' }, { zh: '有', en: 'Yes' }, { zh: '无', en: 'No' }],
      },
      {
        feature: { zh: '中心体', en: 'Centrosome' },
        values: [{ zh: '有', en: 'Yes' }, { zh: '高等植物无', en: 'No (higher)' }, { zh: '无', en: 'No' }],
      },
    ],
  },
  {
    id: 'virus',
    title: { zh: '细胞 vs 病毒', en: 'Cells vs Viruses' },
    subtitle: { zh: '为什么病毒不算细胞？两类典型病毒怎么区分？', en: 'Why viruses are acellular and how phages differ from coronaviruses' },
    columns: [
      { zh: '细胞生物', en: 'Cells' },
      { zh: 'T4 噬菌体', en: 'T4 Phage' },
      { zh: '冠状病毒', en: 'Coronavirus' },
    ],
    jumps: [
      { id: 'phage', label: { zh: '看噬菌体', en: 'T4 Phage' } },
      { id: 'coronavirus', label: { zh: '看冠状病毒', en: 'Coronavirus' } },
    ],
    rows: [
      {
        feature: { zh: '细胞结构', en: 'Cell Structure' },
        values: [{ zh: '有', en: 'Yes' }, { zh: '无', en: 'None' }, { zh: '无', en: 'None' }],
      },
      {
        feature: { zh: '核酸类型', en: 'Nucleic Acid' },
        values: [{ zh: 'DNA 和 RNA 都有', en: 'Both DNA & RNA' }, { zh: '只有 DNA', en: 'DNA only' }, { zh: '只有 RNA', en: 'RNA only' }],
      },
      {
        feature: { zh: '外层结构', en: 'Outer Coat' },
        values: [{ zh: '细胞膜（+壁）', en: 'Membrane (+Wall)' }, { zh: '蛋白质衣壳', en: 'Protein Capsid' }, { zh: '脂质包膜+S蛋白', en: 'Lipid + Spikes' }],
      },
      {
        feature: { zh: '能否独立代谢', en: 'Self-Metabolism' },
        values: [{ zh: '能', en: 'Yes' }, { zh: '不能（寄生细菌）', en: 'No (parasitic)' }, { zh: '不能（寄生动物）', en: 'No (parasitic)' }],
      },
    ],
  },
  {
    id: 'nucleic',
    title: { zh: 'DNA vs RNA', en: 'DNA vs RNA' },
    subtitle: { zh: '遗传信息的储存库（DNA）与传递使者（RNA）', en: 'Genetic archive (DNA) vs working messenger (RNA)' },
    columns: [
      { zh: 'DNA', en: 'DNA' },
      { zh: 'RNA', en: 'RNA' },
    ],
    jumps: [
      { id: 'dna', label: { zh: '看 DNA 双螺旋', en: 'DNA Helix' } },
      { id: 'rna', label: { zh: '看 RNA 单链', en: 'RNA Strand' } },
    ],
    rows: [
      {
        feature: { zh: '链数与形态', en: 'Strands' },
        values: [{ zh: '双链（规则双螺旋）', en: 'Double helix' }, { zh: '通常单链（可折叠）', en: 'Single strand' }],
      },
      {
        feature: { zh: '五碳糖', en: '5-Carbon Sugar' },
        values: [{ zh: '脱氧核糖', en: 'Deoxyribose' }, { zh: '核糖', en: 'Ribose' }],
      },
      {
        feature: { zh: '特有碱基', en: 'Unique Base' },
        values: [{ zh: '胸腺嘧啶（T）', en: 'Thymine (T)' }, { zh: '尿嘧啶（U）', en: 'Uracil (U)' }],
      },
      {
        feature: { zh: '共有碱基', en: 'Shared Bases' },
        values: [{ zh: 'A、G、C', en: 'A, G, C' }, { zh: 'A、G、C', en: 'A, G, C' }],
      },
      {
        feature: { zh: '主要分布', en: 'Main Location' },
        values: [{ zh: '细胞核（少量线/叶）', en: 'Nucleus' }, { zh: '主要在细胞质', en: 'Cytoplasm' }],
      },
    ],
  },
]

// ---- 首次引导 ----

export type GuideAction = 'drag' | 'pick' | 'explode' | 'specimen'

export type GuideStep = {
  target: string
  title: Text
  text: Text
  action?: GuideAction
  done?: Text
}

export const GUIDES: GuideStep[] = [
  {
    target: 'cell-stage',
    title: { zh: '转一转、放一放', en: 'Rotate & zoom' },
    text: { zh: '单指拖动可以 360° 观察细胞，双指捏合可以放大看清里面的细胞器。试着转一下吧！', en: 'Drag with one finger to orbit and pinch with two to zoom. Give it a spin!' },
    action: 'drag',
    done: { zh: '视角转起来啦！', en: 'Nice spin!' },
  },
  {
    target: 'cell-stage',
    title: { zh: '点一点认结构', en: 'Tap any structure' },
    text: { zh: '直接点击 3D 模型里的紫色细胞核或线粒体，下方会弹出初高中课本知识点讲解。', en: 'Tap the nucleus or mitochondrion right on the 3D model to read its biology notes below.' },
    action: 'pick',
    done: { zh: '已选中！下面就是它的课本知识点。', en: 'Selected! Check the biology notes below.' },
  },
  {
    target: 'guide-explode',
    title: { zh: '把结构展开看', en: 'Explode view' },
    text: { zh: '拖动滑杆或点「展开」，所有细胞器会向四周飞开并亮出名字标签，内部一览无余！', en: 'Tap Explode or drag the slider to separate every part with floating 3D labels.' },
    action: 'explode',
    done: { zh: '是不是一下子清楚多啦！', en: 'Every part is crystal clear now!' },
  },
  {
    target: 'guide-specimens',
    title: { zh: '切换细胞、病毒与 DNA', en: 'Switch specimens' },
    text: { zh: '这里可以随时切换动植物细胞、蓝细菌、神经元、噬菌体、冠状病毒、DNA 和 RNA。右上角「?」随时能重看引导。', en: 'Switch between cells, viruses, DNA, and RNA anytime. Tap "?" to replay this guide.' },
  },
]
