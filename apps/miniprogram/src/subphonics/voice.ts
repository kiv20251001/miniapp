import { ref } from 'vue'
import { cloudFile } from '@/config'
import { voiceKeys } from './lessons'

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

export function unpack(data: ArrayBuffer) {
  const bytes = new Uint8Array(data)
  if (String.fromCharCode(...bytes.subarray(0, 4)) !== 'UPH1') throw Error('Invalid voice pack')
  const start = 8 + new DataView(data).getUint32(4, true)
  if (start > Math.min(24000, bytes.length)) throw Error('Invalid voice index')
  const index: Record<string, [number, number]> = JSON.parse(String.fromCharCode(...bytes.subarray(8, start)))
  let offset = 0
  for (const key of voiceKeys()) {
    const [p, size] = index[key] || []
    if (p !== offset || !Number.isInteger(size) || size < 100 || bytes[start + p] !== 255) throw Error(`Invalid clip ${key}`)
    offset += size
  }
  if (start + offset !== bytes.length) throw Error('Incomplete voice pack')
  return (key: string) => {
    const [p, size] = index[key]
    return data.slice(start + p, start + p + size)
  }
}

export function useVoice() {
  const api = wx as unknown as Platform
  const fs = api.getFileSystemManager()
  const source = cloudFile('phonics/town-v1.bin')
  const root = api.env.USER_DATA_PATH
  const tag = [...source].reduce((a, ch) => (31 * a + ch.charCodeAt(0)) >>> 0, 0)
  const cache = `${root}/town-v1-${tag}.bin`
  const status = ref<'loading' | 'ready' | 'error'>('loading')
  const playing = ref('')
  let clip: ReturnType<typeof unpack> | undefined
  let loading: Promise<void> | undefined
  let active: (() => void) | undefined
  let serial = 0
  let disposed = false
  const ignore = () => {}
  const read = (filePath: string) => new Promise<ArrayBuffer>((resolve, reject) => {
    fs.readFile({ filePath, success: res => resolve(res.data), fail: reject })
  })

  async function load() {
    try {
      clip = unpack(await read(cache))
    } catch {
      if (!api.cloud || !source) throw Error('Cloud storage unavailable')
      const temp = await new Promise<string>((resolve, reject) => {
        api.cloud!.downloadFile({ fileID: source, success: r => resolve(r.tempFilePath), fail: reject })
      })
      clip = unpack(await read(temp))
      fs.copyFile({ srcPath: temp, destPath: cache, fail: ignore })
    }
  }

  function prepare() {
    if (loading) return loading
    status.value = 'loading'
    loading = (clip ? Promise.resolve() : load()).then(() => {
      if (disposed) clip = undefined
      else status.value = 'ready'
    }).catch(() => { status.value = 'error' }).finally(() => { loading = undefined })
    return loading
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
    if (status.value === 'loading') await prepare()
    if (status.value !== 'ready' || !clip || disposed || serial !== id) return
    for (const key of typeof keys === 'string' ? [keys] : keys) {
      if (serial !== id || disposed) break
      const path = `${root}/town-${Date.now()}-${id}.mp3`
      try {
        fs.writeFileSync(path, clip(key))
        playing.value = key
        await new Promise<void>((resolve, reject) => {
          const player = uni.createInnerAudioContext()
          const timer = setTimeout(() => finish(true), 7000)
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
        fs.unlink({ filePath: path, fail: ignore })
      }
    }
  }

  return { status, playing, say, stop, prepare, dispose() { disposed = true; stop(); clip = undefined } }
}
