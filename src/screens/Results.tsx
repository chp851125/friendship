import type { Session } from '../game/session'
import type { Round, RoomView } from '../game/state'
import { getStats } from '../game/stats'
import { ScrollArea } from '../ui/ScrollArea'
import { MODES } from './Setup'

const VERDICT = (agreed: Round['agreed']) =>
  agreed === null ? { text: '未判定', tone: 'me' } : agreed ? { text: '一致', tone: 'teal' } : { text: '不一致', tone: 'coral' }

export function Results({ session, room }: { session: Session; room: RoomView }) {
  const { history, settings } = room
  const { judged, agreed, rate } = getStats(history)
  const figures =
    settings.mode === 'A'
      ? [
          ['試了幾題', `${judged}`],
          ['達成一致', agreed ? '有' : '還沒'],
        ]
      : [
          ['一致題數', `${agreed}`],
          ['總題數', `${judged}`],
          ['一致率', `${rate}%`],
        ]

  return (
    <main className="page results">
      <section className="card score">
        <h1 className="head yellow">這一局的結果</h1>
        <p>玩法：{MODES[settings.mode].title}</p>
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
        <button className="btn yellow big restart" onClick={() => session.act({ type: 'restart' })}>
          重新開始
        </button>
      ) : (
        <p className="card notice restart" role="status">
          等房主重新開始
        </p>
      )}
      {history.length > 0 && (
        <section className="card history">
          <h2 className="head teal">每一題的答案</h2>
          <ScrollArea label="每一題的答案">
            <ol>
              {history.map((round, i) => {
                const verdict = VERDICT(round.agreed)
                return (
                  <li key={i}>
                    <div className="row split">
                      <span>第 {i + 1} 題</span>
                      <span className={`tag ${verdict.tone}`}>{verdict.text}</span>
                    </div>
                    <h3>{round.question}</h3>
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
          </ScrollArea>
        </section>
      )}
      <button className="btn leave" onClick={session.leave}>
        離開房間
      </button>
    </main>
  )
}
