import type { OpenTransport, PeerId } from '../net/transport'

/** 測試用：記憶體內的房間，密碼不同就互相看不到 */
export function createFakeNet() {
  type Peer = {
    room: string
    message: (data: unknown, from: PeerId) => void
    join: (id: PeerId) => void
    left: (id: PeerId) => void
  }
  const peers = new Map<PeerId, Peer>()
  let count = 0
  const open: OpenTransport = (roomId, password) => {
    const id = `p${++count}`
    const room = `${roomId}/${password}`
    const others = () => [...peers].filter(([other, p]) => other !== id && p.room === room)
    const me: Peer = { room, message: () => {}, join: () => {}, left: () => {} }
    peers.set(id, me)
    queueMicrotask(() => {
      for (const [other, p] of others()) {
        p.join(id)
        me.join(other)
      }
    })
    return {
      send(data, to) {
        const targets = to === undefined ? null : [to].flat()
        const copy = JSON.stringify(data)
        for (const [other, p] of others())
          if (!targets || targets.includes(other)) p.message(JSON.parse(copy), id)
      },
      onMessage: (h) => void (me.message = h),
      onPeerJoin: (h) => void (me.join = h),
      onPeerLeave: (h) => void (me.left = h),
      leave() {
        const rest = others()
        if (peers.delete(id)) rest.forEach(([, p]) => p.left(id))
      },
    }
  }
  return open
}
