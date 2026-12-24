<script setup lang="ts">
import './pack-i18n'
import { computed, getCurrentInstance, nextTick, ref, shallowRef, watch } from 'vue'
import { onHide, onLoad, onReady, onShareAppMessage, onShareTimeline, onShow, onUnload } from '@dcloudio/uni-app'
import { TOOL_SHARE_TITLES, toolMoments, toolShare, useSearchTitle, type ToolShareKey } from '@/utils/share'
import { useFamilyPage } from '@/composables/useFamilyPage'
import { usePageBackground, useThemePage, useThemeStore } from '@/utils/wx-theme'
import PageHeader from '@/components/PageHeader.vue'
import AppIcon from '@/components/AppIcon.vue'
import { isEn, t } from '@/i18n'
import { windowHeight } from '@/utils/system'
import { SPECIMEN_ORDER, SPECIMENS, type SpecimenId } from './specimens'
import type { CellModel } from './model'
import { loadCellModel } from './models'
import { buildProceduralCell } from './procedural'
import { CellScene, type CanvasNode, type TouchPoint, type ViewPreset } from './scene'
import { COMPARE_GROUPS, getPartLesson, GUIDES, pick, SPECIMEN_LESSONS, type GuideAction } from './lessons'

useFamilyPage()
const themeClass = useThemePage()
const pageBg = usePageBackground()
const theme = useThemeStore()
const instance = getCurrentInstance()
const en = computed(() => isEn())

type Tab = 'explore' | 'compare'
const TAB_SHARE: Record<Tab, ToolShareKey> = { explore: 'cell', compare: 'cellCompare' }
const tab = ref<Tab>('explore')
const specimen = ref<SpecimenId>('animal')

onShareAppMessage(() => toolShare(TAB_SHARE[tab.value], `/subcell/index?tab=${tab.value}&id=${specimen.value}`))
onShareTimeline(() => toolMoments(TAB_SHARE[tab.value], `tab=${tab.value}&id=${specimen.value}`))
useSearchTitle(() => t(TOOL_SHARE_TITLES[TAB_SHARE[tab.value]]))

onLoad((query) => {
  if (query?.tab === 'compare') tab.value = 'compare'
  const id = query?.id as SpecimenId | undefined
  if (id && SPECIMEN_ORDER.includes(id)) specimen.value = id
})

function vibrate(type: 'light' | 'medium' | 'heavy' = 'light') {
  uni.vibrateShort({ type })
}

// ---- 探索状态 ----
const scene = shallowRef<CellScene | null>(null)
const failed = ref(false)
const modelState = ref<'loading' | 'realistic' | 'simple'>('loading')
const selected = ref<string | null>(null)
const explode = ref(0)
const hideShell = ref(false)
const autoRotate = ref(true)

const meta = computed(() => SPECIMENS[specimen.value])
const specimenLesson = computed(() => SPECIMEN_LESSONS[specimen.value])
const selectedLesson = computed(() => (selected.value ? getPartLesson(specimen.value, selected.value) : null))
const selectedMeta = computed(() => (selected.value ? meta.value.parts.find((p) => p.id === selected.value) ?? null : null))

const specimenChips = computed(() =>
  SPECIMEN_ORDER.map((id) => ({
    id,
    name: pick(SPECIMEN_LESSONS[id].name, en.value),
    color: SPECIMENS[id].color,
  })),
)

const partChips = computed(() =>
  meta.value.parts
    .map((p) => {
      const lesson = getPartLesson(specimen.value, p.id)
      return lesson ? { id: p.id, name: pick(lesson.name, en.value), color: p.color } : null
    })
    .filter((item): item is { id: string; name: string; color: string } => !!item),
)

function partNameMap(id: SpecimenId) {
  const out: Record<string, string> = {}
  for (const p of SPECIMENS[id].parts) {
    const lesson = getPartLesson(id, p.id)
    if (lesson) out[p.id] = pick(lesson.name, en.value)
  }
  return out
}

// ---- 模型加载与切换 ----
let loadSeq = 0
let unloaded = false

