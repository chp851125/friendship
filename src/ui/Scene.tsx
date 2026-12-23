const CREW = ['#F2B84B', '#E8836B', '#7DB7A5', '#FFFDF8', '#5E93A8', '#F6EFE0']

function Wave({ id, height, tile, path, fill, shift }: {
  id: string
  height: number
  tile: number
  path: string
  fill: string
  shift: number
}) {
  return (
    <svg className="wave" height={height} aria-hidden="true">
      <defs>
        <pattern id={id} x={shift} width={tile} height={height} patternUnits="userSpaceOnUse">
          <path d={`${path} V${height + 4} H-4 Z`} fill={fill} stroke="#2D2A26" strokeWidth="2" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

function Boat({ crew }: { crew: number }) {
  return (
    <svg className="boat" viewBox="0 0 128 92" aria-hidden="true">
      <g stroke="#2D2A26" strokeWidth="2" strokeLinejoin="round">
        <path d="M64 4 L38 58 H90 Z" fill="#FFFDF8" />
        <path d="M64 4 L64 58 H90 Z" fill="#F2B84B" />
        {CREW.slice(0, crew).map((color, i) => (
          <circle key={color} cx={24 + i * 16} cy={54} r="7" fill={color} />
        ))}
        <path d="M4 48 L30 86 H98 L124 48 L92 60 H36 Z" fill="#FFFDF8" />
        <path d="M36 60 L64 86 L92 60 Z" fill="#E8836B" />
      </g>
    </svg>
  )
}

/** 底部剪紙海面；船上的小紙人數量等於玩家數 */
export function Scene({ crew }: { crew: number }) {
  return (
    <div className="scene">
      <Wave id="w1" height={100} tile={56} shift={0} fill="#7DB7A5" path="M-4 26 L0 26 L28 4 L56 26 L60 26" />
      <Boat crew={crew} />
      <Wave id="w2" height={64} tile={72} shift={-20} fill="#5E93A8" path="M-4 20 L0 20 Q18 -12 36 20 Q54 -12 72 20 L76 20" />
      <Wave id="w3" height={34} tile={44} shift={10} fill="#F6EFE0" path="M-4 18 L0 18 L22 3 L44 18 L48 18" />
    </div>
  )
}
