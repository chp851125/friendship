import type { Cue } from './cues'

interface Rig {
  ctx: AudioContext
  sfx: GainNode
  noise: AudioBuffer
}

/** 音量 70%：人耳對音量的感受接近平方 */
const VOLUME = 0.7 ** 2

let rig: Rig | null = null

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

function createRig(): Rig {
  const ctx = new AudioContext()
  const limiter = ctx.createDynamicsCompressor()
  limiter.connect(ctx.destination)
  const sfx = ctx.createGain()
  sfx.gain.value = VOLUME
  sfx.connect(limiter)

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  return { ctx, sfx, noise }
}

interface Note {
  at: number
  freq: number
  /** 滑到這個頻率 */
  to?: number
  length: number
  level: number
  type?: OscillatorType
}

function tone(ctx: AudioContext, out: AudioNode, { at, freq, to, length, level, type = 'triangle' }: Note) {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(level, at + 0.008)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(env).connect(out)
  osc.start(at)
  osc.stop(at + length)
}

/** 紙張摩擦與水花都用濾過的噪音 */
function rustle({ ctx, sfx, noise }: Rig, at: number, length: number, level: number, from: number, to: number) {
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const env = ctx.createGain()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + length)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(level, at + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(env).connect(sfx)
  source.start(at)
  source.stop(at + length)
}

/** 依序彈出幾個音 */
function chime({ ctx, sfx }: Rig, at: number, notes: number[], gap: number, length = 0.5, level = 0.22) {
  notes.forEach((midi, i) => tone(ctx, sfx, { at: at + i * gap, freq: hz(midi), length, level }))
}

const CUES: Record<Cue, (rig: Rig, at: number) => void> = {
  tap: (r, at) => {
    rustle(r, at, 0.06, 0.25, 2400, 900)
    tone(r.ctx, r.sfx, { at, freq: 320, to: 180, length: 0.07, level: 0.15 })
  },
  join: (r, at) => chime(r, at, [67, 72], 0.1),
  leave: (r, at) => chime(r, at, [67, 60], 0.13),
  question: (r, at) => {
    rustle(r, at, 0.25, 0.35, 900, 3600)
    chime(r, at + 0.1, [72, 76, 79], 0.09, 0.4)
  },
  sent: (r, at) => tone(r.ctx, r.sfx, { at, freq: 420, to: 880, length: 0.16, level: 0.25, type: 'sine' }),
  reveal: (r, at) => {
    for (let i = 0; i < 4; i++) rustle(r, at + i * 0.12, 0.13, 0.45, 1400 + i * 300, 4200)
    chime(r, at + 0.55, [67, 74], 0, 0.7, 0.14)
  },
  agree: (r, at) => {
    chime(r, at, [72, 76, 79, 84], 0.1, 0.6)
    chime(r, at + 0.42, [76, 79, 88], 0, 1.1, 0.12)
  },
  // 翻船：往下滑一聲再濺起水花
  disagree: (r, at) => {
    tone(r.ctx, r.sfx, { at, freq: 440, to: 110, length: 0.45, level: 0.25 })
    rustle(r, at + 0.36, 0.8, 0.7, 1800, 300)
    tone(r.ctx, r.sfx, { at: at + 0.75, freq: 260, to: 620, length: 0.12, level: 0.12, type: 'sine' })
    tone(r.ctx, r.sfx, { at: at + 0.95, freq: 320, to: 760, length: 0.1, level: 0.08, type: 'sine' })
  },
  results: (r, at) => {
    chime(r, at, [67, 72, 76, 79], 0.13, 0.5)
    chime(r, at + 0.56, [72, 76, 84], 0, 1.3, 0.14)
  },
}

export function play(cue: Cue) {
  // 暫停時時鐘不會走，這時排進去的聲音會在恢復時一起爆出來
  if (rig?.ctx.state !== 'running') return
  CUES[cue](rig, rig.ctx.currentTime + 0.01)
}

function wake() {
  if (document.hidden) return
  rig ??= createRig()
  if (rig.ctx.state !== 'running') void rig.ctx.resume().catch(() => {})
}

/** 瀏覽器規定要有使用者操作才能出聲；分頁切到背景時靜音 */
export function initAudio(): () => void {
  if (!('AudioContext' in window)) return () => {}
  const off = new AbortController()
  const { signal } = off
  const onVisibility = () => {
    if (!rig) return
    if (document.hidden) void rig.ctx.suspend().catch(() => {})
    else wake()
  }
  const onClick = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('button:not(:disabled), input[type="checkbox"]')) play('tap')
  }
  for (const type of ['pointerup', 'keydown', 'click'] as const) window.addEventListener(type, wake, { signal })
  document.addEventListener('click', onClick, { signal })
  document.addEventListener('visibilitychange', onVisibility, { signal })
  return () => off.abort()
}
