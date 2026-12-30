import { computed, ref, watch, type InjectionKey } from 'vue'
import { isEn, t } from '@/i18n'
import { bookBy, books, unitWords } from './books'
import { bookWins, emptyRun, restoreJourney, runId, stages } from './campaign'
import { fieldSpots, hostAtUnit, type Field } from './field'
import { missions } from './talks'
import { playOfUnit } from './play'
import type { TownSave } from './game'
import type { useTune } from './tune'
import type { useVoice } from './voice'

const SAVE = 'uday-phonics-journey-v1'
export const expeditionKey: InjectionKey<ReturnType<typeof useExpedition>> = Symbol('phonics-field')

export function useExpedition(legacy: TownSave, audio: ReturnType<typeof useVoice>, tune: ReturnType<typeof useTune>) {
  function load() {
    try { return restoreJourney(uni.getStorageSync(SAVE) || null, legacy) }
    catch { return restoreJourney(null, legacy) }
  }
  const data = ref(load())
  const saveFailed = ref(false)
  const panel = ref<'' | 'book' | 'lesson' | 'won'>('')
  const selected = ref(-1)
  const book = computed(() => bookBy(data.value.book)!)
  const unit = computed(() => book.value.units[data.value.unit])
  const id = computed(() => runId(book.value.id, data.value.unit))
  const run = computed(() => data.value.runs[id.value])
  const words = computed(() => unitWords(unit.value))
  const play = computed(() => playOfUnit(unit.value))
  const mission = computed(() => missions[unit.value.zh][isEn() ? 1 : 0])
  const wins = computed(() => bookWins(data.value, book.value))
  const stage = computed(() => stages[run.value.step])
  const sites = computed(() => fieldSpots(unit.value))
  const flags = computed(() => {
    const visited = new Set<string>()
    return books.flatMap(b => b.units.flatMap((u, i) => {
      if (visited.has(u.spot) || !data.value.runs[runId(b.id, i)]?.best) return []
      visited.add(u.spot)
      return [hostAtUnit(u)]
    }))
  })
  const field = computed<Field>(() => ({
    name: play.value.host, theme: unit.value.theme, host: hostAtUnit(unit.value), flags: flags.value,
    spots: run.value.step > 0 && run.value.step < 8 ? sites.value : [],
    collected: run.value.collected, pending: run.value.pending, parcel: run.value.parcel,
    buddy: data.value.buddy, wings: wins.value >= 3, crown: wins.value === book.value.units.length,
    ready: stage.value === 'intro' || stage.value === 'reply' || stage.value === 'won' || run.value.parcel >= 0,
  }))
  const title = computed(() => {
    if (stage.value === 'intro') return t('找{name}接任务', { name: play.value.host })
    if (stage.value === 'won') return t('任务完成')
    if (stage.value === 'reply') return t('找{name}交任务', { name: play.value.host })
    if (run.value.parcel >= 0) return t('把{word}送给{name}', { word: unit.value.words[run.value.parcel], name: play.value.host })
    return mission.value
  })
  function save() {
    try { uni.setStorageSync(SAVE, data.value); saveFailed.value = false }
    catch { saveFailed.value = true }
  }
  function choose(bookId: string, index: number, replay = false) {
    if (!bookBy(bookId)?.units[index]) return
    data.value.book = bookId
    data.value.unit = index
    const prior = run.value
    if (!prior || replay) data.value.runs[id.value] = { ...emptyRun(), best: prior?.best || 0 }
    selected.value = -1
    save()
  }
  choose(data.value.book, data.value.unit)
  watch(() => book.value.id, id => audio.open(id), { immediate: true })
  return { data, book, unit, play, words, id, run, wins, stage, sites, field, title, mission,
    save, saveFailed, panel, selected, choose, audio, tune }
}
