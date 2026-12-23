import { useState } from 'react'

/** 房主專用，需二次確認 */
export function EndGame({ onEnd }: { onEnd: () => void }) {
  const [asking, setAsking] = useState(false)
  if (!asking)
    return (
      <button className="btn" onClick={() => setAsking(true)}>
        結束這一局
      </button>
    )
  return (
    <section className="card" role="alertdialog" aria-label="確認結束">
      <h2>確定要結束這一局嗎？</h2>
      <p className="hint">會直接進入統計，還沒判定的回合不列入計算。</p>
      <div className="row fill">
        <button className="btn" autoFocus onClick={() => setAsking(false)}>
          繼續玩
        </button>
        <button className="btn coral" onClick={onEnd}>
          確定結束
        </button>
      </div>
    </section>
  )
}
