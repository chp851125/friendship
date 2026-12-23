export type PeerId = string

/** 遊戲邏輯只認得這個介面；加入房間由 OpenTransport 負責 */
export interface Transport {
  /** 不給 to 就是廣播；給 id（或多個 id）就是指定傳送 */
  send(data: unknown, to?: PeerId | PeerId[]): void
  onMessage(handler: (data: unknown, from: PeerId) => void): void
  onPeerJoin(handler: (id: PeerId) => void): void
  onPeerLeave(handler: (id: PeerId) => void): void
  leave(): void
}

export type OpenTransport = (roomId: string, password: string) => Transport
