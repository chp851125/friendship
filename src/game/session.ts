import type { OpenTransport, PeerId } from '../net/transport'
import {
  HOST_ID,
  addPlayer,
  createGame,
  joinBlocked,
  reduce,
  removePlayer,
  submitAnswer,
  toView,
  type Action,
  type RejectReason,
  type RoomView,
} from './state'
import { cleanLine } from './text'

export const JOIN_TIMEOUT = 15_000
const JOIN_RETRY = 2_000

const REJECT_TEXT: Record<RejectReason, string> = {
  full: '這個房間已經滿 6 人了',
  started: '遊戲已經開始，請等這一局結束再加入',
  gone: '你已經和房間斷線，請重新加入',
}

export interface SessionView {
  status: 'connecting' | 'online' | 'ended'
  message: string
  selfId: string
  room: RoomView | null
}

export interface Session {
  readonly roomId: string
  readonly password: string
  readonly isHost: boolean
  getView: () => SessionView
  subscribe: (listener: () => void) => () => void
  /** 只有房主的操作有效 */
  act: (action: Action) => void
  submit: (round: number, text: string) => void
  leave: () => void
}

export interface RoomInfo {
  roomId: string
  password: string
  name: string
}

type GuestMessage = { t: 'join'; name: string } | { t: 'answer'; round: number; text: string }
type HostMessage = { t: 'state'; seq: number; you: string; room: RoomView } | { t: 'reject'; reason: RejectReason }

function createStore(initial: SessionView) {
  let view = initial
  const listeners = new Set<() => void>()
  return {
    getView: () => view,
    set(patch: Partial<SessionView>) {
      view = { ...view, ...patch }
      listeners.forEach((l) => l())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

const isMessage = (data: unknown): data is { t: unknown } =>
  typeof data === 'object' && data !== null && 't' in data

export function hostRoom({ roomId, password, name }: RoomInfo, open: OpenTransport): Session {
  let state = createGame(name)
  let seq = 0
  const store = createStore({ status: 'online', message: '', selfId: HOST_ID, room: toView(state) })
  const net = open(roomId, password)
  const send = (message: HostMessage, to: PeerId) => net.send(message, to)

  function update(next: typeof state) {
    if (next === state) return
    state = next
    seq++
    const room = toView(state)
    store.set({ room })
    for (const { id } of state.players) if (id !== HOST_ID) send({ t: 'state', seq, you: id, room }, id)
  }

  net.onMessage((data, from) => {
    if (!isMessage(data)) return
    const msg = data as GuestMessage
    const known = state.players.some((p) => p.id === from)
    if (msg.t === 'join') {
      if (typeof msg.name !== 'string' || !cleanLine(msg.name)) return
      if (known) return send({ t: 'state', seq, you: from, room: toView(state) }, from)
      const reason = joinBlocked(state)
      if (reason) return send({ t: 'reject', reason }, from)
      update(addPlayer(state, from, msg.name))
    } else if (msg.t === 'answer') {
      if (typeof msg.text !== 'string') return
      if (!known) return send({ t: 'reject', reason: 'gone' }, from)
      update(submitAnswer(state, from, msg.round, msg.text))
    }
  })
  net.onPeerLeave((id) => update(removePlayer(state, id)))

  return {
    roomId,
    password,
    isHost: true,
    getView: store.getView,
    subscribe: store.subscribe,
    act: (action) => update(reduce(state, action)),
    submit: (round, text) => update(submitAnswer(state, HOST_ID, round, text)),
    leave() {
      if (store.getView().status === 'ended') return
      net.leave()
      store.set({ status: 'ended' })
    },
  }
}

export function joinRoom({ roomId, password, name }: RoomInfo, open: OpenTransport): Session {
  const store = createStore({ status: 'connecting', message: '', selfId: '', room: null })
  const net = open(roomId, password)
  const peers = new Set<PeerId>()
  let host: PeerId | null = null
  let lastSeq = -1

  const send = (message: GuestMessage, to: PeerId | PeerId[]) => net.send(message, to)
  const hello = (to: PeerId | PeerId[]) => send({ t: 'join', name }, to)
  const retry = setInterval(() => hello([...peers]), JOIN_RETRY)
  const timeout = setTimeout(
    () => end('連不上，請確認房號、密碼，或房主是否在線'),
    JOIN_TIMEOUT,
  )
  function stopTimers() {
    clearInterval(retry)
    clearTimeout(timeout)
  }
  function end(message: string) {
    if (store.getView().status === 'ended') return
    stopTimers()
    net.leave()
    store.set({ status: 'ended', message })
  }

  net.onPeerJoin((id) => {
    peers.add(id)
    if (!host) hello(id)
  })
  net.onPeerLeave((id) => {
    peers.delete(id)
    if (id === host) end('房主離線了，這一場已經結束')
  })
  net.onMessage((data, from) => {
    if (!isMessage(data) || store.getView().status === 'ended' || (host && from !== host)) return
    const msg = data as HostMessage
    if (msg.t === 'reject') end(REJECT_TEXT[msg.reason] ?? '無法加入這個房間')
    else if (msg.t === 'state') {
      // 連續訊息可能不照順序到，舊快照直接丟掉
      if (msg.seq < lastSeq) return
      lastSeq = msg.seq
      host = from
      stopTimers()
      store.set({ status: 'online', selfId: msg.you, room: msg.room })
    }
  })

  return {
    roomId,
    password,
    isHost: false,
    getView: store.getView,
    subscribe: store.subscribe,
    act: () => {},
    submit(round, text) {
      if (host) send({ t: 'answer', round, text }, host)
    },
    leave: () => end(''),
  }
}
