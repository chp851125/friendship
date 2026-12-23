import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export function parseBank(text, id) {
  let name = ''
  let tags = []
  const questions = new Set()
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    const line = raw.trim()
    if (!line) continue
    if (!line.startsWith('#')) {
      questions.add(line)
      continue
    }
    const meta = /^#\s*(名稱|標籤)\s*[:：](.*)$/.exec(line)
    if (!meta) continue
    const value = meta[2].trim()
    if (meta[1] === '名稱') name = value
    else tags = [...new Set(value.split(/[,，、]/).map((t) => t.trim()).filter(Boolean))]
  }
  return { id, name: name || id, tags, questions: [...questions] }
}

export function buildBanks(dir, warn = console.warn) {
  const files = readdirSync(dir, { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.toLowerCase().endsWith('.txt'))
    .sort()
  const stem = (f) => basename(f).slice(0, -4)
  const banks = []
  for (const file of files) {
    const unique = files.filter((f) => stem(f) === stem(file)).length === 1
    const bank = parseBank(readFileSync(join(dir, file), 'utf8'), unique ? stem(file) : file.slice(0, -4))
    if (bank.questions.length) banks.push(bank)
    else warn(`略過沒有題目的題庫：${file}`)
  }
  if (!banks.length) throw new Error(`找不到任何題庫：${dir}`)
  return banks
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = fileURLToPath(new URL('../public/questions/', import.meta.url))
  const banks = buildBanks(dir)
  writeFileSync(join(dir, 'index.json'), JSON.stringify({ banks }))
  console.log(`題庫 ${banks.length} 個，共 ${banks.reduce((n, b) => n + b.questions.length, 0)} 題`)
}
