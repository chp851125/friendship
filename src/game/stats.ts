import type { Round } from './state'

export interface Stats {
  /** 已判定的回合數 */
  judged: number
  agreed: number
  /** 一致率（%）；沒有已判定的回合時為 null */
  rate: number | null
}

export function getStats(history: Round[]): Stats {
  const judged = history.filter((r) => r.agreed !== null).length
  const agreed = history.filter((r) => r.agreed).length
  return { judged, agreed, rate: judged ? Math.round((agreed / judged) * 100) : null }
}
