import { expect, test } from 'vitest'
import { HOST_ID, addPlayer, createGame, reduce, removePlayer, submitAnswer, toView, type GameState, type Settings } from './state'

const lobby = (patch: Partial<Settings> = {}) => {
  const state = addPlayer(addPlayer(createGame('房主'), 'a', '甲'), 'b', '乙')
  return reduce(state, { type: 'settings', patch })
}
const start = (patch: Partial<Settings>, questions = ['一', '二', '三']) =>
  reduce(lobby(patch), { type: 'start', questions })
const answerAll = (state: GameState) =>
  state.players.reduce((s, p) => submitAnswer(s, p.id, s.round, `${p.name}的答案`), state)
const play = (state: GameState, agreed: boolean) =>
  reduce(reduce(answerAll(state), { type: 'judge', agreed }), { type: 'next' })

test('人數不足或沒有題目不能開始', () => {
  expect(reduce(createGame('房主'), { type: 'start', questions: ['一'] }).phase).toBe('lobby')
  expect(start({}, []).phase).toBe('lobby')
})

test('作答期間只公開誰已送出，送出後不能改，全員送出後揭曉', () => {
  let state = submitAnswer(start({}), 'a', 1, ' 原本的答案 ')
  expect(submitAnswer(state, 'a', 1, '想改答案')).toBe(state)
  expect(toView(state)).toMatchObject({ phase: 'answer', submitted: ['a'], reveal: null })
  expect(JSON.stringify(toView(state))).not.toContain('答案')
  state = submitAnswer(submitAnswer(state, 'b', 1, '乙答'), HOST_ID, 1, '房主答')
  expect(toView(state).reveal!.answers).toEqual([
    { name: '房主', text: '房主答' },
    { name: '甲', text: '原本的答案' },
    { name: '乙', text: '乙答' },
  ])
})

test('不合規則或過期的答案無效', () => {
  const state = start({})
  expect(submitAnswer(state, 'a', 1, '  ')).toBe(state)
  expect(submitAnswer(state, 'a', 1, '字'.repeat(51))).toBe(state)
  expect(submitAnswer(state, 'a', 1, '字'.repeat(50))).not.toBe(state)
  expect(submitAnswer(state, 'a', 0, '晚到')).toBe(state)
  expect(submitAnswer(state, 'x', 1, '路人')).toBe(state)
})

test('判定只算一次，未判定不能前進', () => {
  const revealed = answerAll(start({}))
  expect(reduce(revealed, { type: 'next' })).toBe(revealed)
  const judged = reduce(revealed, { type: 'judge', agreed: false })
  expect(reduce(judged, { type: 'judge', agreed: true })).toBe(judged)
})

test('模式 A：每次換新題，直到一致', () => {
  let state = play(start({ mode: 'A' }), false)
  expect(state).toMatchObject({ phase: 'answer', round: 2, answers: {} })
  expect(toView(state).question).toBe('二')
  state = play(state, true)
  expect(state.phase).toBe('results')
  expect(state.history.map((r) => r.agreed)).toEqual([false, true])
})

test('模式 B：題目不重複，題庫不足以題庫數量為上限', () => {
  let state = start({ mode: 'B', count: 5 }, ['一', '二', '二'])
  expect(toView(state).total).toBe(2)
  state = play(play(state, true), false)
  expect(state.phase).toBe('results')
  expect(state.history.map((r) => r.question)).toEqual(['一', '二'])
})

test('模式 C：判定一致也繼續，題庫出完或房主結束才停', () => {
  let state = play(play(start({ mode: 'C', count: 1 }), true), false)
  expect(state).toMatchObject({ phase: 'answer', round: 3 })
  expect(reduce(state, { type: 'end' }).phase).toBe('results')
  state = play(state, true)
  expect(state.phase).toBe('results')
  expect(state.history.map((r) => r.question)).toEqual(['一', '二', '三'])
})

test('離線的人不再等他的答案；只剩一人不自動揭曉', () => {
  let state = submitAnswer(submitAnswer(start({}), 'a', 1, '甲答'), HOST_ID, 1, '房主答')
  expect(removePlayer(state, 'b').phase).toBe('reveal')
  state = removePlayer(removePlayer(submitAnswer(start({}), HOST_ID, 1, '房主答'), 'a'), 'b')
  expect(state.phase).toBe('answer')
})

test('房主可隨時結束，未判定的回合保留為 null', () => {
  expect(reduce(lobby(), { type: 'end' }).phase).toBe('lobby')
  expect(reduce(start({}), { type: 'end' })).toMatchObject({ phase: 'results', history: [] })
  const state = reduce(answerAll(start({})), { type: 'end' })
  expect(state.phase).toBe('results')
  expect(state.history[0].agreed).toBeNull()
})

test('重新開始回大廳、保留玩家與設定、可再加入', () => {
  const results = reduce(start({ mode: 'B', count: 10 }), { type: 'end' })
  expect(addPlayer(results, 'c', '丙')).toBe(results)
  const state = reduce(results, { type: 'restart' })
  expect(state).toMatchObject({ phase: 'lobby', settings: { mode: 'B', count: 10 }, history: [] })
  expect(state.players).toHaveLength(3)
  expect(addPlayer(state, 'c', '丙').players).toHaveLength(4)
})
