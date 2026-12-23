import { uniqueName } from './text'

export const MAX_PLAYERS = 6
export const MIN_PLAYERS = 2
export const HOST_ID = 'host'

export interface Player {
  id: string
  name: string
}

export interface GameState {
  phase: 'lobby' | 'answer'
  players: Player[]
}

export type RejectReason = 'full' | 'started' | 'gone'

export type Action = { type: 'start' }

/** 廣播給所有人的快照 */
export interface RoomView {
  phase: GameState['phase']
  players: Player[]
}

export const createGame = (hostName: string): GameState => ({
  phase: 'lobby',
  players: [{ id: HOST_ID, name: uniqueName(hostName, []) }],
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
  return { ...state, players: state.players.filter((p) => p.id !== id) }
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'start':
      if (state.phase !== 'lobby' || state.players.length < MIN_PLAYERS) return state
      return { ...state, phase: 'answer' }
  }
}

export const toView = (state: GameState): RoomView => ({ phase: state.phase, players: state.players })
