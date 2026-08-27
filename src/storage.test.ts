import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadSessions, saveSession, type SessionRecord } from './storage'

const memory = new Map<string, string>()

beforeEach(() => {
  memory.clear()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
  })
})

const record = (correct: number): SessionRecord => ({
  id: String(correct),
  date: '2026-08-27T10:00:00.000Z',
  correct,
  total: 10,
  accuracy: correct * 10,
  perMinute: 3.3,
})

describe('session storage', () => {
  it('đọc lịch sử hợp lệ', () => {
    localStorage.setItem('tinh-nham-vnd:sessions', JSON.stringify([record(8)]))
    expect(loadSessions()).toEqual([record(8)])
  })

  it('bỏ qua JSON hỏng', () => {
    localStorage.setItem('tinh-nham-vnd:sessions', '{')
    expect(loadSessions()).toEqual([])
  })

  it('chỉ giữ 10 phiên mới nhất', () => {
    for (let index = 0; index < 12; index += 1) saveSession(record(index))
    expect(loadSessions()).toHaveLength(10)
    expect(loadSessions()[0].correct).toBe(11)
  })
})
