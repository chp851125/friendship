/** 原創的 6/8 拍船歌；數字是 MIDI 音高，0 代表延續，每小節六個八分音符 */
interface Bar {
  chord: [number, number, number]
  melody: number[]
}

const C: Bar['chord'] = [48, 52, 55]
const Dm: Bar['chord'] = [50, 53, 57]
const F: Bar['chord'] = [41, 57, 60]
const G: Bar['chord'] = [43, 55, 59]
const Am: Bar['chord'] = [45, 52, 60]

const bar = (chord: Bar['chord'], ...melody: number[]): Bar => ({ chord, melody })

const OPENING = [
  bar(C, 76, 0, 74, 72, 0, 67),
  bar(Am, 69, 0, 72, 76, 0, 0),
  bar(F, 77, 0, 76, 72, 0, 69),
  bar(G, 74, 0, 0, 0, 71, 74),
  bar(C, 76, 0, 74, 72, 0, 67),
  bar(Am, 69, 0, 72, 76, 0, 79),
]
const ASK = [...OPENING, bar(Dm, 77, 0, 74, 69, 0, 74), bar(G, 71, 0, 0, 67, 0, 0)]
const REPLY = [...OPENING, bar(G, 74, 0, 71, 67, 0, 71), bar(C, 72, 0, 0, 0, 0, 0)]
const BRIDGE = [
  bar(F, 81, 0, 79, 77, 0, 72),
  bar(C, 79, 0, 76, 72, 0, 0),
  bar(Dm, 77, 0, 76, 74, 0, 69),
  bar(Am, 76, 0, 0, 72, 0, 0),
  bar(F, 69, 0, 72, 77, 0, 76),
  bar(C, 76, 0, 74, 72, 0, 67),
  bar(Dm, 74, 0, 77, 76, 0, 74),
  bar(G, 74, 0, 0, 71, 0, 0),
]

export const SONG = [...ASK, ...REPLY, ...BRIDGE, ...REPLY]
export const STEPS_PER_BAR = 6
export const STEP_SECONDS = 0.25