async function applySpecimen(id: SpecimenId) {
  const s = scene.value
  if (!s) return
  const seq = ++loadSeq
  selected.value = null
  explode.value = 0
  hideShell.value = false
  modelState.value = 'loading'

  const loaded: CellModel | null = await loadCellModel(id)
  if (unloaded || seq !== loadSeq) {
    loaded?.dispose()
    return
  }
  const model = loaded ?? buildProceduralCell(id)
  modelState.value = model.realistic ? 'realistic' : 'simple'
  s.setNames(partNameMap(id))
  s.setModel(model)
  s.setAutoRotate(autoRotate.value)
}

function pickSpecimen(id: SpecimenId) {
  if (specimen.value === id) return
  specimen.value = id
  vibrate()
  passGuide('specimen')
  if (tab.value === 'compare') {
    tab.value = 'explore'
    nextTick(() => setTimeout(mountStage, 60))
  } else {
    applySpecimen(id)
  }
}

function jumpToSpecimen(id: SpecimenId) {
  specimen.value = id
  tab.value = 'explore'
  vibrate()
  nextTick(() => setTimeout(mountStage, 60))
}

function choosePart(partId: string | null) {
  const next = partId === selected.value ? null : partId
  selected.value = next
  if (next && meta.value.parts.find((p) => p.id === next)?.shell && hideShell.value) {
    hideShell.value = false
  }
  scene.value?.select(next)
  vibrate()
}

function onPick(partId: string | null) {
  selected.value = partId
  if (partId) {
    vibrate()
    passGuide('pick')
  }
}

function setExplode(value: number) {
  explode.value = value
  scene.value?.setExplode(value / 100)
  if (value > 15) passGuide('explode')
}

function toggleExplode() {
  setExplode(explode.value > 50 ? 0 : 100)
  vibrate()
}

function onExplodeSlide(event: { detail: { value: number } }) {
  setExplode(event.detail.value)
}

function toggleShell() {
  if (!meta.value.hasShell) return
  hideShell.value = !hideShell.value
  if (hideShell.value && selectedMeta.value?.shell) {
    selected.value = null
    scene.value?.select(null)
  }
  scene.value?.setHideShell(hideShell.value)
  vibrate()
}

function toggleRotate() {
  autoRotate.value = !autoRotate.value
  scene.value?.setAutoRotate(autoRotate.value)
  vibrate()
}

// ---- 画布顶部工具 ----
const VIEWS: ViewPreset[] = ['front', 'side', 'top']
const VIEW_NAMES: Record<ViewPreset, string> = { front: '正面', side: '侧面', top: '俯视' }
let viewAt = 0
const flash = ref('')
let flashTimer: ReturnType<typeof setTimeout> | null = null

function showFlash(text: string) {
  flash.value = text
  if (flashTimer) clearTimeout(flashTimer)
  flashTimer = setTimeout(() => (flash.value = ''), 1400)
}

function turnView() {
  vibrate()
  viewAt = (viewAt + 1) % VIEWS.length
  scene.value?.viewFrom(VIEWS[viewAt])
  showFlash(t(VIEW_NAMES[VIEWS[viewAt]]))
}

function recenter() {
  vibrate()
  viewAt = 0
  selected.value = null
  explode.value = 0
  hideShell.value = false
  scene.value?.setHideShell(false)
  scene.value?.setExplode(0)
  scene.value?.select(null)
  scene.value?.resetCamera()
  showFlash(t('摆正'))
}

const stageHint = computed(() => {
  if (flash.value) return flash.value
  if (selectedLesson.value) return t('点空白处返回整体 · 拖动可继续旋转')
  if (explode.value > 25) return t('已展开 · 点任意结构看课本讲解')
  return t('拖动旋转 · 双指缩放 · 点结构看讲解')
})

// ---- 画布初始化 ----
const canvasBox = ref<{ width: number; height: number } | null>(null)
const canvasStyle = computed(() => (canvasBox.value ? `width:${canvasBox.value.width}px;height:${canvasBox.value.height}px;` : ''))

function measure(id: string) {
  return new Promise<{ width: number; height: number } | null>((resolve) => {
    const proxy = instance?.proxy
    if (!proxy) return resolve(null)
    uni.createSelectorQuery().in(proxy).select(`#${id}`).boundingClientRect((rect) => {
      const box = rect as { width?: number; height?: number } | null
      resolve(box?.width && box.height ? { width: box.width, height: box.height } : null)
    }).exec()
  })
}

