import { joinRoom } from 'trystero'
import type { OpenTransport } from './transport'

export const openTrystero: OpenTransport = (roomId, password) => {
  // identity: 'none' → 身分只存在記憶體，不寫入瀏覽器儲存空間
  const room = joinRoom({ appId: 'friendship-game-v1', password, identity: 'none' }, roomId)
  const action = room.makeAction<string>('msg')
  return {
    send(data, to) {
      if (Array.isArray(to) && to.length === 0) return
      // 對方剛好離線時會 reject，離線由 onPeerLeave 處理
      action.send(JSON.stringify(data), to ? { target: to } : undefined).catch(() => {})
    },
    onMessage(handler) {
      action.onMessage((raw, { peerId }) => {
        let data: unknown
        try {
          data = JSON.parse(raw)
        } catch {
          return
        }
        handler(data, peerId)
      })
    },
    onPeerJoin: (handler) => void room.onPeerJoin(({ peerId }) => handler(peerId)),
    onPeerLeave: (handler) => void room.onPeerLeave(({ peerId }) => handler(peerId)),
    leave: () => void room.leave().catch(() => {}),
  }
}
