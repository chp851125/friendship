const INK = '#2D2A26'
const COLORS = ['#F2B84B', '#E8836B', '#7DB7A5', '#FFFDF8', '#8FB9C9', '#E9CFA0']

/** 每位玩家一個紙偶；依名單順序，第一個永遠是戴船長帽的房主。原點在臉的中心，半徑約 17 */
export function CrewFigure({ index }: { index: number }) {
  const i = index % COLORS.length
  const fill = COLORS[i]
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-15 32 Q-15 12 0 12 Q15 12 15 32 Z" fill={fill} />
      {i === 1 && <path d="M-15 -4 L-14 -23 L-3 -14 Z M15 -4 L14 -23 L3 -14 Z" fill={fill} />}
      {i === 3 && (
        <path d="M-10 -12 Q-17 -36 -8 -36 Q-1 -34 -2 -14 Z M10 -12 Q17 -36 8 -36 Q1 -34 2 -14 Z" fill={fill} />
      )}
      {i === 5 && (
        <>
          <circle cx="-12" cy="-13" r="6" fill={fill} />
          <circle cx="12" cy="-13" r="6" fill={fill} />
        </>
      )}
      <path d="M-17 1 Q-18 -16 0 -17 Q18 -16 17 1 Q16 16 0 16 Q-16 16 -17 1 Z" fill={fill} />
      {i === 0 && (
        <>
          <path d="M-15 -10 L-18 -23 Q0 -33 18 -23 L15 -10 Z" fill="#FFFDF8" />
          <path d="M-16 -13 Q0 -19 16 -13 L18 -7 Q0 -13 -18 -7 Z" fill="#5E93A8" />
          <circle cx="0" cy="-20" r="2.5" fill="#F2B84B" strokeWidth="1.5" />
        </>
      )}
      {i === 2 && (
        <>
          <path d="M0 -17 V-24" fill="none" />
          <path d="M0 -24 Q-13 -24 -13 -34 Q-1 -34 0 -24 Q1 -36 13 -35 Q13 -24 0 -24 Z" fill="#F2B84B" />
        </>
      )}
      {i === 4 && (
        <>
          <path d="M-16 -7 Q-15 -26 0 -26 Q15 -26 16 -7 Q0 -13 -16 -7 Z" fill="#E8836B" />
          <circle cx="0" cy="-28" r="4.5" fill="#FFFDF8" />
        </>
      )}
      <g stroke="none">
        <circle cx="-6" cy="0" r="2.1" fill={INK} />
        <circle cx="6" cy="0" r="2.1" fill={INK} />
        <ellipse cx="-10.5" cy="5" rx="3" ry="2" fill={i === 1 ? '#FFFDF8' : '#E8836B'} opacity="0.65" />
        <ellipse cx="10.5" cy="5" rx="3" ry="2" fill={i === 1 ? '#FFFDF8' : '#E8836B'} opacity="0.65" />
      </g>
      <path d="M-3.5 5 Q0 9 3.5 5" fill="none" />
    </g>
  )
}

export function Avatar({ index }: { index: number }) {
  return (
    <svg className="avatar" viewBox="-20 -38 40 58" aria-hidden="true">
      <CrewFigure index={index} />
    </svg>
  )
}
