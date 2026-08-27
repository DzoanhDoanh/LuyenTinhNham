import { useCallback, useEffect, useRef, useState } from 'react'
import { calculateStats, createQuestion, formatVnd, levelForScore, normalizeMoneyInput, type Question } from './game'
import { loadSessions, saveSession, type SessionRecord } from './storage'

type Screen = 'home' | 'playing' | 'result'
const SESSION_SECONDS = 180

function Receipt({ question }: { question: Question }) {
  return (
    <section className="receipt" aria-label="Hóa đơn hiện tại">
      <div className="receipt-head">
        <span className="shop-mark">TT</span>
        <div><strong>TIỆM TÍNH</strong><small>Quầy luyện phản xạ</small></div>
      </div>
      <div className="receipt-rule" />
      <div className="receipt-labels"><span>Mặt hàng</span><span>Giá</span></div>
      <ul className="items">
        {question.items.map((item) => (
          <li key={item.name}><span><b aria-hidden="true">{item.icon}</b>{item.name}</span><strong>{formatVnd(item.price)}</strong></li>
        ))}
      </ul>
      <div className="receipt-rule" />
      {question.kind === 'change' && (
        <div className="receipt-summary"><span>Khách đưa</span><strong>{formatVnd(question.paid!)}</strong></div>
      )}
      <p className="receipt-thanks">Cảm ơn bạn đã ghé quầy</p>
    </section>
  )
}

