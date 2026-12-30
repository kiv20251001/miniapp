<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { isEn, t } from '@/i18n'
import { books } from './books'
import { ipa, wordKey } from './lessons'
import { advance, bookWins, challenge, lamps, nextStop, pets, runId, score, unlocked, wordAudio } from './campaign'
import { expeditionKey } from './expedition'
import { actionFor } from './field'
import { useTrail } from './useTrail'

const props = defineProps<{ active: boolean }>()
const emit = defineEmits<{ collected: [word: string]; resized: [] }>()
const { data, book, unit, run, id, words, play, mission, saveFailed, save, choose, wins, panel,
  selected, sites, audio, tune, stage: checkpoint } = inject(expeditionKey)!
const en = computed(isEn)
const volume = ref(book.value)
const menu = computed(() => panel.value === 'book')
const owned = computed(() => unlocked(data.value))
const stars = computed(() => Object.values(data.value.runs).reduce((n, r) => n + r.best, 0))
const next = computed(() => nextStop(data.value))
const bookPet = computed(() => pets[books.indexOf(book.value)])
const newPet = ref('')
const rewardHint = computed(() => {
  if (newPet.value) return t('新伙伴 {pet}', { pet: newPet.value })
  if (!wins.value) return t('本关伙伴：{pet}', { pet: bookPet.value })
  if (wins.value < 3) return t('再过{n}关，伙伴长翅膀', { n: 3 - wins.value })
  const left = book.value.units.length - wins.value
  return left ? t('再过{n}关，戴上星冠', { n: left }) : t('本册全亮！')
})
const help = ref(false)
const cue = ref(false)
const found = ref(false)
const placed = ref<number[]>([])
const bad = ref(-1)
const busy = ref(false)
const flipped = ref(false)
const { status, playing } = audio
function currentRound() {
  const spot = sites.value[selected.value]
  return spot && ['hunt', 'repair', 'build'].includes(checkpoint.value)
    ? challenge(unit.value, run.value.step, spot.index, actionFor(spot))
    : challenge(unit.value, run.value.step)
}
const round = ref(currentRound())
const stage = computed(() => round.value.stage)
const lights = computed(() => lamps[run.value.step])
const talking = computed(() => stage.value === 'intro' || stage.value === 'meeting')
const turns = computed(() => stage.value === 'intro' ? play.value.turns.slice(0, 2) : play.value.turns.slice(2, 4))
const choosing = computed(() => !!round.value.cards.length && !found.value)
const memorizing = computed(() => choosing.value && round.value.memory && !flipped.value)
const highlight = computed(() => help.value || cue.value)
const remaining = computed(() => round.value.answer[placed.value.length])
const hintTile = computed(() => {
  if (busy.value || (!highlight.value && !found.value)) return -1
  return round.value.tray.findIndex((s, i) => !placed.value.includes(i) && s === remaining.value)
})
const assembled = computed(() => round.value.answer.map((s, i) => i < placed.value.length ? s : '＿').join(stage.value === 'reply' ? ' ' : ''))
const instruction = computed(() => {
  if (busy.value) return stage.value === 'reply' ? t('回信送达！') : t('学会了这个词')
  if (talking.value) return stage.value === 'intro' ? t('找六个金色标记，顺序随你') : t('还差三个，接着探索吧')
  if (stage.value === 'won') return t('任务完成')
  if (bad.value >= 0) return t('再听听，试试下一块')
  if (stage.value === 'listen') return t('听一听，点出这个词')
  if (memorizing.value) return t('记住三张卡的位置')
  if (choosing.value && flipped.value) return t('翻出刚才的单词')
  if (choosing.value) return stage.value === 'hunt' ? t('从三张卡里找出单词') : t('选出缺少的音块')
  if (stage.value === 'build') return t('用音块拼出单词')
  if (stage.value === 'reply') return t('轮到你来演，把这句话排好')
  return t('从左往右点亮音块，合起来读')
})
const clue = computed(() => {
  if (stage.value === 'reply') return highlight.value || en.value ? play.value.reply : play.value.replyZh
  const { word, mask } = round.value
  const show = highlight.value || found.value || en.value || run.value.step === 1 || status.value !== 'ready'
  if (!show) return stage.value === 'repair' ? `${mask} · ${word.zh}` : word.zh
  const text = stage.value === 'repair' && choosing.value && !highlight.value ? `${mask} → ${word.text}` : word.text
  return en.value ? text : `${text} · ${word.zh}`
})
const assist = computed(() => {
  if (talking.value) return t('点对话再听一遍，点橙色按钮出发。')
  if (stage.value === 'won') return t('全对得三星，错三次以内得两星。重玩保留最高星。')
  if (memorizing.value) return t('记住三张卡的位置')
  if (choosing.value) return t('点亮黄色卡片')
  return t('下一块是 {part}', { part: remaining.value || '✓' })
})
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true
const { failed, resize, touch } = useTrail(() => alive && props.active && panel.value === 'won', () => ({
  unit: unit.value, lights: lights.value, talking: talking.value, buddy: data.value.buddy,
  won: stage.value === 'won', wings: wins.value >= 3, crown: wins.value === book.value.units.length,
  cards: [], hidden: false, moving: 0, hint: -1, bad: -1,
}), selectCard)

