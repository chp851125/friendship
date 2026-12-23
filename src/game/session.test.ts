import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createFakeNet } from './fakeNet'
import { JOIN_TIMEOUT, hostRoom, joinRoom } from './session'
import { cleanRoomId, createRoomId, isRoomId, uniqueName } from './text'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

const info = (name: string, password = 'pass') => ({ roomId: 'ABC234', password, name })
const tick = () => vi.advanceTimersByTimeAsync(1)

test('房號格式與暱稱去重', () => {
  expect(isRoomId(createRoomId())).toBe(true)
  expect(cleanRoomId('ab-c0o1i234')).toBe('ABC234')
  expect(uniqueName('小明', ['小明', '小明2'])).toBe('小明3')
  expect(uniqueName('一二三四五六七八', ['一二三四五六七八'])).toBe('一二三四五六七2')
})

test('加入、重複暱稱、離開', async () => {
  const net = createFakeNet()
  const host = hostRoom(info('小明'), net)
  const guest = joinRoom(info('小明'), net)
  await tick()
  expect(guest.getView().status).toBe('online')
  expect(guest.getView().room!.players.map((p) => p.name)).toEqual(['小明', '小明2'])
  guest.leave()
  expect(host.getView().room!.players).toHaveLength(1)
})

test('密碼錯誤逾時提示', async () => {
  const net = createFakeNet()
  hostRoom(info('房主'), net)
  const guest = joinRoom(info('客人', 'nope'), net)
  await vi.advanceTimersByTimeAsync(JOIN_TIMEOUT - 100)
  expect(guest.getView().status).toBe('connecting')
  await vi.advanceTimersByTimeAsync(200)
  expect(guest.getView()).toMatchObject({ status: 'ended', message: expect.stringContaining('連不上') })
})

test('滿員與已開始都拒絕', async () => {
  const net = createFakeNet()
  const host = hostRoom(info('房主'), net)
  const guests = [1, 2, 3, 4, 5].map((n) => joinRoom(info(`客${n}`), net))
  await tick()
  const late = joinRoom(info('晚到'), net)
  await tick()
  expect(late.getView().message).toContain('滿')
  guests[0].leave()
  host.act({ type: 'start', questions: ['一'] })
  const later = joinRoom(info('更晚'), net)
  await tick()
  expect(later.getView().message).toContain('已經開始')
})

test('房主離線時全場結束', async () => {
  const net = createFakeNet()
  const host = hostRoom(info('房主'), net)
  const guest = joinRoom(info('客人'), net)
  await tick()
  host.leave()
  expect(guest.getView()).toMatchObject({ status: 'ended', message: expect.stringContaining('房主離線') })
})

test('一輪完整流程，答案揭曉前不外流', async () => {
  const net = createFakeNet()
  const host = hostRoom(info('房主'), net)
  const guest = joinRoom(info('客人'), net)
  await tick()
  host.act({ type: 'start', questions: ['一'] })
  guest.act({ type: 'judge', agreed: true })
  host.submit(1, '紅茶')
  expect(guest.getView().room).toMatchObject({ phase: 'answer', question: '一', submitted: ['host'] })
  expect(JSON.stringify(guest.getView())).not.toContain('紅茶')
  guest.submit(1, '綠茶')
  expect(guest.getView().room!.reveal!.answers.map((a) => a.text)).toEqual(['紅茶', '綠茶'])
  host.act({ type: 'judge', agreed: true })
  host.act({ type: 'next' })
  expect(guest.getView().room!.phase).toBe('results')
})

test('作答中有人離線就不再等他', async () => {
  const net = createFakeNet()
  const host = hostRoom(info('房主'), net)
  const [a, b] = ['甲', '乙'].map((n) => joinRoom(info(n), net))
  await tick()
  host.act({ type: 'start', questions: ['一'] })
  host.submit(1, '紅茶')
  a.submit(1, '紅茶')
  b.leave()
  expect(a.getView().room).toMatchObject({ phase: 'reveal', players: [{ name: '房主' }, { name: '甲' }] })
})

test('舊快照晚到時忽略', async () => {
  const handlers: ((data: unknown, from: string) => void)[] = []
  const guest = joinRoom(info('客人'), () => ({
    send: () => {},
    onMessage: (h) => void handlers.push(h),
    onPeerJoin: () => {},
    onPeerLeave: () => {},
    leave: () => {},
  }))
  handlers[0]({ t: 'state', seq: 5, you: 'g', room: { phase: 'reveal' } }, 'h')
  handlers[0]({ t: 'state', seq: 4, you: 'g', room: { phase: 'answer' } }, 'h')
  expect(guest.getView().room!.phase).toBe('reveal')
})
