import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { buildBanks, parseBank } from './build-banks.mjs'

let dir
beforeEach(() => (dir = mkdtempSync(join(tmpdir(), 'banks-'))))
afterEach(() => rmSync(dir, { recursive: true, force: true }))

test('解析 BOM、全形符號、註解、空行與重複題目', () => {
  expect(parseBank('\uFEFF# 名稱：測試\r\n#標籤： 甲，乙、丙, 甲\r\n# 註解\r\n\r\n題一\r\n題二\r\n題一\r\n', 'x')).toEqual({
    id: 'x',
    name: '測試',
    tags: ['甲', '乙', '丙'],
    questions: ['題一', '題二'],
  })
})

test('缺名稱用檔名、缺標籤為空陣列', () => {
  expect(parseBank('題一', 'food')).toEqual({ id: 'food', name: 'food', tags: [], questions: ['題一'] })
})

test('掃描子資料夾並略過沒有題目的檔案', () => {
  mkdirSync(join(dir, 'sub'))
  writeFileSync(join(dir, 'sub', 'a.txt'), '題一')
  writeFileSync(join(dir, 'empty.txt'), '# 名稱: 空')
  const warn = vi.fn()
  expect(buildBanks(dir, warn).map((b) => b.id)).toEqual(['a'])
  expect(warn).toHaveBeenCalledOnce()
})

test('完全沒有題庫時失敗', () => {
  expect(() => buildBanks(dir)).toThrow()
})