function queryCanvas(callback: (result: { node?: CanvasNode; width?: number; height?: number } | null) => void) {
  const proxy = instance?.proxy
  if (!proxy) return
  uni.createSelectorQuery().in(proxy).select('#cell-canvas').fields({ node: true, size: true } as UniApp.NodeField, (res) => {
    callback(res as { node?: CanvasNode; width?: number; height?: number } | null)
  }).exec()
}

function initScene() {
  if (scene.value) {
    applySpecimen(specimen.value)
    return
  }
  queryCanvas((result) => {
    const canvas = result?.node
    if (!canvas || !result?.width || !result?.height) {
      failed.value = true
      return
    }
    const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
    try {
      const s = new CellScene({
        canvas,
        width: result.width,
        height: result.height,
        pixelRatio: Math.min(info.pixelRatio || 2, 2),
        background: theme.colors.paper,
        dark: theme.isDark,
        onPick,
        onTouch: () => passGuide('drag'),
      })
      scene.value = s
      s.start()
      applySpecimen(specimen.value)
    } catch (error) {
      console.error('[cell] init failed', error)
      failed.value = true
    }
  })
}

async function mountStage() {
  if (tab.value !== 'explore') return
  const rect = await measure('cell-stage')
  if (!rect) return
  const width = Math.round(rect.width)
  const height = Math.round(rect.height)
  canvasBox.value = { width, height }
  await nextTick()
  setTimeout(() => {
    if (scene.value) {
      scene.value.resize(width, height)
      applySpecimen(specimen.value)
    } else {
      initScene()
    }
  }, 60)
}

function setTab(value: Tab) {
  if (tab.value === value) return
  if (guideIndex.value >= 0) endGuide()
  tab.value = value
  vibrate()
  if (value === 'compare') {
    scene.value?.stop()
  } else {
    nextTick(() => {
      if (scene.value) {
        scene.value.start()
      } else {
        setTimeout(mountStage, 60)
      }
    })
  }
}

watch(() => theme.isDark, () => scene.value?.setBackground(theme.colors.paper, theme.isDark))
watch(en, () => scene.value?.setNames(partNameMap(specimen.value)))

type CanvasTouchEvent = { touches?: ArrayLike<object> }
function pointsOf(event: CanvasTouchEvent): TouchPoint[] {
  return Array.from(event.touches ?? [], (item) => {
    const touch = item as Record<string, number>
    return { x: touch.x ?? touch.clientX, y: touch.y ?? touch.clientY }
  })
}
function onTouchStart(event: CanvasTouchEvent) {
  scene.value?.touchStart(pointsOf(event))
}
function onTouchMove(event: CanvasTouchEvent) {
  scene.value?.touchMove(pointsOf(event))
}
function onTouchEnd(event: CanvasTouchEvent) {
  scene.value?.touchEnd(pointsOf(event))
}

// ---- 首次引导 ----
type Rect = { left: number; top: number; width: number; height: number }
const GUIDE_STORAGE = 'uday-cell-guide-explore-v1'
const guideIndex = ref(-1)
const guideRect = ref<Rect | null>(null)
const guidePassed = ref(false)
const viewH = ref(667)
const guideStep = computed(() => (guideIndex.value >= 0 ? GUIDES[guideIndex.value] ?? null : null))
const hideCanvas = computed(() => !!guideStep.value && guideStep.value.target !== 'cell-stage')

function passGuide(action: GuideAction) {
  if (guideStep.value?.action !== action || guidePassed.value) return
  guidePassed.value = true
  const at = guideIndex.value
  setTimeout(() => {
    if (guideIndex.value === at) nextGuide()
  }, 1300)
}

const holeStyle = computed(() => {
  const rect = guideRect.value
  if (!rect) return {}
  const pad = 8
  return { left: `${rect.left - pad}px`, top: `${rect.top - pad}px`, width: `${rect.width + pad * 2}px`, height: `${rect.height + pad * 2}px` }
})

const blockers = computed(() => {
  const rect = guideRect.value
  if (!rect) return []
  const pad = 8
  const top = rect.top - pad
  const bottom = rect.top + rect.height + pad
  const left = rect.left - pad
  const right = rect.left + rect.width + pad
  return [
    { top: '0px', left: '0px', right: '0px', height: `${Math.max(0, top)}px` },
    { top: `${bottom}px`, left: '0px', right: '0px', bottom: '0px' },
    { top: `${top}px`, left: '0px', width: `${Math.max(0, left)}px`, height: `${bottom - top}px` },
    { top: `${top}px`, left: `${right}px`, right: '0px', height: `${bottom - top}px` },
  ]
})

