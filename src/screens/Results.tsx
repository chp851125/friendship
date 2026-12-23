import type { Session } from '../game/session'
import type { Round, RoomView } from '../game/state'
import { getStats } from '../game/stats'

const VERDICT = (agreed: Round['agreed']) =>
  agreed === null ? { text: '未判定', tone: 'me' } : agreed ? { text: '一致', tone: 'teal' } : { text: '不一致', tone: 'coral' }

export function Results({ session, room }: { session: Session; room: RoomView }) {
  const { history, settings } = room
  const { judged, agreed, rate } = getStats(history)
  const figures =
    settings.mode === 'A'
      ? [
          ['嘗試次數', `${judged} 次`],
          ['一致', agreed ? '達成' : '還沒'],
        ]
      : [
          ['回合數', `${judged}`],
          ['一致', `${agreed}`],
          ['一致率', `${rate}%`],
        ]

  return (
    <main className="page">
      <section className="card">
        <h1>這一局的結果</h1>
        <p>玩法：{settings.mode === 'A' ? '一致結束' : '指定題數'}</p>
        {rate === null ? (
          <p>這一局還沒有判定過的回合，再開一局試試看吧。</p>
        ) : (
          <dl className="figures">
            {figures.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      {session.isHost ? (
        <button className="btn yellow" onClick={() => session.act({ type: 'restart' })}>
          重新開始
        </button>
      ) : (
        <p className="card notice" role="status">
          等房主重新開始
        </p>
      )}
      {history.length > 0 && (
        <ol className="history">
          {history.map((round, i) => {
            const verdict = VERDICT(round.agreed)
            return (
              <li key={i} className="card">
                <div className="row split">
                  <span>第 {i + 1} 回合</span>
                  <span className={`tag ${verdict.tone}`}>{verdict.text}</span>
                </div>
                <h2>{round.question}</h2>
                <dl className="answers">
                  {round.answers.map(({ name, text }) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            )
          })}
        </ol>
      )}
      <button className="btn" onClick={session.leave}>
        離開房間
      </button>
    </main>
  )
}
