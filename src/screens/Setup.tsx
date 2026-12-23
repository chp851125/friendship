import { useEffect, useState } from 'react'
import { allTags, filterByTags, groupByCategory, mergeQuestions, shuffle, type Bank } from '../game/banks'
import type { Session } from '../game/session'
import { COUNTS, MIN_PLAYERS, type RoomView, type Settings } from '../game/state'

export interface BankLoad {
  banks: Bank[] | null
  failed: boolean
  retry: () => void
}

const MODES = [
  { mode: 'A', title: '一致結束', text: '同一題一直答，直到大家一致' },
  { mode: 'B', title: '指定題數', text: '每題答一次，看一致率' },
] as const

export function SettingsSummary({ settings }: { settings: Settings }) {
  const { mode, count, bankNames, questionCount } = settings
  return (
    <section className="card">
      <h2>房主的設定</h2>
      <p>{mode === 'A' ? '一致結束：同一題答到大家一致' : `指定題數：${Math.min(count, questionCount)} 題`}</p>
      <p className="hint">
        {bankNames.length ? `題庫：${bankNames.join('、')}（共 ${questionCount} 題）` : '還沒選題庫'}
      </p>
    </section>
  )
}

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

function BankGroup({ category, banks, selected, open, onOpen, onSelect }: {
  category: string
  banks: Bank[]
  selected: string[]
  open: boolean
  onOpen: (open: boolean) => void
  onSelect: (ids: string[]) => void
}) {
  const ids = banks.map((b) => b.id)
  const chosen = ids.filter((id) => selected.includes(id)).length
  const all = chosen === ids.length
  const others = selected.filter((id) => !ids.includes(id))

  return (
    <section>
      <div className="group">
        <label className="check">
          <input
            type="checkbox"
            aria-label={`${category}整組`}
            checked={all}
            ref={(el) => {
              if (el) el.indeterminate = chosen > 0 && !all
            }}
            onChange={() => onSelect(all ? others : [...others, ...ids])}
          />
        </label>
        <button aria-expanded={open} onClick={() => onOpen(!open)}>
          <strong>{category}</strong>
          <small>
            已選 {chosen}/{ids.length}
          </small>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M2 4 H14 L8 13 Z" fill="currentColor" />
          </svg>
        </button>
      </div>
      {open && (
        <ul>
          {banks.map((bank) => (
            <li key={bank.id}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={selected.includes(bank.id)}
                  onChange={() => onSelect(toggle(selected, bank.id))}
                />
                <span>
                  <strong>{bank.name}</strong>
                  <small>
                    {bank.questions.length} 題{bank.tags.length > 0 && `，${bank.tags.join('、')}`}
                  </small>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function BankPicker({ banks, selected, onSelect }: {
  banks: Bank[]
  selected: string[]
  onSelect: (ids: string[]) => void
}) {
  const [tags, setTags] = useState<string[]>([])
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const visible = filterByTags(banks, tags)
  const hidden = banks.filter((b) => selected.includes(b.id) && !visible.includes(b))
  const without = selected.filter((id) => !visible.some((b) => b.id === id))

  return (
    <>
      <div className="row" role="group" aria-label="用標籤篩選題庫">
        {allTags(banks).map((tag) => (
          <button
            key={tag}
            className={`btn small ${tags.includes(tag) ? 'teal' : ''}`}
            aria-pressed={tags.includes(tag)}
            onClick={() => setTags(toggle(tags, tag))}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="banks">
        {groupByCategory(visible).map(({ category, banks: group }) => (
          <BankGroup
            key={category}
            category={category}
            banks={group}
            selected={selected}
            open={open[category] ?? tags.length > 0}
            onOpen={(value) => setOpen({ ...open, [category]: value })}
            onSelect={onSelect}
          />
        ))}
      </div>
      <div className="row">
        <button className="btn small" onClick={() => onSelect([...without, ...visible.map((b) => b.id)])}>
          全選
        </button>
        <button className="btn small" onClick={() => onSelect(without)}>
          全不選
        </button>
      </div>
      {hidden.length > 0 && (
        <p className="hint">沒顯示但仍會出題：{hidden.map((b) => b.name).join('、')}</p>
      )}
    </>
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
      <section className="card">
        <h2>玩法</h2>
        <div className="modes" role="group" aria-label="玩法">
          {MODES.map(({ mode, title, text }) => (
            <button
              key={mode}
              className={`btn ${settings.mode === mode ? 'yellow' : ''}`}
              aria-pressed={settings.mode === mode}
              onClick={() => set({ mode })}
            >
              {title}
              <small>{text}</small>
            </button>
          ))}
        </div>
        {settings.mode === 'B' && (
          <div className="row fill" role="group" aria-label="題數">
            {COUNTS.map((count) => (
              <button
                key={count}
                className={`btn small ${settings.count === count ? 'yellow' : ''}`}
                aria-pressed={settings.count === count}
                onClick={() => set({ count })}
              >
                {count} 題
              </button>
            ))}
          </div>
        )}
      </section>
      <section className="card">
        <h2>題庫</h2>
        {banks ? (
          <>
            <BankPicker banks={banks} selected={selected} onSelect={(ids) => select(banks, ids)} />
            <p role="status">
              <strong>
                已選 {selected.length} 個題庫、共 {questions.length} 題
              </strong>
            </p>
            {settings.mode === 'B' && questions.length > 0 && questions.length < settings.count && (
              <p className="hint">題目不到 {settings.count} 題，這局會玩 {questions.length} 題。</p>
            )}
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
        className="btn yellow"
        disabled={!!blocked}
        onClick={() => session.act({ type: 'start', questions: shuffle(questions) })}
      >
        {blocked || '開始'}
      </button>
    </>
  )
}
