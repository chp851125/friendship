import type { RoomView } from '../game/state'

export type Cue = 'tap' | 'join' | 'leave' | 'question' | 'sent' | 'reveal' | 'agree' | 'disagree' | 'results'

const PHASE_CUE = { lobby: 'join', answer: 'question', reveal: 'reveal', results: 'results' } as const

/** 比較前後兩個房間快照，決定要播哪個音效 */
export function cueFor(prev: RoomView | null, next: RoomView | null): Cue | null {
  if (prev === next) return null
  if (!next) return 'leave'
  if (!prev) return 'join'
  if (prev.phase !== next.phase) return PHASE_CUE[next.phase]
  const agreed = next.reveal?.agreed ?? null
  if (agreed !== null && agreed !== prev.reveal?.agreed) return agreed ? 'agree' : 'disagree'
  if (next.players.length !== prev.players.length) return next.players.length > prev.players.length ? 'join' : 'leave'
  if (next.submitted.length > prev.submitted.length) return 'sent'
  return null
}
