import { useEffect, useRef, useState } from 'react'
import { Check, Copy, CornerDownRight } from 'lucide-react'
import {
  carryOver,
  findCarryOver,
  formatTasks,
  getTasks,
  getText,
  hourField,
  parseDateKey,
  shiftDate,
} from '../../planner/model'
import type { Entries } from '../../planner/model'
import { plannerStore } from '../../planner/store'
import { GrowingTextarea } from './GrowingTextarea'
import { TaskList } from './TaskList'

interface PlannerPageProps {
  date: string
  today: string
  /** 오늘을 보고 있을 때 강조할 현재 시각(시) */
  currentHour: number
  entries: Entries
}

const FIRST_HOUR = 7
const ALL_HOURS = Array.from({ length: 24 }, (_, hour) => hour)

export function PlannerPage({ date, today, currentHour, entries }: PlannerPageProps) {
  const [showAllHours, setShowAllHours] = useState(false)
  const [copied, setCopied] = useState<'done' | 'failed' | null>(null)
  const copiedTimer = useRef<number | undefined>(undefined)
  const tasks = getTasks(entries, date)
  const written = tasks.filter((task) => task.text.trim())
  const doneCount = written.filter((task) => task.done).length
  const carry = findCarryOver(entries, date)
  const hours = ALL_HOURS.filter(
    (hour) => showAllHours || hour >= FIRST_HOUR || getText(entries, date, hourField(hour)),
  )

  useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  const copyTasks = async () => {
    try {
      await navigator.clipboard.writeText(formatTasks(tasks))
      setCopied('done')
    } catch {
      setCopied('failed')
    }
    window.clearTimeout(copiedTimer.current)
    copiedTimer.current = window.setTimeout(() => setCopied(null), 2000)
  }

  const carryLabel = (from: string) => {
    if (from === shiftDate(date, -1)) return date === today ? '어제' : '전날'
    const day = parseDateKey(from)
    return `${day.getMonth() + 1}월 ${day.getDate()}일`
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <section aria-labelledby="tasks-title" className="planner-card p-4 sm:p-5">
        <div className="mb-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
          <h2 id="tasks-title" className="text-base font-bold">
            업무 리스트
            {written.length > 0 && (
              <span className="ml-2 text-xs font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {doneCount} / {written.length} 완료
              </span>
            )}
          </h2>
          <button
            type="button"
            className="planner-chip"
            disabled={written.length === 0}
            onClick={() => void copyTasks()}
          >
            {copied === 'done' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span aria-live="polite">
              {copied === 'done' ? '복사했어요' : copied === 'failed' ? '복사하지 못했어요' : '전체 복사'}
            </span>
          </button>
        </div>

        <GrowingTextarea
          aria-label="오늘의 메모"
          value={getText(entries, date, 'memo')}
          placeholder="오늘 가장 중요한 한 가지나 메모"
          onChange={(e) => plannerStore.set(date, 'memo', e.target.value)}
          className="mb-2 rounded-xl px-3 py-2"
          style={{ backgroundColor: 'var(--bg-input)' }}
        />

        {carry && (
          <button
            type="button"
            className="planner-chip mb-2 w-full"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            onClick={() => plannerStore.set(date, 'tasks', carryOver(tasks, carry.tasks))}
          >
            <CornerDownRight className="h-3.5 w-3.5" />
            {carryLabel(carry.date)} 못 끝낸 일 {carry.tasks.length}개 가져오기
          </button>
        )}

        <TaskList key={date} tasks={tasks} onChange={(next) => plannerStore.set(date, 'tasks', next)} />
      </section>

      <section aria-labelledby="schedule-title" className="planner-card p-4 sm:p-5">
        <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
          <h2 id="schedule-title" className="text-base font-bold">
            시간대별 일정
          </h2>
          <button type="button" className="planner-chip" onClick={() => setShowAllHours((prev) => !prev)}>
            {showAllHours ? '새벽 접기' : '새벽 시간 보기'}
          </button>
        </div>
        <ul>
          {hours.map((hour) => {
            const label = `${String(hour).padStart(2, '0')}:00`
            const field = hourField(hour)
            const isNow = date === today && hour === currentHour
            return (
              <li
                key={hour}
                className="flex items-start gap-3 border-b py-1"
                style={{ borderColor: 'var(--border-soft)' }}
              >
                <span
                  className="w-12 shrink-0 rounded-md py-1 text-center text-xs leading-6 tabular-nums"
                  style={{
                    backgroundColor: isNow ? 'var(--accent-soft)' : undefined,
                    color: isNow ? 'var(--accent)' : 'var(--text-muted)',
                    fontWeight: isNow ? 700 : 500,
                  }}
                >
                  {label}
                </span>
                <GrowingTextarea
                  aria-label={`${label} 일정`}
                  value={getText(entries, date, field)}
                  onChange={(e) => plannerStore.set(date, field, e.target.value)}
                  className="min-w-0 flex-1 py-1"
                />
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
