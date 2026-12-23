export interface Channel {
  on: boolean
  /** 0～100 */
  volume: number
}

export interface SoundSettings {
  music: Channel
  sfx: Channel
}

const DEFAULT_VOLUME = 70

let settings: SoundSettings = {
  music: { on: true, volume: DEFAULT_VOLUME },
  sfx: { on: true, volume: DEFAULT_VOLUME },
}
const listeners = new Set<() => void>()

export const getSettings = () => settings

export function setChannel(name: keyof SoundSettings, patch: Partial<Channel>) {
  settings = { ...settings, [name]: { ...settings[name], ...patch } }
  listeners.forEach((fn) => fn())
}

export function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** 人耳對音量的感受接近平方，拉桿才會平順 */
export const toGain = ({ on, volume }: Channel) => (on ? (volume / 100) ** 2 : 0)
