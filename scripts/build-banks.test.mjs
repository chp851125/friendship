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
    defaultOn: true,
    questions: ['題一', '題二'],
  })
})

test('缺名稱用檔名、缺標籤為空陣列', () => {
  expect(parseBank('題一', 'general/food')).toEqual({ id: 'general/food', name: 'food', tags: [], defaultOn: true, questions: ['題一'] })
})

test('預設關閉的題庫', () => {
  expect(parseBank('# 預設： 關\n題一', 'x').defaultOn).toBe(false)
  expect(parseBank('# 預設: 開\n題一', 'x').defaultOn).toBe(true)
})

test('掃描一層子資料夾，id 用相對路徑，並略過沒有題目的檔案', () => {
  mkdirSync(join(dir, 'sub'))
  writeFileSync(join(dir, 'sub', 'a.txt'), '題一')
  writeFileSync(join(dir, 'empty.txt'), '# 名稱: 空')
  const warn = vi.fn()
  expect(buildBanks(dir, warn).map((b) => b.id)).toEqual(['sub/a'])
  expect(warn).toHaveBeenCalledOnce()
})

test('完全沒有題庫時失敗', () => {
  expect(() => buildBanks(dir)).toThrow()
})
