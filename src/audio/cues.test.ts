import { expect, test } from 'vitest'
import { HOST_ID, addPlayer, createGame, reduce, removePlayer, submitAnswer, toView } from '../game/state'
import { cueFor } from './cues'

test('依房間變化決定音效', () => {
  const solo = createGame('甲')
  const lobby = addPlayer(solo, 'b', '乙')
  const answer = reduce(lobby, { type: 'start', questions: ['一', '二'] })
  const waiting = submitAnswer(answer, HOST_ID, 1, '貓')
  const reveal = submitAnswer(waiting, 'b', 1, '貓')
  const yes = reduce(reveal, { type: 'judge', agreed: true })
  const no = reduce(reveal, { type: 'judge', agreed: false })
  const cue = (a: typeof solo, b: typeof solo) => cueFor(toView(a), toView(b))

  expect(cueFor(null, null)).toBeNull()
  expect(cueFor(null, toView(solo))).toBe('join')
  expect(cueFor(toView(solo), null)).toBe('leave')
  expect(cue(solo, lobby)).toBe('join')
  expect(cue(lobby, removePlayer(lobby, 'b'))).toBe('leave')
  expect(cue(lobby, answer)).toBe('question')
  expect(cue(answer, waiting)).toBe('sent')
  expect(cue(waiting, reveal)).toBe('reveal')
  expect(cue(reveal, yes)).toBe('agree')
  expect(cue(reveal, no)).toBe('disagree')
  expect(cue(no, reduce(no, { type: 'next' }))).toBe('question')
  expect(cue(yes, reduce(yes, { type: 'next' }))).toBe('results')
  expect(cue(yes, yes)).toBeNull()
})
