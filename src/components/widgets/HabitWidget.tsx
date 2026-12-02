import { useState } from 'react'
import { Check, Flame, Plus, Trash2 } from 'lucide-react'
import type { HabitItem } from '../../types/desk'

interface HabitWidgetProps {
  habits: HabitItem[]
  onAdd: (title: string, emoji: string) => void
  onToggleDate: (habitId: string, dateStr: string) => void
  onRemove: (habitId: string) => void
}

function getLocalDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getLast7Days(): { dateStr: string; label: string }[] {
  const days: { dateStr: string; label: string }[] = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const label = new Intl.DateTimeFormat('ko-KR', { weekday: 'narrow' }).format(d)
    days.push({ dateStr: getLocalDateStr(d), label })
  }
  return days
}

function calcStreak(completedDates: string[], todayStr: string): number {
  const set = new Set(completedDates)
  const now = new Date()
  let offset = set.has(todayStr) ? 0 : 1
  let streak = 0
  while (true) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
    if (!set.has(getLocalDateStr(d))) break
    streak++
    offset++
  }
  return streak
}

export function HabitWidget({ habits, onAdd, onToggleDate, onRemove }: HabitWidgetProps) {
  const [input, setInput] = useState('')
  const [emoji, setEmoji] = useState('🌿')

  const days = getLast7Days()
  const todayStr = days[days.length - 1].dateStr

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    onAdd(input.trim(), emoji)
    setInput('')
  }

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <form onSubmit={handleSubmit} className="flex gap-1.5">
        <select
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          className="rounded-xl border px-1.5 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        >
          <option value="🌿">🌿</option>
          <option value="💧">💧</option>
          <option value="📚">📚</option>
          <option value="🏃">🏃</option>
          <option value="🧘">🧘</option>
        </select>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="매일 지킬 습관 추가..."
          className="flex-1 rounded-xl border px-2.5 py-1.5 text-xs outline-none"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        />
        <button
          type="submit"
          className="rounded-xl px-2.5 py-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          aria-label="습관 추가"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="desk-scrollbar flex max-h-56 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
        {habits.length === 0 ? (
          <p className="py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            작은 루틴을 하나 등록해 보세요.
          </p>
        ) : (
          habits.map((habit) => {
            const doneToday = habit.completedDates.includes(todayStr)
            const streak = calcStreak(habit.completedDates, todayStr)

            return (
              <div
                key={habit.id}
                className="group rounded-xl border p-2.5"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleDate(habit.id, todayStr)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition"
                      style={{
                        backgroundColor: doneToday ? 'var(--accent)' : 'transparent',
                        borderColor: doneToday ? 'var(--accent)' : 'var(--border-strong)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {doneToday ? <Check className="h-3 w-3" /> : <span className="text-xs">{habit.emoji}</span>}
                    </span>
                    <span className="truncate text-xs font-semibold">{habit.title}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {streak > 0 && (
                      <span
                        className="flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                      >
                        <Flame className="h-2.5 w-2.5" />
                        {streak}일
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemove(habit.id)}
                      title="삭제"
                      className="opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {days.map((d) => {
                    const checked = habit.completedDates.includes(d.dateStr)
                    return (
                      <button
                        key={d.dateStr}
                        type="button"
                        onClick={() => onToggleDate(habit.id, d.dateStr)}
                        title={`${d.dateStr} 완료 토글`}
                        className="flex flex-col items-center gap-0.5 rounded py-1 text-[9px] cursor-pointer"
                        style={{
                          backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                          color: checked ? 'var(--accent)' : 'var(--text-muted)',
                        }}
                      >
                        <span>{d.label}</span>
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: checked ? 'var(--accent)' : 'var(--border-strong)',
                          }}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
