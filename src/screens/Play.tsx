import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Session } from '../game/session'
import { ANSWER_MAX, MIN_PLAYERS, isAnswer, isLastRound, type RoomView } from '../game/state'
import { cleanLine, textLength } from '../game/text'
import { Confetti } from '../ui/Confetti'
import { Avatar } from '../ui/Crew'
import { EndGame } from '../ui/EndGame'
import { MODES } from './Setup'

interface Props {
  session: Session
  room: RoomView
}

function Question({ session, room }: { session: Session; room: RoomView }) {
  const { settings, round, total, question } = room
  return (
    <>
      <div className="bar">
        <p className="progress">
          <strong>第 {round} 題</strong>
          {settings.mode === 'B' ? `，共 ${total} 題` : `，${MODES[settings.mode].title}`}
        </p>
        {session.isHost && <EndGame onEnd={() => session.act({ type: 'end' })} />}
      </div>
      <section className="card question">
        <h1>{question}</h1>
      </section>
    </>
  )
}

export function Answer({ session, room }: Props) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState('')
  const waiting = room.players.filter((p) => !room.submitted.includes(p.id))
  const length = textLength(cleanLine(text))

  function submit(e: FormEvent) {
    e.preventDefault()
    if (sent || !isAnswer(text)) return
    setSent(cleanLine(text))
    session.submit(room.round, text)
  }

  // 輸入法組字中的 Enter 只是選字，不能送出（229 是 Safari 的情況）
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Enter') return
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    e.preventDefault()
    e.currentTarget.form?.requestSubmit()
  }

  return (
    <main className="page play answer">
      <Question session={session} room={room} />
      {sent ? (
        <section className="card reply" role="status">
          <h2>你的答案送出了</h2>
          <p className="sent">{sent}</p>
          <p>等大家都送出，就會一起揭曉。</p>
        </section>
      ) : (
        <form className="card reply" onSubmit={submit}>
          <label className="field">
            <span>
              你的答案{' '}
              <small className={length > ANSWER_MAX ? 'error' : ''}>
                {length}/{ANSWER_MAX} 字
              </small>
            </span>
            <textarea
              className="input"
              name="friendship-answer"
              rows={3}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
            />
          </label>
          <button className="btn yellow big" disabled={!isAnswer(text)}>
            送出答案
          </button>
          <p className="hint">送出後就不能修改了。</p>
        </form>
      )}
      <section className="card status">
        <h2 className="head teal">{waiting.length ? `還在等 ${waiting.length} 人` : '全員送出'}</h2>
        <ul className="players">
          {room.players.map((p, i) => {
            const done = room.submitted.includes(p.id)
            return (
              <li key={p.id} className={`player ${done ? 'done' : ''}`}>
                <Avatar index={i} />
                <span>{p.name}</span>
                <small>{done ? '已送出' : '作答中'}</small>
              </li>
            )
          })}
        </ul>
        {room.players.length < MIN_PLAYERS && <p className="error">其他人都離線了，這一輪無法揭曉。</p>}
      </section>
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
    <button className="btn yellow big" disabled={!ready} onClick={onClick}>
      {label}
    </button>
  )
}

export function Reveal({ session, room }: Props) {
  const { answers, agreed } = room.reveal!
  const { mode } = room.settings
  const last = isLastRound(mode, agreed, room.round, room.total)
  const judge = (value: boolean) => session.act({ type: 'judge', agreed: value })

  return (
    <main className="page play reveal">
      {agreed && <Confetti />}
      <Question session={session} room={room} />
      <ul className="slips" data-count={answers.length}>
        {answers.map(({ name, text }, i) => (
          <li key={name} className="slip" style={{ animationDelay: `${i * 0.12}s` }}>
            <span className="who">
              <Avatar index={i} />
              {name}
            </span>
            <strong className={textLength(text) > 16 ? 'long' : ''}>{text}</strong>
          </li>
        ))}
      </ul>
      <section className="card verdict">
        {agreed !== null && (
          <p className={`stamp ${agreed ? 'yes' : 'no'}`} role="status">
            {agreed ? '一致！' : '不一致'}
          </p>
        )}
        {!session.isHost ? (
          <p role="status">
            <strong>{agreed === null ? '等房主判定是否一致' : last ? '等房主看統計' : '等房主進入下一題'}</strong>
          </p>
        ) : agreed === null ? (
          <>
            <h2>這些答案算一致嗎？</h2>
            <button className="btn teal big" onClick={() => judge(true)}>
              一致
            </button>
            <button className="btn coral big" onClick={() => judge(false)}>
              不一致
            </button>
          </>
        ) : (
          <NextButton label={last ? '看統計' : '下一題'} onClick={() => session.act({ type: 'next' })} />
        )}
      </section>
    </main>
  )
}