const cardStyle = computed(() => {
  const rect = guideRect.value
  if (!rect) return {}
  const cardH = 220
  const below = rect.top + rect.height + 16
  const above = rect.top - 16
  if (below + cardH < viewH.value) return { top: `${below}px` }
  if (above - cardH > 0) return { bottom: `${viewH.value - above}px` }
  if (guideStep.value?.target !== 'cell-stage') return { bottom: '24px' }
  return viewH.value - below >= above ? { top: `${below}px` } : { bottom: `${viewH.value - above}px` }
})

function noop() {}

function guideMeasure(id: string) {
  return new Promise<{ rect: Rect; scrollTop: number } | null>((resolve) => {
    const proxy = instance?.proxy
    if (!proxy) return resolve(null)
    uni.createSelectorQuery().in(proxy)
      .select(`#${id}`).boundingClientRect()
      .selectViewport().scrollOffset(noop)
      .exec((result) => {
        const box = result?.[0]
        if (!box) return resolve(null)
        resolve({ rect: { left: box.left, top: box.top, width: box.width, height: box.height }, scrollTop: result?.[1]?.scrollTop ?? 0 })
      })
  })
}

async function focusGuide() {
  const step = guideStep.value
  if (!step) return
  guidePassed.value = false
  guideRect.value = null
  let first = null
  for (let attempt = 0; attempt < 4 && !first; attempt += 1) {
    first = await guideMeasure(step.target)
    if (!first) await new Promise((resolve) => setTimeout(resolve, 150))
  }
  if (guideStep.value !== step) return
  if (!first) return nextGuide()
  const wanted = Math.max(0, first.scrollTop + first.rect.top - Math.max(90, (viewH.value - first.rect.height - 230) / 2))
  if (Math.abs(wanted - first.scrollTop) > 4) {
    uni.pageScrollTo({ scrollTop: wanted, duration: 260 })
    await new Promise((resolve) => setTimeout(resolve, 320))
  }
  const settled = (await guideMeasure(step.target)) ?? first
  if (guideStep.value === step) guideRect.value = settled.rect
}

function startGuide() {
  viewH.value = windowHeight()
  guideIndex.value = 0
  setTimeout(focusGuide, 60)
}

function maybeGuide() {
  if (tab.value !== 'explore' || guideIndex.value >= 0 || failed.value) return
  if (!uni.getStorageSync(GUIDE_STORAGE)) startGuide()
}

function nextGuide() {
  if (guideIndex.value < 0) return
  if (guideIndex.value + 1 >= GUIDES.length) return endGuide()
  guideIndex.value += 1
  focusGuide()
}

function endGuide() {
  uni.setStorageSync(GUIDE_STORAGE, 1)
  guideIndex.value = -1
  guideRect.value = null
  uni.pageScrollTo({ scrollTop: 0, duration: 260 })
}

onReady(() => {
  if (tab.value === 'explore') mountStage()
  setTimeout(maybeGuide, 900)
})
onShow(() => {
  if (tab.value === 'explore') scene.value?.start()
})
onHide(() => scene.value?.stop())
onUnload(() => {
  unloaded = true
  if (flashTimer) clearTimeout(flashTimer)
  scene.value?.dispose()
  scene.value = null
})
</script>

