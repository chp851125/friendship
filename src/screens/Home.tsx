import { useState, type FormEvent } from 'react'
import type { RoomInfo } from '../game/session'
import {
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  cleanLine,
  cleanRoomId,
  createRoomId,
  isRoomId,
  textLength,
} from '../game/text'
import { Field } from '../ui/Field'
import { Title } from '../ui/Title'

export type Mode = 'create' | 'join'

export interface Draft extends RoomInfo {
  mode: Mode | null
}

interface Props {
  draft: Draft
  onDraft: (draft: Draft) => void
  notice: string
  onSubmit: (mode: Mode, info: RoomInfo) => void
}

function validate(mode: Mode, { roomId, password, name }: RoomInfo): string {
  if (mode === 'join' && !isRoomId(roomId)) return '房號是 6 碼英文與數字，請再確認一次'
  const length = textLength(password)
  if (length < PASSWORD_MIN || length > PASSWORD_MAX) return `密碼需要 ${PASSWORD_MIN}～${PASSWORD_MAX} 個字元`
  if (!name) return '請輸入暱稱'
  if (textLength(name) > NAME_MAX) return `暱稱最多 ${NAME_MAX} 個字`
  return ''
}

export function Home({ draft, onDraft, notice, onSubmit }: Props) {
  const [error, setError] = useState('')
  const { mode } = draft

  function choose(next: Mode | null) {
    setError('')
    onDraft({ ...draft, mode: next })
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!mode) return
    const info = {
      roomId: mode === 'create' ? createRoomId() : cleanRoomId(draft.roomId),
      password: draft.password.trim(),
      name: cleanLine(draft.name),
    }
    const problem = validate(mode, info)
    setError(problem)
    if (!problem) onSubmit(mode, info)
  }

  return (
    <main className="page home">
      <div className="hero">
        <Title />
        <p className="lead">同一題各自作答，看看大家是同一艘船，還是說翻就翻。</p>
      </div>
      <div className="panel">
        {notice && (
          <p className="card notice" role="alert">
            {notice}
          </p>
        )}
        {!mode ? (
          <div className="card">
            <h2>準備上船</h2>
            <button className="btn yellow big" onClick={() => choose('create')}>
              建立房間
            </button>
            <button className="btn teal big" onClick={() => choose('join')}>
              加入房間
            </button>
            <p className="hint">2～6 人一起玩，每個人用自己的手機或電腦。</p>
          </div>
        ) : (
          <form className="card form" onSubmit={submit} noValidate>
            <h2>{mode === 'create' ? '建立房間' : '加入房間'}</h2>
            {mode === 'join' && (
              <Field
                label="房號"
                className="code"
                autoCapitalize="characters"
                value={draft.roomId}
                onChange={(e) => onDraft({ ...draft, roomId: e.target.value })}
                onBlur={() => onDraft({ ...draft, roomId: cleanRoomId(draft.roomId) })}
              />
            )}
            <Field
              label="密碼"
              hint={mode === 'create' ? `自己訂，${PASSWORD_MIN}～${PASSWORD_MAX} 個字元` : '請向房主詢問'}
              autoCapitalize="none"
              value={draft.password}
              onChange={(e) => onDraft({ ...draft, password: e.target.value })}
            />
            <Field
              label="暱稱"
              hint={`最多 ${NAME_MAX} 個字`}
              value={draft.name}
              onChange={(e) => onDraft({ ...draft, name: e.target.value })}
            />
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="row fill">
              <button type="button" className="btn" onClick={() => choose(null)}>
                返回
              </button>
              <button type="submit" className={`btn ${mode === 'create' ? 'yellow' : 'teal'}`}>
                {mode === 'create' ? '建立房間' : '加入房間'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}
