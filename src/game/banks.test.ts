import { expect, test } from 'vitest'
import { groupByCategory, mergeQuestions, type Bank } from './banks'

const banks: Bank[] = [
  { id: 'a', name: 'A', tags: ['食物'], defaultOn: true, questions: ['1', '2'] },
  { id: 'b', name: 'B', tags: ['生活', '食物'], defaultOn: true, questions: ['2', '3'] },
  { id: 'c', name: 'C', tags: [], defaultOn: true, questions: ['4'] },
]
const ids = (list: Bank[]) => list.map((b) => b.id)

test('合併所選題庫並去重', () => {
  expect(mergeQuestions(banks, ['a', 'b'])).toEqual(['1', '2', '3'])
  expect(mergeQuestions(banks, [])).toEqual([])
})

test('依第一個標籤分類，固定分類在前', () => {
  const tagged = (id: string, ...tags: string[]): Bank => ({ id, name: id, tags, defaultOn: true, questions: ['1'] })
  const groups = groupByCategory([tagged('a', '自訂'), tagged('b'), tagged('c', '專屬', '通用'), tagged('d', '通用'), tagged('e', '知識')])
  expect(groups.map((g) => [g.category, ids(g.banks)])).toEqual([
    ['通用', ['b', 'd']],
    ['知識', ['e']],
    ['專屬', ['c']],
    ['自訂', ['a']],
  ])
})
