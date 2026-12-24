import { useEffect, useState } from 'react'
import { groupByCategory, mergeQuestions, shuffle, type Bank } from '../game/banks'
import type { Session } from '../game/session'
import { COUNT_MAX, MIN_PLAYERS, type RoomView, type Settings } from '../game/state'
import { ScrollArea } from '../ui/ScrollArea'

export interface BankLoad {
  banks: Bank[] | null
  failed: boolean
  retry: () => void
}

export const MODES = {
  A: { title: '一致結束', text: '一直換新題目，直到大家答案一致' },
  B: { title: '指定題數', text: '玩完自己訂的題數，看一致率' },
  C: { title: '無盡模式', text: '一直玩到房主喊停，看一致幾題' },
} as const

const MODE_IDS = ['A', 'B', 'C'] as const

const NAMES_SHOWN = 6

export function SettingsSummary({ settings }: { settings: Settings }) {
  const { mode, count, bankNames, questionCount } = settings
  const names = bankNames.slice(0, NAMES_SHOWN).join('、') + (bankNames.length > NAMES_SHOWN ? ` 等 ${bankNames.length} 個` : '')
  return (
    <section className="card summary">
      <h2 className="head yellow">房主正在準備</h2>
      <p>
        <strong>{MODES[mode].title}</strong>
        <br />
        {MODES[mode].text}
      </p>
      {mode === 'B' && <p>這局玩 {Math.min(count, questionCount)} 題</p>}
      <p>{bankNames.length ? `題庫：${names}（共 ${questionCount} 題）` : '還沒選題庫'}</p>
      <p className="notice" role="status">
        等房主開始遊戲
      </p>
    </section>
  )
}

function CountInput({ count, onCount }: { count: number; onCount: (count: number) => void }) {
  const [text, setText] = useState(String(count))

  function commit(value: number) {
    const next = Math.min(COUNT_MAX, Math.max(1, value))
    setText(String(next))
    onCount(next)
  }

  function type(raw: string) {
    const digits = raw.replace(/\D/g, '')
    if (Number(digits)) commit(Number(digits))
    else setText('')
  }

  return (
    <div className="count" role="group" aria-label="題數">
      <button className="btn small" aria-label="減少一題" disabled={count <= 1} onClick={() => commit(count - 1)}>
        −
      </button>
      <label>
        <input
          className="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="要玩幾題"
          value={text}
          onChange={(e) => type(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => setText(String(count))}
        />
        題
      </label>
      <button className="btn small" aria-label="增加一題" disabled={count >= COUNT_MAX} onClick={() => commit(count + 1)}>
        +
      </button>
    </div>
  )
}

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

function BankPicker({ banks, selected, onSelect }: {
  banks: Bank[]
  selected: string[]
  onSelect: (ids: string[]) => void
}) {
  const groups = groupByCategory(banks)
  const [current, setCurrent] = useState(groups[0]?.category)
  const shown = groups.find((g) => g.category === current)?.banks ?? []
  const ids = shown.map((b) => b.id)
  const all = ids.every((id) => selected.includes(id))
  const others = selected.filter((id) => !ids.includes(id))

  return (
    <div className="banks">
      <div className="row fill">
        <button className="btn small" disabled={selected.length === banks.length} onClick={() => onSelect(banks.map((b) => b.id))}>
          全選
        </button>
        <button className="btn small" disabled={!selected.length} onClick={() => onSelect([])}>
          全部取消
        </button>
      </div>
      <div className="tabs" role="group" aria-label="題庫分類">
        {groups.map(({ category, banks: group }) => {
          const chosen = group.filter((b) => selected.includes(b.id)).length
          return (
            <button key={category} aria-pressed={category === current} onClick={() => setCurrent(category)}>
              {category}
              <small aria-label={`已選 ${chosen} 個`} className={chosen ? 'on' : ''}>
                {chosen}
              </small>
            </button>
          )
        })}
      </div>
      <ScrollArea key={current} label={`「${current}」題庫`}>
        <ul>
          {shown.length > 1 && (
            <li>
              <label className="check">
                <input
                  type="checkbox"
                  checked={all}
                  ref={(el) => {
                    if (el) el.indeterminate = !all && ids.some((id) => selected.includes(id))
                  }}
                  onChange={() => onSelect(all ? others : [...others, ...ids])}
                />
                <span>整類「{current}」</span>
              </label>
            </li>
          )}
          {shown.map((bank) => (
            <li key={bank.id}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={selected.includes(bank.id)}
                  onChange={() => onSelect(toggle(selected, bank.id))}
                />
                <strong>{bank.name}</strong>
                <small>{bank.questions.length} 題</small>
              </label>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  )
}

export function Setup({ session, room, load }: { session: Session; room: RoomView; load: BankLoad }) {
  const { settings, players } = room
  const { banks } = load
  const selected = settings.bankIds ?? []
  const questions = mergeQuestions(banks ?? [], selected)
  const set = (patch: Partial<Settings>) => session.act({ type: 'settings', patch })

  function select(all: Bank[], ids: string[]) {
    const chosen = all.filter((b) => ids.includes(b.id))
    set({
      bankIds: chosen.map((b) => b.id),
      bankNames: chosen.map((b) => b.name),
      questionCount: mergeQuestions(all, ids).length,
    })
  }

  useEffect(() => {
    if (banks && settings.bankIds === null) select(banks, banks.filter((b) => b.defaultOn).map((b) => b.id))
  })

  const blocked =
    players.length < MIN_PLAYERS ? `至少 ${MIN_PLAYERS} 人才能開始` : !questions.length ? '先選至少一個題庫' : ''

  return (
    <>
      <section className="card mode-card">
        <h2 className="head yellow">玩法</h2>
        <div className="modes" role="group" aria-label="玩法">
          {MODE_IDS.map((mode) => (
            <button
              key={mode}
              className="btn"
              aria-pressed={settings.mode === mode}
              onClick={() => set({ mode })}
            >
              {MODES[mode].title}
              <small>{MODES[mode].text}</small>
            </button>
          ))}
        </div>
        <div className="count-slot">
          {settings.mode === 'B' && <CountInput count={settings.count} onCount={(count) => set({ count })} />}
        </div>
      </section>
      <section className="card bank-card">
        <h2 className="head coral">題庫</h2>
        {banks ? (
          <>
            <BankPicker banks={banks} selected={selected} onSelect={(ids) => select(banks, ids)} />
            <p role="status">
              <strong>
                已選 {selected.length} 個題庫，共 {questions.length} 題
                {settings.mode === 'B' && questions.length > 0 && questions.length < settings.count && '，會全部玩完'}
              </strong>
            </p>
          </>
        ) : load.failed ? (
          <>
            <p className="error" role="alert">
              題庫載入失敗，請檢查網路後再試一次
            </p>
            <button className="btn" onClick={load.retry}>
              重新載入
            </button>
          </>
        ) : (
          <p role="status">載入題庫中…</p>
        )}
      </section>
      <button
        className="btn yellow big start"
        disabled={!!blocked}
        onClick={() => session.act({ type: 'start', questions: shuffle(questions) })}
      >
        {blocked || '開始遊戲'}
      </button>
    </>
  )
}
