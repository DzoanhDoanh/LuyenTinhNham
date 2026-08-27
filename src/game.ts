export type Level = 1 | 2 | 3
export type QuestionKind = 'total' | 'change'

export interface Product {
  name: string
  icon: string
  min: number
  max: number
}

export interface LineItem {
  name: string
  icon: string
  price: number
}

export interface Question {
  kind: QuestionKind
  items: LineItem[]
  total: number
  paid?: number
  answer: number
}

export interface SessionStats {
  accuracy: number
  perMinute: number
}

const PRODUCTS: Product[] = [
  { name: 'Cà phê sữa', icon: '☕', min: 15000, max: 45000 },
  { name: 'Bánh mì', icon: '🥖', min: 10000, max: 35000 },
  { name: 'Sữa tươi', icon: '🥛', min: 25000, max: 45000 },
  { name: 'Trái cây', icon: '🍊', min: 20000, max: 80000 },
  { name: 'Gạo', icon: '🍚', min: 50000, max: 180000 },
  { name: 'Rau xanh', icon: '🥬', min: 5000, max: 35000 },
  { name: 'Nước giặt', icon: '🫧', min: 70000, max: 200000 },
  { name: 'Trứng gà', icon: '🥚', min: 25000, max: 50000 },
]

const itemCounts: Record<Level, number> = { 1: 2, 2: 3, 3: 4 }

const pick = <T,>(items: T[], random: () => number) =>
  items[Math.min(items.length - 1, Math.floor(random() * items.length))]

export function createQuestion(level: Level, random = Math.random): Question {
  const step = level === 1 ? 1000 : 500
  const pool = [...PRODUCTS]
  const items = Array.from({ length: itemCounts[level] }, () => {
    const product = pick(pool, random)
    pool.splice(pool.indexOf(product), 1)
    const slots = Math.floor((product.max - product.min) / step) + 1
    const price = product.min + Math.floor(random() * slots) * step
    return { name: product.name, icon: product.icon, price }
  })
  const total = items.reduce((sum, item) => sum + item.price, 0)
  const kind: QuestionKind = random() < 0.5 ? 'total' : 'change'

  if (kind === 'total') return { kind, items, total, answer: total }

  const denominations = [10000, 20000, 50000, 100000, 200000, 500000]
  const paid = denominations.find((value) => value >= total) ?? Math.ceil(total / 500000) * 500000
  return { kind, items, total, paid, answer: paid - total }
}

export function normalizeMoneyInput(value: string): number | null {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

export function calculateStats(correct: number, total: number, seconds: number): SessionStats {
  return {
    accuracy: total ? Math.round((correct / total) * 100) : 0,
    perMinute: seconds ? Number((total / (seconds / 60)).toFixed(1)) : 0,
  }
}

export function levelForScore(correct: number): Level {
  if (correct >= 10) return 3
  if (correct >= 5) return 2
  return 1
}

export const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}đ`
