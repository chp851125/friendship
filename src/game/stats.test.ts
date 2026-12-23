import { expect, test } from 'vitest'
import type { Round } from './state'
import { getStats } from './stats'

const round = (agreed: boolean | null): Round => ({ question: '題', answers: [], agreed })

test('未判定的回合不列入', () => {
  expect(getStats([round(true), round(false), round(true), round(null)])).toEqual({ judged: 3, agreed: 2, rate: 67 })
})

test('沒有已判定的回合時沒有一致率', () => {
  expect(getStats([])).toEqual({ judged: 0, agreed: 0, rate: null })
  expect(getStats([round(null)]).rate).toBeNull()
})
