import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { DDayItem } from '../../types/desk'

interface DDayWidgetProps {
  ddays: DDayItem[]
  onUpsert: (item: Omit<DDayItem, 'id'> & { id?: string }) => void
  onRemove: (id: string) => void
}

function calcDDayLabel(targetDate: string): { text: string; isToday: boolean; isPast: boolean } {
  const [y, m, d] = targetDate.split('-').map(Number)
  if (!y || !m || !d) return { text: '날짜 오류', isToday: false, isPast: false }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(y, m - 1, d)
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return { text: 'D-Day', isToday: true, isPast: false }
  if (diffDays > 0) return { text: `D-${diffDays}`, isToday: false, isPast: false }
  return { text: `D+${Math.abs(diffDays)}`, isToday: false, isPast: true }
}

const EMOJI_CHOICES = ['🌿', '📅', '✨', '📚', '☕', '🎯']

export function DDayWidget({ ddays, onUpsert, onRemove }: DDayWidgetProps) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [emoji, setEmoji] = useState('🌿')
  const [category, setCategory] = useState('일상')

  const openCreate = () => {
    setEditingId(undefined)
    setTitle('')
    setDate('')
    setEmoji('🌿')
    setCategory('일상')
    setShowForm(true)
  }

  const openEdit = (item: DDayItem) => {
    setEditingId(item.id)
    setTitle(item.title)
    setDate(item.date)
    setEmoji(item.emoji)
    setCategory(item.category || '일상')
    setShowForm(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return
    onUpsert({
      id: editingId,
      title: title.trim(),
      date,
      emoji,
      category: category.trim() || '일정',
    })
    setShowForm(false)
    setEditingId(undefined)
  }

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="desk-scrollbar flex max-h-52 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
        {ddays.length === 0 ? (
          <p className="py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            기억하고 싶은 날짜를 추가해 보세요.
          </p>
        ) : (
          ddays.map((item) => {
            const info = calcDDayLabel(item.date)
            return (
              <div
                key={item.id}
                className="group flex items-center justify-between rounded-xl border px-3 py-2.5"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="text-base">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">{item.title}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {item.date} · {item.category || '일정'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <span
                    className="rounded-lg px-2 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: info.isToday
                        ? 'var(--warm-soft)'
                        : info.isPast
                          ? 'var(--bg-subtle)'
                          : 'var(--accent-soft)',
                      color: info.isToday
                        ? 'var(--warm)'
                        : info.isPast
                          ? 'var(--text-muted)'
                          : 'var(--accent)',
                    }}
                  >
                    {info.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    title="수정"
                    className="opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    title="삭제"
                    className="opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 rounded-xl border p-2.5 text-xs"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
        >
          <div className="flex gap-1">
            {EMOJI_CHOICES.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className="rounded-md px-1.5 py-0.5 text-sm cursor-pointer"
                style={{
                  backgroundColor: emoji === em ? 'rgba(var(--bg-card-rgb), 1)' : 'transparent',
                }}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="일정 이름"
              className="rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              required
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="카테고리"
              className="rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            />
          </div>
          <div className="flex gap-1.5">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              required
            />
            <button
              type="submit"
              className="rounded-lg px-3 py-1.5 font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              {editingId ? '수정' : '추가'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-2 py-1.5 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              취소
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center justify-center gap-1 rounded-xl border border-dashed py-2 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>일정 추가</span>
        </button>
      )}
    </div>
  )
}
