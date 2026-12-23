import { expect, test } from 'vitest'
import { allTags, filterByTags, mergeQuestions, type Bank } from './banks'

const banks: Bank[] = [
  { id: 'a', name: 'A', tags: ['食物'], questions: ['1', '2'] },
  { id: 'b', name: 'B', tags: ['生活', '食物'], questions: ['2', '3'] },
  { id: 'c', name: 'C', tags: [], questions: ['4'] },
]
const ids = (list: Bank[]) => list.map((b) => b.id)

test('標籤篩選符合任一即可，不選為全部', () => {
  expect(allTags(banks)).toEqual(['食物', '生活'])
  expect(ids(filterByTags(banks, []))).toEqual(['a', 'b', 'c'])
  expect(ids(filterByTags(banks, ['生活']))).toEqual(['b'])
  expect(ids(filterByTags(banks, ['生活', '食物']))).toEqual(['a', 'b'])
})

test('合併所選題庫並去重', () => {
  expect(mergeQuestions(banks, ['a', 'b'])).toEqual(['1', '2', '3'])
  expect(mergeQuestions(banks, [])).toEqual([])
})