function resetRound() {
  clearTimeout(timer)
  audio.stop()
  busy.value = found.value = cue.value = help.value = false
  placed.value = []
  bad.value = -1
  flipped.value = false
  round.value = currentRound()
}
function selectUnit(bookId: string, i: number, replay = false) {
  if (busy.value) return
  choose(bookId, i, replay)
  newPet.value = ''
  close()
}
function close() {
  if (busy.value) return
  audio.stop()
  panel.value = ''
}
function toggleMenu() {
  if (busy.value) return
  audio.stop()
  volume.value = book.value
  if (menu.value) close()
  else panel.value = 'book'
  tune.tap()
}
function equip(pet: string) {
  if (!pet) return
  data.value.buddy = pet
  tune.pet()
  save()
  close()
}
function listen() {
  if (busy.value || menu.value) return
  if (stage.value === 'reply' || stage.value === 'won') void audio.say(play.value.reply)
  else if (talking.value) void audio.say(turns.value.map(line => line.en))
  else void audio.say(wordAudio(round.value.word))
}
function vibrate(type: 'light' | 'medium' | 'heavy') {
  uni.vibrateShort({ type, fail: () => {} })
}
function finish() {
  clearTimeout(timer)
  const first = stage.value === 'reply' && !wins.value
  const before = run.value
  const after = advance(before, selected.value)
  const added = after.collected.length > before.collected.length
  data.value.runs[id.value] = after
  if (added) {
    emit('collected', round.value.word.text)
    selected.value = -1
  }
  if (first) data.value.buddy = newPet.value = bookPet.value
  save()
  resetRound()
  if (stage.value === 'won') {
    panel.value = 'won'
    if (props.active && alive) { tune.prize(); vibrate('medium') }
  } else if (stage.value !== 'meeting' && selected.value < 0) close()
  else if (props.active && alive && !memorizing.value) listen()
}
function depart() {
  if (!talking.value || busy.value) return
  tune.talk()
  finish()
}
function miss(i: number) {
  run.value.missed = true
  run.value.misses++
  run.value.streak = 0
  save()
  cue.value = true
  bad.value = i
  tune.bad()
  vibrate('heavy')
  listen()
  timer = setTimeout(() => { bad.value = -1 }, 400)
}
// 等示范音读完再进下一步，避免长句被切断；录音异常时最多等十六秒。
function finishAfter(ms: number) {
  const limit = Date.now() + 16000
  const check = () => {
    if (playing.value && Date.now() < limit) timer = setTimeout(check, 150)
    else finish()
  }
  timer = setTimeout(check, ms)
}
function confirmWord() {
  busy.value = true
  tune.ok()
  vibrate('medium')
  finishAfter(850)
}
function catchWord(i: number) {
  if (busy.value || bad.value >= 0) return
  if (i !== selected.value) { miss(i); return }
  listen()
  confirmWord()
}
function selectCard(i: number) {
  if (busy.value || bad.value >= 0 || menu.value) return
  if (memorizing.value) {
    const word = words.value.find(w => w.text === round.value.cards[i])
    if (word) void audio.say(wordAudio(word))
    return
  }
  if (!choosing.value) {
    if (words.value[i]) void audio.say(wordAudio(words.value[i]))
    return
  }
  if (i < 0) { cue.value = true; return }
  if (round.value.cards[i] !== round.value.correct) { miss(i); return }
  if (stage.value === 'repair' || round.value.memory) {
    cue.value = true
    listen()
    confirmWord()
    return
  }
  found.value = true
  cue.value = help.value = false
  tune.loot()
  vibrate('light')
  listen()
}
function pick(i: number) {
  if (busy.value || bad.value >= 0 || choosing.value || placed.value.includes(i)) return
  const { tray, answer, word } = round.value
  if (tray[i] !== remaining.value) { miss(i); return }
  const sound = word.parts[placed.value.length]?.sound
  placed.value.push(i)
  cue.value = false
  const done = placed.value.length === answer.length
  if (stage.value === 'reply') void audio.say(done ? play.value.reply : wordKey(tray[i]))
  else if (done) void audio.say(sound ? ['/' + sound, word.text] : word.text)
  else if (sound) void audio.say('/' + sound)
  else tune.tap()
  if (!done) { vibrate('light'); return }
  busy.value = true
  help.value = false
  vibrate('medium')
  tune.ok()
  finishAfter(1100)
}
function retry() {
  void audio.prepare().then(() => { if (alive && props.active) listen() })
}
function suspend() {
  if (busy.value) finish()
  clearTimeout(timer)
  bad.value = -1
  audio.stop()
}
watch([stage, found, help, status, en, clue, instruction, saveFailed, () => stage.value === 'reply' && assembled.value], () => {
  if (panel.value === 'won') resize()
  else emit('resized')
})
watch(() => props.active, active => { if (!active) suspend() })
onMounted(() => {
  if (panel.value === 'lesson' && !memorizing.value) listen()
  emit('resized')
})
onBeforeUnmount(() => { alive = false; suspend() })
</script>

