import { useState } from 'react'
import type { Session, SessionView } from '../game/session'
import { HOST_ID, MAX_PLAYERS, type RoomView } from '../game/state'
import { Avatar } from '../ui/Crew'
import { SettingsSummary, Setup, type BankLoad } from './Setup'

interface Props {
  session: Session
  view: SessionView
  room: RoomView
  load: BankLoad
}

function Ticket({ session }: { session: Session }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')

  async function copy() {
    try {
      await navigator.clipboard.writeText(session.roomId)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <section className="card ticket">
      <h2>房號</h2>
      <p className="room-code">{session.roomId}</p>
      <button className="btn small" onClick={copy}>
        {copied === 'yes' ? '已複製房號' : '複製房號'}
      </button>
      {copied === 'failed' && (
        <p className="error" role="alert">
          無法自動複製，請長按或選取上面的房號
        </p>
      )}
      <p className="password">
        密碼 <strong>{session.password}</strong>
      </p>
    </section>
  )
}

export function Lobby({ session, view, room, load }: Props) {
  return (
    <main className="page lobby">
      <div className="side">
        <Ticket session={session} />
        <section className="card crew">
          <h2 className="head teal">
            船上的人 {room.players.length}/{MAX_PLAYERS}
          </h2>
          <ul className="players">
            {room.players.map((p, i) => (
              <li key={p.id} className="player">
                <Avatar index={i} />
                <span>{p.name}</span>
                {(p.id === HOST_ID || p.id === view.selfId) && (
                  <small>{[p.id === HOST_ID && '房主', p.id === view.selfId && '你'].filter(Boolean).join('、')}</small>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {session.isHost ? (
        <Setup session={session} room={room} load={load} />
      ) : (
        <SettingsSummary settings={room.settings} />
      )}
      <button className="btn leave" onClick={session.leave}>
        離開房間
      </button>
    </main>
  )
}
