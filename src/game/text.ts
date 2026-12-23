export const ROOM_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const ROOM_LENGTH = 6
export const NAME_MAX = 8
export const PASSWORD_MIN = 4
export const PASSWORD_MAX = 16

/** 以使用者看到的字數計算，emoji 等算一個字 */
export const textLength = (s: string) => [...s].length
export const clip = (s: string, max: number) => [...s].slice(0, max).join('')

export function createRoomId(): string {
  const limit = 256 - (256 % ROOM_CHARS.length)
  let id = ''
  while (id.length < ROOM_LENGTH) {
    const [n] = crypto.getRandomValues(new Uint8Array(1))
    if (n < limit) id += ROOM_CHARS[n % ROOM_CHARS.length]
  }
  return id
}

export const cleanRoomId = (s: string) =>
  [...s.toUpperCase()].filter((c) => ROOM_CHARS.includes(c)).join('').slice(0, ROOM_LENGTH)

export const isRoomId = (s: string) => s.length === ROOM_LENGTH && cleanRoomId(s) === s

export const cleanLine = (s: string) => s.replace(/\s+/g, ' ').trim()

export function uniqueName(name: string, taken: string[]): string {
  const base = clip(cleanLine(name), NAME_MAX)
  if (!taken.includes(base)) return base
  for (let n = 2; ; n++) {
    const next = clip(base, NAME_MAX - String(n).length) + n
    if (!taken.includes(next)) return next
  }
}
