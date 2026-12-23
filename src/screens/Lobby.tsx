import { useState } from 'react'
import type { Session, SessionView } from '../game/session'
import { HOST_ID, MAX_PLAYERS, MIN_PLAYERS, type RoomView } from '../game/state'

interface Props {
  session: Session
  view: SessionView
  room: RoomView
}

function Invite({ session }: { session: Session }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const link = `${location.origin}${location.pathname}#${session.roomId}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <section className="card">
      <div className="row split">
        <div>
          <h2>房號</h2>
          <p className="room-code">{session.roomId}</p>
        </div>
        <button className="btn small" onClick={copy}>
          {copied === 'yes' ? '已複製' : '複製邀請連結'}
        </button>
      </div>
      {copied === 'failed' && (
        <input className="input" readOnly value={link} aria-label="邀請連結" onFocus={(e) => e.target.select()} />
      )}
      <p className="hint">
        連結不含密碼，請另外告訴朋友。密碼：<strong>{session.password}</strong>
      </p>
    </section>
  )
}

export function Lobby({ session, view, room }: Props) {
  const enough = room.players.length >= MIN_PLAYERS
  return (
    <main className="page">
      <Invite session={session} />
      <section className="card">
        <h2>
          船上的人 {room.players.length}/{MAX_PLAYERS}
        </h2>
        <ul className="players">
          {room.players.map((p) => (
            <li key={p.id} className="player">
              {p.name}
              {p.id === HOST_ID && <span className="tag">房主</span>}
              {p.id === view.selfId && <span className="tag me">你</span>}
            </li>
          ))}
        </ul>
      </section>
      {session.isHost ? (
        <button className="btn yellow" disabled={!enough} onClick={() => session.act({ type: 'start' })}>
          {enough ? '開始' : `至少 ${MIN_PLAYERS} 人才能開始`}
        </button>
      ) : (
        <p className="card notice" role="status">
          等房主開始遊戲
        </p>
      )}
      <button className="btn" onClick={session.leave}>
        離開房間
      </button>
    </main>
  )
}