<template>
  <page-meta :page-style="pageBg.style" :background-color="pageBg.bg" :background-color-top="pageBg.bg" :background-color-bottom="pageBg.bg" :root-background-color="pageBg.bg" :background-text-style="pageBg.text" />
  <view class="theme-root page sub cell-page" :class="themeClass">
    <PageHeader safe show-back :title="t('3D 细胞结构')" :caption="t('转一转、拆开看，认识细胞、病毒与 DNA')" />

    <view class="seg two">
      <view class="seg-indicator" :class="tab" />
      <text class="seg-item" :class="{ active: tab === 'explore' }" @click="setTab('explore')">{{ t('结构探索') }}</text>
      <text class="seg-item" :class="{ active: tab === 'compare' }" @click="setTab('compare')">{{ t('对照记忆') }}</text>
    </view>

    <!-- 探索 -->
    <view v-show="tab === 'explore'">
      <scroll-view id="guide-specimens" scroll-x class="specimen-scroll" :show-scrollbar="false">
        <view class="specimen-list">
          <view
            v-for="item in specimenChips"
            :key="item.id"
            class="specimen-chip press"
            :class="{ active: specimen === item.id }"
            hover-class="press-on"
            hover-stay-time="80"
            @click="pickSpecimen(item.id)"
          >
            <view class="dot-color small" :style="{ background: item.color }" />
            <text class="specimen-name">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="card stage">
        <view class="stage-top">
          <text :key="stageHint" class="stage-hint fade-up" :class="{ flash }">{{ stageHint }}</text>
          <view class="tools">
            <view class="tool press" hover-class="press-on" hover-stay-time="80" @click="turnView">
              <AppIcon name="axes" tone="muted" :size="18" />
            </view>
            <view class="tool press" hover-class="press-on" hover-stay-time="80" @click="recenter">
              <AppIcon name="recenter" tone="muted" :size="18" />
            </view>
            <view class="tool help press" hover-class="press-on" hover-stay-time="80" @click="startGuide()">
              <text>?</text>
            </view>
          </view>
        </view>

        <view id="cell-stage" class="stage-box">
          <canvas
            v-show="!hideCanvas"
            id="cell-canvas"
            class="stage-canvas"
            :style="canvasStyle"
            type="webgl"
            disable-scroll
            @touchstart="onTouchStart"
            @touchmove="onTouchMove"
            @touchend="onTouchEnd"
            @touchcancel="onTouchEnd"
          />
          <view v-if="failed" class="stage-fail">
            <text>{{ t('这台手机暂时显示不了 3D 画面') }}</text>
          </view>
          <view v-else-if="modelState === 'loading'" class="stage-fail">
            <text>{{ t('正在加载 3D 模型…') }}</text>
          </view>
        </view>

        <view class="controls">
          <view id="guide-explode" class="fold-row">
            <view class="play press" hover-class="press-on" hover-stay-time="80" @click="toggleExplode">
              <text>{{ explode > 50 ? t('合起来') : t('展开') }}</text>
            </view>
            <slider class="fold-slider" :value="explode" :min="0" :max="100" activeColor="#ff7a45" backgroundColor="#eceef4" block-size="22" @changing="onExplodeSlide" @change="onExplodeSlide" />
          </view>
          <view class="action-row">
            <view
              v-if="meta.hasShell"
              class="mini-btn press"
              :class="{ on: hideShell }"
              hover-class="press-on"
              hover-stay-time="80"
              @click="toggleShell"
            >
              <text>{{ hideShell ? t('显示外壳') : t('隐藏外壳') }}</text>
            </view>
            <view
              class="mini-btn press"
              :class="{ on: autoRotate }"
              hover-class="press-on"
              hover-stay-time="80"
              @click="toggleRotate"
            >
              <text>{{ autoRotate ? t('暂停旋转') : t('自动旋转') }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 选中结构的课本知识点卡片 -->
      <view v-if="selectedLesson && selectedMeta" :key="`${specimen}-${selected}`" class="card panel fade-up">
        <view class="panel-head">
          <view class="name-wrap">
            <view class="dot-color" :style="{ background: selectedMeta.color }" />
            <text class="panel-title">{{ pick(selectedLesson.name, en) }}</text>
            <text v-if="!en" class="name-en">{{ selectedLesson.name.en }}</text>
          </view>
          <text class="kind-tag">{{ pick(selectedLesson.tag, en) }}</text>
        </view>
        <text class="part-line">{{ pick(selectedLesson.fn, en) }}</text>
        <view class="info-row">
          <text class="info-key">{{ t('结构特点') }}</text>
          <text class="info-val">{{ pick(selectedLesson.structure, en) }}</text>
        </view>
        <view class="info-row highlight">
          <text class="info-key">{{ t('课本考点') }}</text>
          <text class="info-val">{{ pick(selectedLesson.tip, en) }}</text>
        </view>
      </view>

      <!-- 未选中结构时的标本概览卡片 -->
      <view v-else :key="specimen" class="card panel fade-up">
        <view class="panel-head">
          <view class="name-wrap">
            <view class="dot-color" :style="{ background: meta.color }" />
            <text class="panel-title">{{ pick(specimenLesson.name, en) }}</text>
            <text v-if="!en" class="name-en">{{ specimenLesson.name.en }}</text>
          </view>
          <text class="kind-tag">{{ pick(specimenLesson.kind, en) }}</text>
        </view>
        <text class="part-line">{{ pick(specimenLesson.summary, en) }}</text>
        <view class="info-row">
          <text class="info-key">{{ t('典型尺寸') }}</text>
          <text class="info-val">{{ pick(specimenLesson.size, en) }}</text>
        </view>
        <view class="info-row highlight">
          <text class="info-key">{{ t('课本考点') }}</text>
          <text class="info-val">{{ pick(specimenLesson.examTip, en) }}</text>
        </view>
        <view class="info-row">
          <text class="info-key">{{ t('趣味知识') }}</text>
          <text class="info-val">{{ pick(specimenLesson.funFact, en) }}</text>
        </view>
      </view>

      <!-- 结构清单 -->
      <view class="card panel">
        <text class="panel-title">{{ t('包含哪些结构') }}</text>
        <view class="part-grid">
          <view
            v-for="item in partChips"
            :key="item.id"
            class="part-chip press"
            :class="{ active: selected === item.id }"
            hover-class="press-on"
            hover-stay-time="80"
            @click="choosePart(item.id)"
          >
            <view class="dot-color small" :style="{ background: item.color }" />
            <text class="part-name">{{ item.name }}</text>
          </view>
        </view>
        <text v-if="meta.fromCellAtelier && modelState === 'realistic'" class="tip">{{ t('3D 细胞模型改编自开源项目 Cell Atelier（MIT License），经简化与量化后供科普教学展示。') }}</text>
        <text v-else-if="modelState === 'simple'" class="tip">{{ t('云端精细模型暂未加载，已先显示本地 3D 示意模型，联网后会自动更新。') }}</text>
        <text v-else class="tip">{{ t('教学示意模型：颜色和各结构比例为便于观察经过艺术化放大。') }}</text>
      </view>
    </view>

    <!-- 对照记忆 -->
    <view v-if="tab === 'compare'" class="compare-wrap fade-up">
      <view v-for="group in COMPARE_GROUPS" :key="group.id" class="card panel">
        <text class="panel-title">{{ pick(group.title, en) }}</text>
        <text class="compare-sub">{{ pick(group.subtitle, en) }}</text>
        <view class="table">
          <view class="tr head">
            <text class="th feat">{{ t('对比项') }}</text>
            <text v-for="(col, ci) in group.columns" :key="ci" class="th">{{ pick(col, en) }}</text>
          </view>
          <view v-for="(row, ri) in group.rows" :key="ri" class="tr">
            <text class="td feat">{{ pick(row.feature, en) }}</text>
            <text v-for="(val, vi) in row.values" :key="vi" class="td">{{ pick(val, en) }}</text>
          </view>
        </view>
        <view class="jump-row">
          <view
            v-for="jump in group.jumps"
            :key="jump.id"
            class="jump-btn press"
            hover-class="press-on"
            hover-stay-time="80"
            @click="jumpToSpecimen(jump.id)"
          >
            <text>{{ pick(jump.label, en) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 引导 -->
    <view v-if="guideStep" class="guide">
      <view v-if="!guideRect" class="guide-mask" @touchmove.stop.prevent="noop" />
      <template v-else>
        <view v-for="(block, at) in blockers" :key="at" class="guide-block" :style="block" @touchmove.stop.prevent="noop" />
        <view class="guide-hole" :style="holeStyle" />
        <view v-if="!guideStep.action" class="guide-block" :style="holeStyle" @click="nextGuide" @touchmove.stop.prevent="noop" />
      </template>
      <view v-if="guideRect" class="guide-card" :style="cardStyle" @touchmove.stop.prevent="noop">
        <view class="guide-top">
          <text class="guide-count">{{ guideIndex + 1 }}/{{ GUIDES.length }}</text>
          <text class="guide-skip press" @click="endGuide">{{ t('跳过') }}</text>
        </view>
        <text class="guide-title">{{ guidePassed ? t('做得好！') : pick(guideStep.title, en) }}</text>
        <text class="guide-text">{{ guidePassed && guideStep.done ? pick(guideStep.done, en) : pick(guideStep.text, en) }}</text>
        <view class="guide-foot">
          <view class="guide-dots">
            <view v-for="(item, at) in GUIDES" :key="at" class="guide-pip" :class="{ on: at === guideIndex }" />
          </view>
          <view class="guide-next press" hover-class="press-on" hover-stay-time="80" @click="nextGuide">
            {{ guideIndex + 1 >= GUIDES.length ? t('知道了') : t('下一步') }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.cell-page { padding-bottom: calc(40px + var(--safe-bottom)); }

.seg {
  position: relative;
  display: flex;
  margin-bottom: 14px;
  padding: 4px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.6);
  box-shadow: inset 0 1px 0 #fff, 0 10px 24px -16px rgba(40, 52, 88, 0.35);
}
.seg-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc((100% - 8px) / 2);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 6px 14px -8px rgba(40, 52, 88, 0.45), inset 0 1px 0 #fff;
  transition: transform 0.42s cubic-bezier(0.34, 1.3, 0.64, 1);
}
.seg-indicator.compare { transform: translateX(100%); }
.seg-item {
  position: relative;
  z-index: 1;
  flex: 1;
  height: 38px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 700;
  line-height: 38px;
  text-align: center;
  white-space: nowrap;
}
.seg-item.active { color: var(--accent-text); }
.theme-dark .seg { border-color: var(--line); background: var(--paper); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 10px 24px -16px rgba(0, 0, 0, 0.6); }
.theme-dark .seg-indicator { background: var(--surface-2); box-shadow: 0 6px 14px -8px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06); }

.specimen-scroll { width: 100%; margin-bottom: 12px; white-space: nowrap; }
.specimen-list { display: inline-flex; gap: 8px; padding: 2px 2px 4px; }
.specimen-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  transition: border-color 0.25s ease, background 0.25s ease, transform 0.25s ease;
}
.specimen-chip.active {
  border-color: #ff9a6b;
  background: var(--accent-soft);
  transform: translateY(-1px);
}
.specimen-name { color: var(--ink); font-size: 13px; font-weight: 700; }
.specimen-chip.active .specimen-name { color: var(--accent-text); }

