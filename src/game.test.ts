import { describe, expect, it } from 'vitest'
import { calculateStats, createQuestion, normalizeMoneyInput } from './game'

describe('createQuestion', () => {
  it.each([
    [1, 2, 1000],
    [2, 3, 500],
    [3, 4, 500],
  ] as const)('tạo cấp %i với đúng số món và bước giá', (level, count, step) => {
    const question = createQuestion(level, () => 0.42)

    expect(question.items).toHaveLength(count)
    expect(question.items.every((item) => item.price % step === 0)).toBe(true)
    expect(question.total).toBe(question.items.reduce((sum, item) => sum + item.price, 0))
  })

  it('không tạo tiền thối âm', () => {
    const question = createQuestion(3, () => 0.9)

    expect(question.kind).toBe('change')
    expect(question.paid).toBeGreaterThanOrEqual(question.total)
    expect(question.answer).toBe(question.paid! - question.total)
  })
})

describe('normalizeMoneyInput', () => {
  it('loại bỏ định dạng tiền Việt', () => {
    expect(normalizeMoneyInput('37.500đ')).toBe(37500)
  })

  it('trả null cho đáp án rỗng', () => {
    expect(normalizeMoneyInput('  ')).toBeNull()
  })
})

describe('calculateStats', () => {
  it('tính độ chính xác và tốc độ', () => {
    expect(calculateStats(8, 10, 120)).toEqual({ accuracy: 80, perMinute: 5 })
  })
})
