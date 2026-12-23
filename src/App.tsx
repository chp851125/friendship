import { useEffect, useState, useSyncExternalStore } from 'react'
import { hostRoom, joinRoom, type RoomInfo, type Session } from './game/session'
import { cleanRoomId } from './game/text'
import { openTrystero } from './net/trystero'
import { Home, type Draft, type Mode } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Scene } from './ui/Scene'

function initialDraft(): Draft {
  const roomId = cleanRoomId(location.hash.slice(1))
  return { mode: roomId ? 'join' : null, roomId, password: '', name: '' }
}

const noSubscribe = () => () => {}
const noView = () => null

export function App() {
  const [draft, setDraft] = useState(initialDraft)
  const [session, setSession] = useState<Session | null>(null)
  const view = useSyncExternalStore(session?.subscribe ?? noSubscribe, session?.getView ?? noView)

  useEffect(() => {
    if (!session) return
    window.addEventListener('pagehide', session.leave)
    return () => window.removeEventListener('pagehide', session.leave)
  }, [session])

  function enter(mode: Mode, info: RoomInfo) {
    setDraft({ ...draft, ...info, mode: mode === 'create' ? null : mode })
    setSession((mode === 'create' ? hostRoom : joinRoom)(info, openTrystero))
  }

  return (
    <>
      <Scene crew={view?.status === 'online' ? view.room!.players.length : 0} />
      {!session || !view || view.status === 'ended' ? (
        <Home draft={draft} onDraft={setDraft} notice={view?.message ?? ''} onSubmit={enter} />
      ) : !view.room ? (
        <main className="page">
          <section className="card" role="status">
            <h2>正在找房間 {session.roomId}</h2>
            <p>通常幾秒內會連上，最多等 15 秒。</p>
            <button className="btn" onClick={session.leave}>
              取消
            </button>
          </section>
        </main>
      ) : view.room.phase === 'lobby' ? (
        <Lobby session={session} view={view} room={view.room} />
      ) : (
        <main className="page">
          <section className="card">
            <h2>準備出題</h2>
            <p>遊戲畫面會在下一步完成。</p>
          </section>
        </main>
      )}
    </>
  )
}
