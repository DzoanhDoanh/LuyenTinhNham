export interface SessionRecord {
  id: string
  date: string
  correct: number
  total: number
  accuracy: number
  perMinute: number
}

const KEY = 'tinh-nham-vnd:sessions'

export function loadSessions(): SessionRecord[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function saveSession(record: SessionRecord): SessionRecord[] {
  const sessions = [record, ...loadSessions()].slice(0, 10)
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions))
  } catch {
    // Storage can be unavailable in private browsing; the session still completes.
  }
  return sessions
}