function Keypad({ onKey }: { onKey: (key: string) => void }) {
  return (
    <div className="keypad" aria-label="Bàn phím số">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => <button key={key} onClick={() => onKey(String(key))}>{key}</button>)}
      <button className="key-clear" onClick={() => onKey('clear')}>Xóa</button>
      <button onClick={() => onKey('0')}>0</button>
      <button className="key-back" aria-label="Xóa một số" onClick={() => onKey('back')}>⌫</button>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [sessions, setSessions] = useState<SessionRecord[]>(() => loadSessions())
  const [question, setQuestion] = useState(() => createQuestion(1))
  const [answer, setAnswer] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)
  const [message, setMessage] = useState('')
  const [stamp, setStamp] = useState<'correct' | 'wrong' | null>(null)
  const [lastResult, setLastResult] = useState<SessionRecord | null>(null)
  const savedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const finishSession = useCallback(() => {
    if (savedRef.current) return
    savedRef.current = true
    const stats = calculateStats(correct, total, SESSION_SECONDS - secondsLeft || 1)
    const record: SessionRecord = { id: crypto.randomUUID(), date: new Date().toISOString(), correct, total, ...stats }
    setSessions(saveSession(record))
    setLastResult(record)
    setScreen('result')
  }, [correct, total, secondsLeft])

  useEffect(() => {
    if (screen !== 'playing') return
    if (secondsLeft <= 0) { finishSession(); return }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [screen, secondsLeft, finishSession])

  useEffect(() => {
    if (screen === 'playing') inputRef.current?.focus()
  }, [screen, question])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (screen !== 'playing' || event.key !== 'Escape') return
      if (window.confirm('Kết thúc phiên luyện sớm?')) finishSession()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [screen, finishSession])

  const startSession = () => {
    savedRef.current = false
    setQuestion(createQuestion(1))
    setAnswer('')
    setSecondsLeft(SESSION_SECONDS)
    setCorrect(0)
    setTotal(0)
    setMessage('')
    setStamp(null)
    setScreen('playing')
  }

  const submit = () => {
    const value = normalizeMoneyInput(answer)
    if (value === null) { setMessage('Nhập số tiền trước khi trả lời.'); return }
    const isCorrect = value === question.answer
    const nextCorrect = correct + (isCorrect ? 1 : 0)
    setCorrect(nextCorrect)
    setTotal((value) => value + 1)
    setStamp(isCorrect ? 'correct' : 'wrong')
    setMessage(isCorrect ? 'Chính xác!' : `Đáp án là ${formatVnd(question.answer)}`)
    setAnswer('')
    window.setTimeout(() => {
      setQuestion(createQuestion(levelForScore(nextCorrect)))
      setStamp(null)
    }, 420)
  }

  const pressKey = (key: string) => {
    if (key === 'clear') setAnswer('')
    else if (key === 'back') setAnswer((value) => value.slice(0, -1))
    else setAnswer((value) => (value + key).slice(0, 9))
  }

  const best = sessions.reduce((max, item) => Math.max(max, item.correct), 0)
  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`

  if (screen === 'home') return (
    <main className="home-shell">
      <nav className="brand"><span>TT</span><strong>TÍNH TIỀN NHANH</strong></nav>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">QUẦY TẠP HÓA · LUYỆN MỖI NGÀY</p>
          <h1>Nhẩm nhanh.<br /><em>Thối chuẩn.</em></h1>
          <p className="intro">Ba phút đứng quầy để đôi mắt đọc giá nhanh hơn và đầu óc tính tiền chắc hơn.</p>
          <button className="primary" onClick={startSession}>Bắt đầu 3 phút <span>→</span></button>
          <p className="shortcut">Dùng bàn phím số hoặc chạm trên màn hình</p>
        </div>
        <div className="counter-scene" aria-hidden="true">
          <div className="price-board"><small>HÔM NAY</small><strong>37.500đ</strong><span>+ 24.500đ = ?</span></div>
          <div className="counter-line" /><div className="basket">🧺</div><div className="calculator">789<br />456<br />123</div>
        </div>
      </section>
      <section className="home-stats">
        <div><small>KỶ LỤC CỦA BẠN</small><strong>{best || '—'}</strong><span>câu đúng / phiên</span></div>
        <div><small>PHIÊN GẦN NHẤT</small><strong>{sessions[0] ? `${sessions[0].accuracy}%` : '—'}</strong><span>độ chính xác</span></div>
        <div className="how"><small>CÁCH LUYỆN</small><p><b>01</b> Đọc hóa đơn</p><p><b>02</b> Nhẩm tổng hoặc tiền thối</p><p><b>03</b> Nhập đáp án</p></div>
      </section>
    </main>
  )

  if (screen === 'result' && lastResult) return (
    <main className="result-shell">
      <section className="result-card">
        <span className="result-mark">HOÀN THÀNH</span>
        <p className="eyebrow">CA LÀM VIỆC KẾT THÚC</p>
        <h1>{lastResult.correct} câu đúng</h1>
        <p>Ba phút luyện hôm nay đã được lưu trên thiết bị.</p>
        <div className="result-grid">
          <div><strong>{lastResult.accuracy}%</strong><span>Chính xác</span></div>
          <div><strong>{lastResult.perMinute}</strong><span>Câu / phút</span></div>
          <div><strong>{best}</strong><span>Kỷ lục</span></div>
        </div>
        <button className="primary" onClick={startSession}>Luyện thêm một phiên →</button>
        <button className="text-button" onClick={() => setScreen('home')}>Về trang chính</button>
      </section>
    </main>
  )

  return (
    <main className="practice-shell">
      <header className="practice-head">
        <div className="brand"><span>TT</span><strong>TÍNH TIỀN NHANH</strong></div>
        <div className="session-meta"><span>Câu đúng <strong>{correct}</strong></span><span aria-label={`Còn ${time}`} className={secondsLeft <= 15 ? 'urgent' : ''}>Còn lại <strong>{time}</strong></span></div>
      </header>
      <div className="practice-grid">
        <div className="receipt-wrap"><Receipt question={question} />{stamp && <div className={`stamp ${stamp}`}>{stamp === 'correct' ? 'CHÍNH XÁC' : 'CHƯA ĐÚNG'}</div>}</div>
        <section className="answer-panel">
          <p className="level">CẤP {levelForScore(correct)} · {question.kind === 'total' ? 'CỘNG HÓA ĐƠN' : 'TÍNH TIỀN THỐI'}</p>
          <h1>{question.kind === 'total' ? 'Tổng hóa đơn là bao nhiêu?' : 'Bạn cần thối lại bao nhiêu?'}</h1>
          <form onSubmit={(event) => { event.preventDefault(); submit() }}>
            <label htmlFor="money-answer">Câu trả lời của bạn</label>
            <div className="money-input"><input ref={inputRef} id="money-answer" inputMode="numeric" autoComplete="off" value={answer ? Number(answer).toLocaleString('vi-VN') : ''} onChange={(event) => setAnswer(event.target.value.replace(/\D/g, '').slice(0, 9))} /><span>đ</span></div>
            <button className="submit" type="submit">Trả lời <span>↵</span></button>
          </form>
          <p className="feedback" aria-live="polite">{message || 'Nhập số tiền, không cần gõ dấu chấm.'}</p>
          <Keypad onKey={pressKey} />
        </section>
      </div>
    </main>
  )
}