<template>
  <view class="adventure" :class="{ encounter: panel === 'lesson' }">
    <view v-if="stage !== 'listen' || menu" class="hud">
      <view class="key press" hover-class="press-on" hover-stay-time="80" @click="close">{{ t('回地图') }}</view>
      <text class="title">{{ panel === 'lesson' ? mission : t(book.zh) + ' · ' + t(unit.zh) }}</text>
      <text v-if="menu" class="stars">★ {{ stars }}</text>
      <view v-if="!menu" class="key press" hover-class="press-on" hover-stay-time="80" @click="help = !help">?</view>
    </view>
    <view v-if="menu" class="atlas">
      <view class="spread"><text>{{ t('人教版') }}</text><text>{{ t('本册点亮') }} {{ bookWins(data, volume) }}/{{ volume.units.length }}</text></view>
      <view class="volumes">
        <view v-for="v in books" :key="v.id" class="key press" :class="{ picked: volume.id === v.id }" hover-class="press-on" hover-stay-time="80" @click="volume = v">{{ t(v.zh) }}</view>
      </view>
      <view v-for="(u, i) in volume.units" :key="u.zh" class="stop press" :class="{ here: volume.id === data.book && data.unit === i }" hover-class="press-on" hover-stay-time="80" @click="selectUnit(volume.id, i)">
        <text class="number">{{ i + 1 }}</text>
        <text class="title">{{ t(u.zh) }}</text>
        <text v-if="data.runs[runId(volume.id, i)]?.best" class="earned">{{ '★'.repeat(data.runs[runId(volume.id, i)].best) }}</text>
        <text v-else-if="data.runs[runId(volume.id, i)]?.step">{{ lamps[data.runs[runId(volume.id, i)].step] }}/6</text>
        <text>›</text>
      </view>
      <view class="caption">{{ t('每册首胜解锁伙伴，集齐本册得星冠') }}</view>
      <view class="volumes">
        <view v-for="(pet, i) in owned" :key="i" class="key press" :class="{ muted: !pet, picked: pet && data.buddy === pet }" hover-class="press-on" hover-stay-time="80" @click="equip(pet)">{{ pet || '◇ ' + pets[i] }}</view>
      </view>
      <view class="secondary press" hover-class="press-on" hover-stay-time="80" @click="close">{{ t('回地图') }} ›</view>
    </view>
    <template v-else>
      <view v-if="panel === 'won'" class="mission">
        <text class="title">{{ mission }}</text>
        <text class="chain" v-if="run.streak > 1">{{ t('{n}连对', { n: run.streak }) }}</text>
        <text>{{ lights }}/6</text>
      </view>
      <view v-if="panel === 'won'" class="map">
        <canvas id="album" type="2d" class="canvas" @touchend="touch" />
        <view v-if="failed" class="retry press" hover-class="press-on" hover-stay-time="80" @click="resize">{{ t('点这里重新打开地图') }}</view>
      </view>
      <view v-if="stage === 'listen'" class="quick">
        <view class="spread">
          <view class="listen press" hover-class="press-on" hover-stay-time="80" @click="listen">♪ {{ instruction }}</view>
          <text v-if="highlight || busy || status !== 'ready'">{{ round.word.text }}</text>
          <text v-else-if="!en">{{ round.word.zh }}</text>
          <view class="key press" hover-class="press-on" hover-stay-time="80" @click="close">×</view>
        </view>
        <view class="recap">
          <view v-for="(word, i) in words" :key="word.text" class="key press" :class="{ picked: (busy || highlight) && i === selected, shake: bad === i }" hover-class="press-on" hover-stay-time="80" @click="catchWord(i)">{{ word.text }}</view>
        </view>
      </view>
      <view v-else class="desk">
        <view v-if="help" class="assist fade-up" @click="help = false">{{ assist }} ×</view>
        <view v-if="talking" class="fade-up">
          <view v-for="line in turns" :key="line.who" class="speech press" :class="{ speaking: playing === line.en }" hover-class="press-on" hover-stay-time="80" @click="audio.say(line.en)">
            <text class="speaker">{{ line.who }}</text>
            <view class="title">{{ line.en }}<text v-if="!en" class="sub">{{ line.zh }}</text></view>
          </view>
          <view class="spread">
            <view class="caption">{{ instruction }}<text v-if="stage === 'intro'" class="sub earned">{{ rewardHint }}</text></view>
            <view class="primary press" hover-class="press-on" hover-stay-time="80" @click="depart">{{ stage === 'intro' ? t('出发') : t('继续前进') }} ›</view>
          </view>
        </view>
        <view v-else-if="stage === 'won'" class="won fade-up">
          <view class="result">{{ '★'.repeat(score(run)) }}{{ '☆'.repeat(3 - score(run)) }} · {{ !next ? t('全部点亮！') : wins === book.units.length ? t('本册全亮！') : t('任务完成') }}</view>
          <view class="caption">{{ t('最佳连对 {n}', { n: run.longest }) }} · {{ rewardHint }}</view>
          <view class="recap">
            <view v-for="word in words" :key="word.text" class="key press" hover-class="press-on" hover-stay-time="80" @click="audio.say(wordAudio(word))">{{ word.text }}</view>
          </view>
          <view class="spread">
            <view class="key press" hover-class="press-on" hover-stay-time="80" @click="selectUnit(book.id, data.unit, true)">{{ t('再挑战') }}</view>
            <view v-if="next" class="primary press" hover-class="press-on" hover-stay-time="80" @click="selectUnit(next.book.id, next.i)">{{ t('下一站') }} · {{ t(next.unit.zh) }} ›</view>
            <view v-else class="primary press" hover-class="press-on" hover-stay-time="80" @click="toggleMenu">{{ t('课本') }} ›</view>
          </view>
        </view>
        <template v-else>
          <view class="spread">
            <view class="title" :class="{ success: busy, error: bad >= 0 }">
              <text class="caption">{{ instruction }}</text>
              <text v-if="!memorizing" class="question">{{ busy && stage === 'reply' ? play.reply : clue }}</text>
            </view>
            <view v-if="memorizing" class="primary press" hover-class="press-on" hover-stay-time="80" @click="flipped = true; help = false; listen()">{{ t('记好了') }} ›</view>
            <view v-else class="listen press" :class="{ playing }" hover-class="press-on" hover-stay-time="80" @click="listen">♪ {{ t('听一听') }}</view>
          </view>
          <view v-if="choosing" class="tray">
            <view v-for="(card, i) in round.cards" :key="i" class="tile press" :class="{ lit: highlight && !memorizing && card === round.correct, shake: bad === i }" hover-class="press-on" hover-stay-time="80" @click="selectCard(i)">{{ flipped && !highlight ? '?' : card }}</view>
          </view>
          <view v-else>
            <view v-if="stage === 'reply' || stage === 'build'" class="answer">{{ assembled }}</view>
            <view class="tray">
              <view v-for="(part, i) in round.tray" :key="i" class="tile press" :class="{ used: placed.includes(i), lit: i === hintTile, shake: i === bad }" hover-class="press-on" hover-stay-time="80" @click="pick(i)">
                {{ part }}
                <text v-if="found" class="ipa">{{ round.word.parts[i].sound ? '/' + ipa[round.word.parts[i].sound] + '/' : t('静音') }}</text>
              </view>
            </view>
          </view>
        </template>
        <view v-if="status === 'error'" class="notice press" hover-class="press-on" hover-stay-time="80" @click="retry">{{ t('语音未就绪，点此重试') }}</view>
        <view v-if="saveFailed" class="notice">{{ t('本机保存失败，离开后可能丢失进度') }}</view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
