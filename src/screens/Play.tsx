import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Session, SessionView } from '../game/session'
import { ANSWER_MAX, MIN_PLAYERS, isAnswer, type RoomView } from '../game/state'
import { cleanLine, textLength } from '../game/text'
import { Confetti } from '../ui/Confetti'
import { EndGame } from '../ui/EndGame'

interface Props {
  session: Session
  view: SessionView
  room: RoomView
}

function Question({ room }: { room: RoomView }) {
  const { settings, round, total, question } = room
  return (
    <section className="card question">
      <p className="hint">{settings.mode === 'A' ? `第 ${round} 次嘗試` : `第 ${round} 題，共 ${total} 題`}</p>
      <h1>{question}</h1>
    </section>
  )
}

export function Answer({ session, view, room }: Props) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState('')
  const submitted = room.submitted.includes(view.selfId)
  const waiting = room.players.filter((p) => !room.submitted.includes(p.id))
  const length = textLength(cleanLine(text))

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!isAnswer(text)) return
    setSent(cleanLine(text))
    session.submit(room.round, text)
  }

  // 輸入法組字中的 Enter 只是選字，不能送出（229 是 Safari 的情況）
  function guardIme(e: KeyboardEvent) {
    if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
  }

  return (
    <main className="page">
      <Question room={room} />
      <form className="card form" onSubmit={submit}>
        <label className="field">
          <span>
            你的答案{' '}
            <small className={length > ANSWER_MAX ? 'error' : ''}>
              {length}/{ANSWER_MAX} 字
            </small>
          </span>
          <input
            className="input"
            type="text"
            name="friendship-answer"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={guardIme}
          />
        </label>
        <button className="btn yellow" disabled={!isAnswer(text) || (submitted && cleanLine(text) === sent)}>
          {submitted ? '修改答案' : '送出答案'}
        </button>
        {submitted && (
          <p className="hint" role="status">
            已送出「{sent}」，揭曉前都可以修改。
          </p>
        )}
      </form>
      <section className="card">
        <h2>{waiting.length ? `還在等 ${waiting.length} 人` : '全員送出'}</h2>
        <ul className="players">
          {room.players.map((p) => (
            <li key={p.id} className={`player ${room.submitted.includes(p.id) ? 'done' : ''}`}>
              {p.name}
              <small>{room.submitted.includes(p.id) ? '已送出' : '作答中'}</small>
            </li>
          ))}
        </ul>
        {room.players.length < MIN_PLAYERS && <p className="error">其他人都離線了，這一輪無法揭曉。</p>}
      </section>
      {session.isHost && <EndGame onEnd={() => session.act({ type: 'end' })} />}
    </main>
  )
}

/** 判定後按鈕會換成「下一題」，短暫鎖住避免連點誤觸 */
function NextButton({ label, onClick }: { label: string; onClick: () => void }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 700)
    return () => clearTimeout(timer)
  }, [])
  return (
    <button className="btn yellow" disabled={!ready} onClick={onClick}>
      {label}
    </button>
  )
}

export function Reveal({ session, room }: Props) {
  const { answers, agreed } = room.reveal!
  const { mode } = room.settings
  const last = mode === 'A' ? agreed : room.round >= room.total
  const judge = (value: boolean) => session.act({ type: 'judge', agreed: value })

  return (
    <main className="page">
      {agreed && <Confetti />}
      <Question room={room} />
      <ul className="slips">
        {answers.map(({ name, text }, i) => (
          <li key={name} className="slip" style={{ animationDelay: `${i * 0.12}s` }}>
            <small>{name}</small>
            <strong>{text}</strong>
          </li>
        ))}
      </ul>
      {agreed !== null && (
        <p className={`stamp ${agreed ? 'yes' : 'no'}`} role="status">
          {agreed ? '一致！' : '不一致'}
        </p>
      )}
      {!session.isHost ? (
        <p className="card notice" role="status">
          {agreed === null ? '等房主判定是否一致' : last ? '等房主看統計' : '等房主進入下一輪'}
        </p>
      ) : agreed === null ? (
        <section className="card">
          <h2>這些答案算一致嗎？</h2>
          <div className="row fill">
            <button className="btn teal" onClick={() => judge(true)}>
              一致
            </button>
            <button className="btn coral" onClick={() => judge(false)}>
              不一致
            </button>
          </div>
        </section>
      ) : (
        <NextButton
          label={last ? '看統計' : mode === 'A' ? '同一題再試一次' : '下一題'}
          onClick={() => session.act({ type: 'next' })}
        />
      )}
      {session.isHost && <EndGame onEnd={() => session.act({ type: 'end' })} />}
    </main>
  )
}
