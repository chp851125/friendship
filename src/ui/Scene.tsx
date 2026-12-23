import type { RoomView } from '../game/state'
import { CrewFigure } from './Crew'

const INK = '#2D2A26'
const SEA_WIDTH = 3600
const SEA_HEIGHT = 260

/** 手剪感的圓洞：半徑帶一點不規則起伏 */
function hole(rx: number, ry: number, seed: number): string {
  const steps = 72
  const points = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2
    const r = 1 + 0.035 * Math.sin(a * 5 + seed) + 0.025 * Math.sin(a * 8 + seed * 2.3)
    return `${(Math.cos(a) * rx * r).toFixed(1)} ${(Math.sin(a) * ry * r).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

/** 高低寬窄都不一樣的浪，避免看起來像重複貼圖 */
function wave(y: number, step: number, seed: number): string {
  let d = `M0 ${y}`
  for (let x = 0, i = 0; x < SEA_WIDTH; i++) {
    const w = step * (1 + 0.28 * Math.sin(i * 1.7 + seed))
    const h = step * 0.34 * (1 + 0.35 * Math.sin(i * 2.3 + seed * 3))
    d += ` q${(w * 0.42).toFixed(1)} ${(-h * 1.7).toFixed(1)} ${w.toFixed(1)} 0`
    x += w
  }
  return `${d} V${SEA_HEIGHT + 20} H0 Z`
}

const RINGS = [
  { rx: 800, ry: 610, seed: 1, fill: '#7BADB9' },
  { rx: 610, ry: 480, seed: 2.4, fill: '#A3CBC9' },
  { rx: 430, ry: 350, seed: 4.1, fill: '#CBE1D2' },
  { rx: 265, ry: 235, seed: 5.6, fill: '#F6E8C3' },
].map(({ rx, ry, seed, fill }) => ({ fill, d: hole(rx, ry, seed) }))

const layer = (y: number, step: number, seed: number, fill: string) => ({ fill, d: wave(y, step, seed) })
const BACK = [layer(66, 92, 0.6, '#A9D0BE'), layer(100, 74, 2.2, '#7DB7A5')]
const FRONT = [layer(146, 104, 1.1, '#5E93A8'), layer(186, 82, 3.7, '#477A90'), layer(226, 120, 5.2, '#325F75')]

function Sea({ className, layers, children }: {
  className: string
  layers: typeof BACK
  children?: React.ReactNode
}) {
  return (
    <svg className={`sea ${className}`} width={SEA_WIDTH} height={SEA_HEIGHT}>
      {children}
      {layers.map(({ d, fill }) => (
        <g key={fill} className="swell">
          <path d={d} fill={INK} opacity="0.16" transform="translate(5 -7)" />
          <path d={d} fill={fill} stroke="#FFFDF8" strokeOpacity="0.6" strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  )
}

function Cloud({ x, y, scale, drop }: { x: number; y: number; scale: number; drop: number }) {
  const d = 'M-78 24 Q-98 22 -94 4 Q-88 -14 -66 -10 Q-60 -40 -26 -36 Q-6 -62 26 -44 Q54 -46 58 -16 Q92 -20 92 6 Q92 24 72 24 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M0 -40 V${-drop}`} stroke="#FFFDF8" strokeWidth="2" strokeDasharray="7 5" />
      <path d={d} fill={INK} opacity="0.16" transform="translate(6 8)" />
      <path d={d} fill="#FFFDF8" />
      <path d="M-78 24 Q-98 22 -94 4 Q-60 16 -30 6 Q10 20 40 6 Q70 14 92 6 Q92 24 72 24 Z" fill="#DCE9E2" />
    </g>
  )
}

