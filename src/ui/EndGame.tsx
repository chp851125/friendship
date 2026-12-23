import { useRef } from 'react'

/** 房主專用，需二次確認 */
export function EndGame({ onEnd }: { onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="btn small" onClick={() => dialog.current?.showModal()}>
        結束這一局
      </button>
      <dialog ref={dialog} className="card" aria-labelledby="end-title">
        <h2 id="end-title">確定要結束這一局嗎？</h2>
        <p>會直接進入統計，還沒判定的回合不列入計算。</p>
        <div className="row fill">
          <button type="button" className="btn" autoFocus onClick={() => dialog.current?.close()}>
            繼續玩
          </button>
          <button type="button" className="btn coral" onClick={onEnd}>
            確定結束
          </button>
        </div>
      </dialog>
    </>
  )
}
