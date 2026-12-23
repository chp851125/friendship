import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export function parseBank(text, id) {
  let name = ''
  let tags = []
  let defaultOn = true
  const questions = new Set()
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    const line = raw.trim()
    if (!line) continue
    if (!line.startsWith('#')) {
      questions.add(line)
      continue
    }
    const meta = /^#\s*(名稱|標籤|預設)\s*[:：](.*)$/.exec(line)
    if (!meta) continue
    const value = meta[2].trim()
    if (meta[1] === '名稱') name = value
    else if (meta[1] === '預設') defaultOn = value !== '關'
    else tags = [...new Set(value.split(/[,，、]/).map((t) => t.trim()).filter(Boolean))]
  }
  return { id, name: name || basename(id), tags, defaultOn, questions: [...questions] }
}

export function buildBanks(dir, warn = console.warn) {
  const files = readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? readdirSync(join(dir, e.name)).map((f) => `${e.name}/${f}`) : e.name))
    .filter((f) => f.toLowerCase().endsWith('.txt'))
    .sort()
  const banks = []
  for (const file of files) {
    const bank = parseBank(readFileSync(join(dir, file), 'utf8'), file.slice(0, -4))
    if (bank.questions.length) banks.push(bank)
    else warn(`略過沒有題目的題庫：${file}`)
  }
  if (!banks.length) throw new Error(`找不到任何題庫：${dir}`)
  return banks
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = (p) => fileURLToPath(new URL(p, import.meta.url))
  const banks = buildBanks(path('../questions/'))
  mkdirSync(path('../public/questions/'), { recursive: true })
  writeFileSync(path('../public/questions/index.json'), JSON.stringify({ banks }))
  console.log(`題庫 ${banks.length} 個，共 ${banks.reduce((n, b) => n + b.questions.length, 0)} 題`)
}
