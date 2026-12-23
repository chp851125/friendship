const LETTERS = [
  { c: '友', x: 88, y: 92, size: 118, tilt: -7, fill: '#F2B84B' },
  { c: '誼', x: 222, y: 98, size: 118, tilt: 4, fill: '#FFFDF8' },
  { c: '的', x: 330, y: 116, size: 66, tilt: -5, fill: '#E6D9BD' },
  { c: '小', x: 210, y: 246, size: 132, tilt: 5, fill: '#7DB7A5' },
  { c: '船', x: 366, y: 240, size: 156, tilt: -5, fill: '#E8836B' },
]

/** 沿著字形剪下來的色紙：墨色厚底、色紙邊、墨色字 */
export function Title() {
  return (
    <h1 className="title" aria-label="友誼的小船">
      <svg viewBox="0 0 470 340" aria-hidden="true">
        {LETTERS.map(({ c, x, y, size, tilt, fill }) => {
          const text = { textAnchor: 'middle', dominantBaseline: 'central', strokeLinejoin: 'round' } as const
          return (
            <g key={c} transform={`translate(${x} ${y}) rotate(${tilt})`} fontSize={size} fontWeight="900">
              <text {...text} x="5" y="7" fill="#2D2A26" stroke="#2D2A26" strokeWidth="38">{c}</text>
              <text {...text} fill="#2D2A26" stroke="#2D2A26" strokeWidth="38">{c}</text>
              <text {...text} fill={fill} stroke={fill} strokeWidth="32">{c}</text>
              <text {...text} fill="#2D2A26" stroke="#2D2A26" strokeWidth="4">{c}</text>
            </g>
          )
        })}
      </svg>
    </h1>
  )
}
