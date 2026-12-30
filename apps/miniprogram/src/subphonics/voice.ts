import { ref } from 'vue'
import { cloudFile } from '@/config'
import { packOf, talkPack, TOWN_PACK, WORD_PACK } from './clips'

type Files = {
  readFile(opts: { filePath: string; success(r: { data: ArrayBuffer }): void; fail(e: unknown): void }): void
  writeFileSync(path: string, data: ArrayBuffer): void
  unlink(opts: { filePath: string; fail(e: unknown): void }): void
  copyFile(opts: { srcPath: string; destPath: string; fail(e: unknown): void }): void
}
type Platform = {
  env: { USER_DATA_PATH: string }
  getFileSystemManager(): Files
  cloud?: { downloadFile(opts: { fileID: string; success(r: { tempFilePath: string }): void; fail(e: unknown): void }): void }
}

type Clips = (key: string) => ArrayBuffer | undefined
export function unpack(data: ArrayBuffer): Clips {
  const bytes = new Uint8Array(data)
  if (String.fromCharCode(...bytes.subarray(0, 4)) !== 'UPH1') throw Error('Invalid voice pack')
  const start = 8 + new DataView(data).getUint32(4, true)
  if (start > Math.min(24000, bytes.length)) throw Error('Invalid voice index')
  const index: Record<string, [number, number]> = JSON.parse(String.fromCharCode(...bytes.subarray(8, start)))
  let offset = 0
  for (const [key, [p, size]] of Object.entries(index)) {
    if (p !== offset || !Number.isInteger(size) || size < 100 || bytes[start + p] !== 255) throw Error(`Invalid clip ${key}`)
    offset += size
  }
  if (start + offset !== bytes.length) throw Error('Incomplete voice pack')
  return (key: string) => {
    if (!index[key]) return undefined
    const [p, size] = index[key]
    return data.slice(start + p, start + p + size)
  }
}

export function useVoice() {
  const api = wx as unknown as Platform
  const fs = api.getFileSystemManager()
  const root = api.env.USER_DATA_PATH
  const status = ref<'loading' | 'ready' | 'error'>('loading')
  const playing = ref('')
  // 小镇基础音和单词包常驻，对话包只留当前这一册。
  const packs = new Map<string, Promise<Clips>>()
  let book = ''
  let active: (() => void) | undefined
  let serial = 0
  let disposed = false
  const ignore = () => {}
  const read = (filePath: string) => new Promise<ArrayBuffer>((resolve, reject) => {
    fs.readFile({ filePath, success: res => resolve(res.data), fail: reject })
  })

  async function load(name: string) {
    const source = cloudFile(`phonics/${name}.bin`)
    const tag = [...source].reduce((a, ch) => (31 * a + ch.charCodeAt(0)) >>> 0, 0)
    const cache = `${root}/${name}-${tag}.bin`
    try {
      return unpack(await read(cache))
    } catch {
      if (!api.cloud || !source) throw Error('Cloud storage unavailable')
      const temp = await new Promise<string>((resolve, reject) => {
        api.cloud!.downloadFile({ fileID: source, success: r => resolve(r.tempFilePath), fail: reject })
      })
      const clips = unpack(await read(temp))
      fs.copyFile({ srcPath: temp, destPath: cache, fail: ignore })
      return clips
    }
  }
  /** 同一个包只下载一次；失败后不缓存，下次播放或点重试会重新下载。 */
  function pack(name: string) {
    let job = packs.get(name)
    if (!job) {
      job = load(name)
      packs.set(name, job)
      job.catch(() => { if (packs.get(name) === job) packs.delete(name) })
    }
    return job
  }
  function preload() {
    if (disposed) return
    pack(WORD_PACK).catch(ignore)
    if (book) pack(talkPack(book)).catch(ignore)
  }

  /** 换课本时提前下载这一册的对话。 */
  function open(id: string) {
    if (book && book !== id) packs.delete(talkPack(book))
    book = id
    if (status.value === 'ready') preload()
  }

  async function prepare() {
    status.value = 'loading'
    try {
      await pack(TOWN_PACK)
      if (disposed) return
      status.value = 'ready'
      preload()
    } catch { status.value = 'error' }
  }

  function stop() {
    serial++
    active?.()
    playing.value = ''
  }

  // 每段只写几 KB；用播放结束回调串联，切题、离开和快速连点都会取消旧队列。
  async function say(keys: string | string[]) {
    stop()
    const id = serial
    const current = () => serial === id && !disposed
    for (const key of typeof keys === 'string' ? [keys] : keys) {
      if (!current()) break
      let path = ''
      try {
        const clip = (await pack(packOf(key, book)))(key)
        if (!current()) break
        if (!clip) throw Error(`No recording: ${key}`)
        status.value = 'ready'
        path = `${root}/town-${Date.now()}-${id}.mp3`
        fs.writeFileSync(path, clip)
        playing.value = key
        await new Promise<void>((resolve, reject) => {
          const player = uni.createInnerAudioContext()
          const timer = setTimeout(() => finish(true), 20000)
          function finish(failed = false) {
            if (active !== cancel) return
            active = undefined
            clearTimeout(timer)
            player.destroy()
            playing.value = ''
            failed ? reject(Error('Playback failed')) : resolve()
          }
          const cancel = () => finish()
          active = cancel
          player.onEnded(cancel)
          player.onError(() => finish(true))
          player.obeyMuteSwitch = false
          player.src = path
          player.play()
        })
      } catch {
        if (serial === id) {
          stop()
          status.value = 'error'
        }
        break
      } finally {
        if (path) fs.unlink({ filePath: path, fail: ignore })
      }
    }
  }

  return { status, playing, say, stop, prepare, open, dispose() { disposed = true; stop(); packs.clear() } }
}
