import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { DDayItem, TodoItem } from '../../types/desk'

interface CalendarWidgetProps {
  ddays: DDayItem[]
  todos: TodoItem[]
}

function toLocalDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function CalendarWidget({ ddays, todos }: CalendarWidgetProps) {
  const [todayStr] = useState(() => toLocalDateStr(new Date()))
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(todayStr)

  const year = cursor.getFullYear()
  const month = cursor.getMonth()

  const cells = useMemo(() => {
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const result: (string | null)[] = []
    for (let i = 0; i < firstWeekday; i++) result.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      result.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
    }
    return result
  }, [year, month])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, { ddays: DDayItem[]; todos: TodoItem[] }>()
    const ensure = (date: string) => {
      let entry = map.get(date)
      if (!entry) {
        entry = { ddays: [], todos: [] }
        map.set(date, entry)
      }
      return entry
    }
    for (const d of ddays) ensure(d.date).ddays.push(d)
    for (const t of todos) {
      if (t.dueDate) ensure(t.dueDate).todos.push(t)
    }
    return map
  }, [ddays, todos])

  const selectedEvents = eventsByDate.get(selectedDate)

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold">
          {year}년 {month + 1}월
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="rounded-lg p-1 transition hover:opacity-80 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)' }}
            title="이전 달"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date()
              setCursor(new Date(now.getFullYear(), now.getMonth(), 1))
              setSelectedDate(todayStr)
            }}
            className="rounded-lg px-2 py-0.5 text-[10px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-muted)' }}
          >
            오늘
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="rounded-lg p-1 transition hover:opacity-80 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)' }}
            title="다음 달"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
        {WEEKDAYS.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map((dateStr, idx) => {
          if (!dateStr) return <div key={`empty-${idx}`} />
          const dayNum = Number(dateStr.slice(-2))
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate
          const hasEvent = eventsByDate.has(dateStr)

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDate(dateStr)}
              className="relative flex h-7 flex-col items-center justify-center rounded-lg text-[11px] font-medium transition cursor-pointer"
              style={{
                backgroundColor: isSelected
                  ? 'var(--accent)'
                  : isToday
                    ? 'var(--accent-soft)'
                    : 'transparent',
                color: isSelected
                  ? 'var(--accent-text)'
                  : isToday
                    ? 'var(--accent)'
                    : 'var(--text-main)',
              }}
            >
              <span>{dayNum}</span>
              {hasEvent && (
                <span
                  className="absolute bottom-0.5 h-1 w-1 rounded-full"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-text)' : 'var(--warm)',
                  }}
                />
              )}
            </button>
          )
        })}
      </div>

      <div
        className="rounded-xl border px-3 py-2 text-[11px]"
        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
      >
        <div className="mb-1 font-semibold" style={{ color: 'var(--text-muted)' }}>
          {selectedDate} 일정
        </div>
        {!selectedEvents ||
        (selectedEvents.ddays.length === 0 && selectedEvents.todos.length === 0) ? (
          <div style={{ color: 'var(--text-muted)' }}>등록된 D-Day나 할 일이 없습니다.</div>
        ) : (
          <div className="space-y-1">
            {selectedEvents.ddays.map((d) => (
              <div key={d.id} className="truncate font-medium">
                {d.emoji} {d.title}
              </div>
            ))}
            {selectedEvents.todos.map((t) => (
              <div key={t.id} className={`truncate ${t.done ? 'line-through opacity-55' : ''}`}>
                • {t.text}
                {t.dueTime ? ` (${t.dueTime})` : ''}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
