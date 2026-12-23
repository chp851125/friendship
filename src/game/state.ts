import { cleanLine, textLength, uniqueName } from './text'

export const MAX_PLAYERS = 6
export const MIN_PLAYERS = 2
export const HOST_ID = 'host'
export const ANSWER_MAX = 50
export const COUNT_MAX = 999

export interface Player {
  id: string
  name: string
}

export interface Settings {
  /** A：一致就結束；B：指定題數；C：無盡，房主結束才停 */
  mode: 'A' | 'B' | 'C'
  count: number
  /** null 表示題庫還沒載入過 */
  bankIds: string[] | null
  bankNames: string[]
  questionCount: number
}

export interface Round {
  question: string
  answers: { name: string; text: string }[]
  /** null 表示房主還沒判定 */
  agreed: boolean | null
}

export interface GameState {
  phase: 'lobby' | 'answer' | 'reveal' | 'results'
  players: Player[]
  settings: Settings
  deck: string[]
  round: number
  answers: Record<string, string>
  history: Round[]
}

export type RejectReason = 'full' | 'started' | 'gone'

export type Action =
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'start'; questions: string[] }
  | { type: 'judge'; agreed: boolean }
  | { type: 'next' }
  | { type: 'end' }
  | { type: 'restart' }

/** 廣播給所有人的快照；作答期間只含「誰已送出」 */
export interface RoomView {
  phase: GameState['phase']
  players: Player[]
  settings: Settings
  round: number
  total: number
  question: string
  submitted: string[]
  reveal: Round | null
  history: Round[]
}

export const createGame = (hostName: string): GameState => ({
  phase: 'lobby',
  players: [{ id: HOST_ID, name: uniqueName(hostName, []) }],
  settings: { mode: 'A', count: 10, bankIds: null, bankNames: [], questionCount: 0 },
  deck: [],
  round: 0,
  answers: {},
  history: [],
})

export function joinBlocked(state: GameState): RejectReason | null {
  if (state.phase !== 'lobby') return 'started'
  return state.players.length >= MAX_PLAYERS ? 'full' : null
}

export function addPlayer(state: GameState, id: string, name: string): GameState {
  if (joinBlocked(state) || state.players.some((p) => p.id === id)) return state
  const player = { id, name: uniqueName(name, state.players.map((p) => p.name)) }
  return { ...state, players: [...state.players, player] }
}

export function removePlayer(state: GameState, id: string): GameState {
  if (id === HOST_ID || !state.players.some((p) => p.id === id)) return state
  const { [id]: _, ...answers } = state.answers
  return revealIfReady({ ...state, players: state.players.filter((p) => p.id !== id), answers })
}

const question = (state: GameState) => state.deck[state.round - 1] ?? ''

function revealIfReady(state: GameState): GameState {
  const { phase, players, answers } = state
  if (phase !== 'answer' || players.length < MIN_PLAYERS) return state
  if (!players.every((p) => p.id in answers)) return state
  const round: Round = {
    question: question(state),
    answers: players.map((p) => ({ name: p.name, text: answers[p.id] })),
    agreed: null,
  }
  return { ...state, phase: 'reveal', history: [...state.history, round] }
}

export function isAnswer(text: string): boolean {
  const length = textLength(cleanLine(text))
  return length >= 1 && length <= ANSWER_MAX
}

/** round 用來擋掉上一回合晚到的答案；送出後就不能再改 */
export function submitAnswer(state: GameState, id: string, round: number, text: string): GameState {
  if (state.phase !== 'answer' || round !== state.round || !isAnswer(text)) return state
  if (!state.players.some((p) => p.id === id) || id in state.answers) return state
  return revealIfReady({ ...state, answers: { ...state.answers, [id]: cleanLine(text) } })
}

/** 題目不重複，所以題庫出完時任何玩法都會結束 */
export const isLastRound = (mode: Settings['mode'], agreed: boolean | null, round: number, total: number) =>
  (mode === 'A' && agreed === true) || round >= total

export function reduce(state: GameState, action: Action): GameState {
  const last = state.history.at(-1)
  switch (action.type) {
    case 'settings':
      return state.phase === 'lobby' ? { ...state, settings: { ...state.settings, ...action.patch } } : state
    case 'start': {
      const { mode, count } = state.settings
      const all = [...new Set(action.questions)]
      const deck = mode === 'B' ? all.slice(0, Math.max(1, count)) : all
      if (state.phase !== 'lobby' || state.players.length < MIN_PLAYERS || !deck.length) return state
      return { ...state, phase: 'answer', deck, round: 1, answers: {}, history: [] }
    }
    case 'judge':
      if (state.phase !== 'reveal' || !last || last.agreed !== null) return state
      return { ...state, history: [...state.history.slice(0, -1), { ...last, agreed: action.agreed }] }
    case 'next': {
      if (state.phase !== 'reveal' || !last || last.agreed === null) return state
      if (isLastRound(state.settings.mode, last.agreed, state.round, state.deck.length)) return { ...state, phase: 'results' }
      return { ...state, phase: 'answer', round: state.round + 1, answers: {} }
    }
    case 'end':
      return state.phase === 'answer' || state.phase === 'reveal' ? { ...state, phase: 'results' } : state
    case 'restart':
      if (state.phase !== 'results') return state
      return { ...state, phase: 'lobby', deck: [], round: 0, answers: {}, history: [] }
  }
}

export const toView = (state: GameState): RoomView => ({
  phase: state.phase,
  players: state.players,
  settings: state.settings,
  round: state.round,
  total: state.deck.length,
  question: question(state),
  submitted: Object.keys(state.answers),
  reveal: state.phase === 'reveal' ? state.history.at(-1)! : null,
  history: state.phase === 'results' ? state.history : [],
})