function Sky() {
  return (
    <svg className="sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <rect width="1440" height="900" fill="#5E93A8" />
      <g transform="translate(720 400)">
        {RINGS.map(({ d, fill }) => (
          <g key={fill}>
            <path d={d} fill="#2F5C70" opacity="0.42" stroke="#FFFDF8" strokeWidth="3" />
            <path d={d} fill={fill} transform="translate(5 9) scale(0.985)" />
          </g>
        ))}
        <circle r="122" cx="5" cy="7" fill={INK} opacity="0.14" />
        <path
          d={Array.from({ length: 48 }, (_, i) => {
            const a = (i / 48) * Math.PI * 2
            const r = i % 2 ? 122 : 142
            return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
          }).join('') + 'Z'}
          fill="#F7CF7C"
        />
        <circle r="106" fill="#F2B84B" />
      </g>
      <Cloud x={150} y={190} scale={1.05} drop={260} />
      <Cloud x={1295} y={150} scale={1.2} drop={220} />
      <Cloud x={1085} y={330} scale={0.62} drop={620} />
      <Cloud x={400} y={90} scale={0.6} drop={240} />
    </svg>
  )
}

function Islands() {
  return (
    <>
      <g transform={`translate(${SEA_WIDTH / 2 + 520} 80)`}>
        <path d="M-150 20 Q-90 -40 -30 -34 Q40 -62 90 -20 Q140 -14 170 20 Z" fill="#5C9C8A" />
        <path d="M-150 20 Q-90 -10 -20 -8 Q60 -24 170 20 Z" fill="#8DC2AF" />
        <path d="M-6 -36 L0 -112 H28 L34 -36 Z" fill="#FFFDF8" />
        <path d="M-2.5 -80 L-4.5 -58 H32.5 L30.5 -80 Z" fill="#E8836B" />
        <path d="M14 -112 H28 L34 -36 H14 Z" fill={INK} opacity="0.1" />
        <path d="M2 -130 H26 V-112 H2 Z" fill="#F2B84B" />
        <path d="M-4 -130 L14 -148 L32 -130 Z" fill="#E8836B" />
      </g>
      <g transform={`translate(${SEA_WIDTH / 2 - 560} 80)`}>
        <path d="M-210 20 L-120 -80 L-66 -26 L0 -118 L120 20 Z" fill="#6E9FAF" />
        <path d="M0 -118 L120 20 H26 Z" fill={INK} opacity="0.12" />
        <path d="M0 -118 L-24 -84 L-8 -90 L4 -78 L16 -90 L27 -87 Z" fill="#FFFDF8" />
        <path d="M-120 -80 L-66 -26 L-50 20 H-104 Z" fill={INK} opacity="0.12" />
      </g>
    </>
  )
}

function Boat({ room }: { room: RoomView | null }) {
  const players = room?.players ?? []
  const start = 160 - ((players.length - 1) * 34) / 2
  return (
    <svg className="boat" viewBox="0 0 320 204">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M160 26 V4 L186 12 L160 20" fill="#E8836B" />
        <path d="M160 22 L88 140 H232 Z" fill="#FFFDF8" />
        <path d="M160 22 L160 140 H232 Z" fill="#E6D9BD" />
        {players.map((p, i) => (
          <g key={p.id} transform={`translate(${start + i * 34} 112)`}>
            <g className={`rider ${room!.phase === 'answer' && room!.submitted.includes(p.id) ? 'up' : ''}`}>
              <CrewFigure index={i} />
            </g>
          </g>
        ))}
        <path d="M8 92 L62 198 H258 L312 92 L234 136 H86 Z" fill="#FFFDF8" />
        <path d="M8 92 L86 136 L62 198 Z" fill="#E6D9BD" />
        <path d="M312 92 L234 136 L258 198 Z" fill="#D6C7A6" />
        <path d="M86 136 L160 198 L234 136 Z" fill="#E8836B" />
      </g>
    </svg>
  )
}

/** 紙雕布景；船上的紙偶就是目前的玩家，送出答案會跳高 */
export function Scene({ room }: { room: RoomView | null }) {
  return (
    <div className={`scene ${room ? 'playing' : ''}`} aria-hidden="true">
      <Sky />
      <Sea className="back" layers={BACK}>
        <Islands />
      </Sea>
      <Boat room={room} />
      <Sea className="front" layers={FRONT} />
    </div>
  )
}