.stage { padding: 12px 12px 16px; border-radius: 28px; }
.stage-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 28px; padding: 0 4px 8px; }
.stage-hint { flex: 1; min-width: 0; color: var(--muted); font-size: 13px; line-height: 1.4; }
.stage-hint.flash { color: var(--accent-text); font-weight: 700; }
.tools { display: flex; flex: none; gap: 6px; }
.tool { display: flex; width: 34px; height: 34px; align-items: center; justify-content: center; border: 1px solid transparent; border-radius: 11px; background: var(--surface-2); box-sizing: border-box; }
.tool.help { color: var(--muted); font-size: 16px; font-weight: 800; }
.stage-box { position: relative; height: 680rpx; overflow: hidden; border-radius: 20px; background: var(--paper); }
.stage-canvas { display: block; width: 100%; height: 100%; }
.stage-fail { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px; color: var(--muted); font-size: 13px; text-align: center; }

.controls { margin-top: 10px; padding: 0 2px; }
.fold-row { display: flex; align-items: center; gap: 10px; }
.play { flex: none; min-width: 68px; height: 36px; padding: 0 14px; border-radius: 12px; background: linear-gradient(135deg, #ffb45c 0%, #ff7a45 48%, #f15a36 100%); color: #fff; font-size: 13px; font-weight: 750; line-height: 36px; text-align: center; }
.fold-slider { flex: 1; margin: 0 4px; }
.action-row { display: flex; gap: 8px; margin-top: 10px; }
.mini-btn {
  flex: 1;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  color: var(--ink);
  font-size: 13px;
  font-weight: 700;
  line-height: 34px;
  text-align: center;
  transition: border-color 0.25s ease, background 0.25s ease, color 0.25s ease;
}
.mini-btn.on { border-color: #ff9a6b; background: var(--accent-soft); color: var(--accent-text); }

.panel { margin-top: 14px; }
.panel-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.panel-title { display: block; color: var(--ink); font-size: 15px; font-weight: 800; }
.name-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
.name-en { overflow: hidden; color: var(--muted); font-size: 12px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.dot-color { width: 12px; height: 12px; flex: none; border-radius: 50%; }
.dot-color.small { width: 9px; height: 9px; }
.kind-tag { flex: none; padding: 2px 10px; border-radius: 999px; background: var(--accent-soft); color: var(--accent-text); font-size: 11.5px; font-weight: 700; }
.part-line { display: block; margin-top: 10px; color: var(--ink); font-size: 14px; font-weight: 650; line-height: 1.6; }
.info-row { display: flex; align-items: flex-start; gap: 10px; margin-top: 10px; padding: 9px 12px; border-radius: 12px; background: var(--surface-2); }
.info-row.highlight { background: var(--accent-soft); }
.info-key { flex: none; color: var(--accent-text); font-size: 13px; font-weight: 800; line-height: 1.55; }
.info-val { flex: 1; color: var(--ink); font-size: 13px; font-weight: 600; line-height: 1.55; }
.tip { display: block; margin-top: 10px; color: var(--muted); font-size: 12px; line-height: 1.6; }

.part-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.part-chip {
  display: flex;
  width: calc((100% - 16px) / 3);
  align-items: center;
  gap: 6px;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--paper);
  box-sizing: border-box;
  transition: border-color 0.25s ease, background 0.25s ease;
}
.part-chip.active { border-color: #ff9a6b; background: var(--accent-soft); }
.part-name { overflow: hidden; color: var(--ink); font-size: 12.5px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.part-chip.active .part-name { color: var(--accent-text); }

/* 对照记忆表 */
.compare-wrap { display: flex; flex-direction: column; }
.compare-sub { display: block; margin-top: 4px; color: var(--muted); font-size: 12.5px; line-height: 1.5; }
.table { margin-top: 12px; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
.tr { display: flex; border-top: 1px solid var(--line); }
.tr.head { border-top: none; background: var(--surface-2); }
.th, .td {
  flex: 1;
  padding: 9px 6px;
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
  box-sizing: border-box;
}
.th { color: var(--ink); font-weight: 800; }
.td { color: var(--ink); font-weight: 600; }
.th.feat, .td.feat { flex: 1.15; text-align: left; padding-left: 10px; color: var(--muted); font-weight: 750; background: var(--surface-2); }
.jump-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.jump-btn {
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12.5px;
  font-weight: 750;
}

/* 引导 */
.guide { position: fixed; inset: 0; z-index: 70; pointer-events: none; }
.guide-mask { position: absolute; inset: 0; background: rgba(15, 18, 30, 0.62); pointer-events: auto; }
.guide-block { position: fixed; pointer-events: auto; }
.guide-hole {
  position: fixed;
  border-radius: 18px;
  box-shadow: 0 0 0 3000px rgba(15, 18, 30, 0.62), 0 0 0 2px rgba(255, 255, 255, 0.9);
  pointer-events: none;
  transition: left 0.3s ease, top 0.3s ease, width 0.3s ease, height 0.3s ease;
}
.guide-card {
  position: fixed;
  left: 20px;
  right: 20px;
  z-index: 2;
  padding: 16px 18px 14px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 18px 40px -16px rgba(15, 18, 30, 0.5);
  pointer-events: auto;
  animation: fade-up 0.3s ease;
}
.guide-top { display: flex; align-items: center; justify-content: space-between; }
.guide-count { color: #ff7a45; font-size: 12px; font-weight: 750; }
.guide-skip { padding: 2px 0 2px 12px; color: #8a93a3; font-size: 13px; }
.guide-title { display: block; margin-top: 6px; color: #1c2430; font-size: 17px; font-weight: 800; }
.guide-text { display: block; margin-top: 6px; color: #4a5363; font-size: 14px; line-height: 1.6; }
.guide-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; }
.guide-dots { display: flex; gap: 5px; }
.guide-pip { width: 6px; height: 6px; border-radius: 3px; background: #dde2ea; transition: width 0.25s ease, background 0.25s ease; }
.guide-pip.on { width: 16px; background: #ff7a45; }
.guide-next { padding: 8px 18px; border-radius: 999px; background: #1c2430; color: #ffffff; font-size: 14px; font-weight: 700; }

.fade-up { animation: fade-up 0.35s ease; }
@keyframes fade-up {
  0% { opacity: 0; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
}
</style>
