// 交互短音效是现场合成的原创音。没有循环背景音，也不使用现成曲库。
type AudioParam = {
  value: number
  setValueAtTime(v: number, t: number): void
  exponentialRampToValueAtTime(v: number, t: number): void
}
type Osc = { type: string; frequency: AudioParam; connect(n: unknown): void; start(t: number): void; stop(t: number): void }
type Gain = { gain: AudioParam; connect(n: unknown): void }
type Ctx = {
  currentTime: number
  destination: unknown
  createOscillator(): Osc
  createGain(): Gain
  suspend(): void
  resume(): void
  close(): void
}

export function useTune() {
  let ctx: Ctx | undefined

  function ensure() {
    if (ctx) return ctx
    const api = wx as unknown as { createWebAudioContext?: () => Ctx }
    if (!api.createWebAudioContext) return
    try { ctx = api.createWebAudioContext() } catch { ctx = undefined }
    return ctx
  }

  function tone(freq: number, dur: number, volume: number, type = 'sine', attack = 0.04) {
    const audio = ensure()
    if (!audio) return
    const now = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), now + attack)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now)
    osc.stop(now + dur + 0.04)
  }

  function start() {
    ensure()
    try { ctx?.resume() } catch { /* 有的环境要等第一次点击 */ }
  }
  function hide() {
    try { ctx?.suspend() } catch { /* ignore */ }
  }
  function tap() { tone(660, 0.07, 0.03) }
  function hop() { tone(392, 0.1, 0.035); tone(523, 0.14, 0.028) }
  function swing() { tone(247, 0.08, 0.03, 'triangle'); tone(196, 0.12, 0.024, 'triangle') }
  function loot() { tone(523, 0.1, 0.032); tone(659, 0.12, 0.028); tone(784, 0.16, 0.024) }
  function hurt() { tone(196, 0.18, 0.034); tone(147, 0.2, 0.022) }
  function ok() { tone(523, 0.1, 0.03); tone(659, 0.14, 0.026) }
  function bad() { tone(196, 0.14, 0.03) }
  function prize() { tone(392, 0.12, 0.03); tone(523, 0.14, 0.028); tone(659, 0.2, 0.024) }
  function plant() { tone(330, 0.12, 0.028); tone(392, 0.16, 0.022) }
  function water() { tone(440, 0.1, 0.024); tone(494, 0.14, 0.02) }
  function harvest() { tone(349, 0.1, 0.028); tone(440, 0.12, 0.024); tone(523, 0.16, 0.022) }
  function chop() { tone(147, 0.09, 0.03, 'triangle') }
  function splash() { tone(294, 0.16, 0.026); tone(349, 0.12, 0.02) }
  function pet() { tone(587, 0.1, 0.028); tone(698, 0.14, 0.022) }
  function talk() { tone(440, 0.09, 0.024) }
  function place() { tone(262, 0.1, 0.026) }
  function upgrade() { tone(330, 0.12, 0.028); tone(415, 0.14, 0.024); tone(523, 0.18, 0.022) }
  function dash() { tone(392, 0.08, 0.03); tone(523, 0.12, 0.024) }
  function whistle() { tone(784, 0.22, 0.03); tone(659, 0.18, 0.02) }
  function chest() { tone(330, 0.1, 0.028); tone(415, 0.12, 0.024); tone(523, 0.18, 0.022) }
  function dispose() {
    hide()
    try { ctx?.close() } catch { /* ignore */ }
    ctx = undefined
  }
  return {
    start, hide, dispose,
    tap, hop, swing, loot, hurt, ok, bad, prize,
    plant, water, harvest, chop, splash, pet, talk, place, upgrade, dash, whistle, chest,
  }
}
