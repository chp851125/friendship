import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cueFor } from './audio/cues'
import { initAudio, play } from './audio/engine'
import { loadBanks, type Bank } from './game/banks'
import { hostRoom, joinRoom, type RoomInfo, type Session } from './game/session'
import { cleanRoomId } from './game/text'
import { openTrystero } from './net/trystero'
import { Home, type Draft, type Mode } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Answer, Reveal } from './screens/Play'
import { Results } from './screens/Results'
import type { BankLoad } from './screens/Setup'
import { Scene } from './ui/Scene'
import { SoundControl } from './ui/SoundControl'

function initialDraft(): Draft {
  const roomId = cleanRoomId(location.hash.slice(1))
  return { mode: roomId ? 'join' : null, roomId, password: '', name: '' }
}

function useBanks(enabled: boolean): BankLoad {
  const [banks, setBanks] = useState<Bank[] | null>(null)
  const [failed, setFailed] = useState(false)
  const retry = useCallback(() => {
    setFailed(false)
    loadBanks().then(setBanks, () => setFailed(true))
  }, [])
  useEffect(() => {
    if (enabled) retry()
  }, [enabled, retry])
  return { banks, failed, retry }
}

const noSubscribe = () => () => {}
const noView = () => null

export function App() {
  const [draft, setDraft] = useState(initialDraft)
  const [session, setSession] = useState<Session | null>(null)
  const view = useSyncExternalStore(session?.subscribe ?? noSubscribe, session?.getView ?? noView)

  const load = useBanks(session?.isHost ?? false)

  useEffect(() => {
    if (!session) return
    window.addEventListener('pagehide', session.leave)
    return () => window.removeEventListener('pagehide', session.leave)
  }, [session])

  useEffect(initAudio, [])

  const room = view?.status === 'online' ? view.room : null
  const lastRoom = useRef(room)
  useEffect(() => {
    const cue = cueFor(lastRoom.current, room)
    lastRoom.current = room
    if (cue) play(cue)
  }, [room])

  const phase = view?.room?.phase
  const round = view?.room?.round
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase, round])

  function enter(mode: Mode, info: RoomInfo) {
    setDraft({ ...draft, ...info, mode: mode === 'create' ? null : mode })
    setSession((mode === 'create' ? hostRoom : joinRoom)(info, openTrystero))
  }

  return (
    <>
      <Scene room={room} />
      <SoundControl />
      {!session || !view || view.status === 'ended' ? (
        <Home draft={draft} onDraft={setDraft} notice={view?.message ?? ''} onSubmit={enter} />
      ) : !view.room ? (
        <main className="page solo">
          <section className="card" role="status">
            <h2>正在找房間 {session.roomId}</h2>
            <p>通常幾秒內會連上，最多等 15 秒。</p>
            <button className="btn" onClick={session.leave}>
              取消
            </button>
          </section>
        </main>
      ) : view.room.phase === 'lobby' ? (
        <Lobby session={session} view={view} room={view.room} load={load} />
      ) : view.room.phase === 'answer' ? (
        <Answer key={view.room.round} session={session} room={view.room} />
      ) : view.room.phase === 'reveal' ? (
        <Reveal session={session} room={view.room} />
      ) : (
        <Results session={session} room={view.room} />
      )}
    </>
  )
}