:host { display: flex; flex-direction: column; }
.quick { color: #fff4d1; padding: 5px; }
.quick .key, .quick .listen { padding: 5px 7px; font-size: 12px; }
.adventure { display: flex; flex: 1; flex-direction: column; color: #513442; background: #533943; border: 3px solid #493240; border-radius: 19px; overflow: hidden; box-shadow: 0 5px #392737, 0 9px 16px #4c303021; font-size: 14px; font-weight: 700; }
.adventure.encounter { flex: none; border: 0; border-radius: 0; box-shadow: none; }
.hud, .spread, .mission, .speech, .stop { display: flex; align-items: center; gap: 8px; }
.spread { justify-content: space-between; }
.hud { color: #fff4d8; padding: 6px 8px; background: #69483f; }
.title { flex: 1; min-width: 0; line-height: 1.35; }
.stars { color: #ffda69; }
.key, .primary, .listen, .tile, .secondary { text-align: center; border-radius: 10px; background: #ffe09a; color: #633833; box-shadow: inset 0 2px #fff4cb, 0 3px #b87346; padding: 7px 10px; font-weight: 800; }
.key { min-width: 14px; font-size: 13px; }
.primary, .key.picked { background: #f47337; color: #fff; box-shadow: inset 0 2px #ffa35a, 0 3px #ae4541; }
.primary { padding: 10px 14px; font-size: 16px; }
.mission { padding: 8px 10px; background: #ffedb7; color: #6c452b; }
.chain, .earned { color: #b74d23; }
.map { flex: 1 0 auto; position: relative; padding-top: 95%; background: #a7d568; }
.canvas, .retry { position: absolute; width: 100%; height: 100%; left: 0; top: 0; }
.retry { display: flex; align-items: center; justify-content: center; }
.desk, .atlas { padding: 11px 12px 14px; background: #fff4d5; }
.desk { margin: 4px; border: 2px solid #f3bf73; border-radius: 12px; }
.speech { align-items: flex-start; margin-bottom: 10px; font-size: 16px; }
.sub, .caption { display: block; font-size: 13px; font-weight: 600; line-height: 1.4; color: #815942; }
.speaker { font-size: 13px; background: #ffe0a2; color: #813c29; border-radius: 7px; padding: 4px; min-width: 36px; text-align: center; }
.speech:nth-child(2) .speaker { color: #246c62; background: #c6efd5; }
.speech.speaking .title { color: #b74d23; }
.question, .answer { display: block; font-size: 18px; font-weight: 800; }
.listen { color: white; background: #267c6b; box-shadow: 0 3px #275449; flex: none; }
.playing { background: #dc6329; }
.assist { border-radius: 8px; padding: 8px; background: #ffdb81; margin-bottom: 8px; }
.answer { margin: 8px 0; color: #267c6b; letter-spacing: 1px; text-align: center; }
.tray, .recap, .volumes { display: flex; gap: 8px 6px; flex-wrap: wrap; margin: 10px 0 3px; justify-content: center; }
.tile { flex: 1 0 auto; min-width: 24px; padding: 9px 7px; background: #fffefa; border: 2px solid #bc8053; font-size: 18px; transition: transform .25s, background .25s; }
.ipa { display: block; font-size: 12px; font-weight: 500; }
.used { color: #38745b; background: #c7eab3; border-color: #80b577; box-shadow: none; }
.lit { border-color: #ff9a6b; background: #ffdc7f; transform: translateY(-2px); }
.error, .error .caption, .notice { color: #bd4329; }
.success, .success .caption { color: #197951; }
.notice { margin-top: 10px; font-size: 12px; text-align: center; }
.shake { animation: shake .4s; color: #f15a36; }
@keyframes shake { 25%, 75% { transform: translateX(-8px); } 50% { transform: translateX(8px); } }
.fade-up { animation: fade-up .35s; }
@keyframes fade-up { from { opacity: 0; transform: translateY(6px); } }
.won { text-align: center; }
.result { font-size: 21px; color: #b64a1e; margin-bottom: 4px; }
.recap, .volumes { margin-bottom: 16px; }
.atlas { flex: 1; }
.volumes .key { flex: 1 0 21%; box-sizing: border-box; padding: 8px 3px; }
.stop { padding: 8px; margin: 6px 0; background: #fffdf0; border: 2px solid #efd198; border-radius: 12px; }
.stop.here { border-color: #ef7f38; background: #ffdf89; }
.number { background: #5f443d; color: #fff2c5; border-radius: 50%; width: 25px; line-height: 25px; text-align: center; }
.atlas .caption { margin-top: 14px; }
.muted { background: #ededdf; box-shadow: 0 2px #cbbca4; color: #877967; }
.secondary { margin: 14px auto 4px; color: #246c62; background: #c6efd5; box-shadow: 0 3px #71ad8e; }
</style>
