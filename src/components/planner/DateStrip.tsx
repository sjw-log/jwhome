import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { isDateKey, parseDateKey, shiftDate } from '../../planner/model'

interface DateStripProps {
  date: string
  today: string
  hasRecord: (date: string) => boolean
  onSelect: (date: string) => void
}

const DAYS_AROUND = 21
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function DateStrip({ date, today, hasRecord, onSelect }: DateStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const days = Array.from({ length: DAYS_AROUND * 2 + 1 }, (_, index) =>
    shiftDate(date, index - DAYS_AROUND),
  )

  useEffect(() => {
    const center = () => {
      const scroller = scrollerRef.current
      const selected = scroller?.querySelector<HTMLElement>('[aria-current="date"]')
      if (!scroller || !selected) return
      scroller.scrollLeft = selected.offsetLeft - (scroller.clientWidth - selected.offsetWidth) / 2
    }
    center()
    window.addEventListener('resize', center)
    return () => window.removeEventListener('resize', center)
  }, [date])

  return (
    <section aria-label="날짜 선택" className="planner-card p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <input
          type="date"
          aria-label="날짜로 이동"
          value={date}
          onChange={(e) => isDateKey(e.target.value) && onSelect(e.target.value)}
          className="planner-chip"
          
        />
        <div className="flex gap-1.5">
          <button type="button" aria-label="이전 날" className="planner-chip" onClick={() => onSelect(shiftDate(date, -1))}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className="planner-chip" disabled={date === today} onClick={() => onSelect(today)}>
            오늘
          </button>
          <button type="button" aria-label="다음 날" className="planner-chip" onClick={() => onSelect(shiftDate(date, 1))}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={scrollerRef} className="desk-scrollbar relative flex gap-1 overflow-x-auto pb-2">
        {days.map((day) => {
          const value = parseDateKey(day)
          const selected = day === date
          const isToday = day === today
          const weekday = value.getDay()
          return (
            <button
              key={day}
              type="button"
              aria-label={`${value.getMonth() + 1}월 ${value.getDate()}일 ${WEEKDAYS[weekday]}요일${hasRecord(day) ? ', 기록 있음' : ''}`}
              aria-current={selected ? 'date' : undefined}
              onClick={() => onSelect(day)}
              className="planner-focus flex w-13 shrink-0 cursor-pointer flex-col items-center rounded-xl py-1.5"
              style={{
                backgroundColor: selected ? 'var(--accent)' : isToday ? 'var(--accent-soft)' : 'transparent',
                color: selected ? 'var(--accent-text)' : 'var(--text-main)',
              }}
            >
              <span
                className="text-[11px]"
                style={{
                  color: selected ? 'inherit' : weekday === 0 ? 'var(--warm)' : 'var(--text-muted)',
                }}
              >
                {isToday ? '오늘' : value.getDate() === 1 ? `${value.getMonth() + 1}월` : WEEKDAYS[weekday]}
              </span>
              <span className="text-lg font-bold tabular-nums leading-6">{value.getDate()}</span>
              <span
                className="h-1 w-1 rounded-full"
                style={{ backgroundColor: hasRecord(day) ? 'currentColor' : 'transparent' }}
              />
            </button>
          )
        })}
      </div>
    </section>
  )
}
