import { useState } from 'react'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import type { TodoItem, TodoPriority } from '../../types/desk'

interface TodoWidgetProps {
  todos: TodoItem[]
  onAdd: (item: Omit<TodoItem, 'id' | 'done' | 'createdAt'>) => void
  onUpdate: (id: string, patch: Partial<Omit<TodoItem, 'id' | 'createdAt'>>) => void
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onClearDone: () => void
}

const PRIORITY_STYLE: Record<TodoPriority, { label: string; color: string }> = {
  high: { label: '높음', color: 'var(--warm)' },
  medium: { label: '보통', color: 'var(--accent)' },
  low: { label: '낮음', color: 'var(--text-muted)' },
}

export function TodoWidget({
  todos,
  onAdd,
  onUpdate,
  onToggle,
  onRemove,
  onClearDone,
}: TodoWidgetProps) {
  const [input, setInput] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [priority, setPriority] = useState<TodoPriority>('medium')
  const [showOptions, setShowOptions] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  const activeTodos = todos.filter((t) => !t.done)
  const doneTodos = todos.filter((t) => t.done)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    onAdd({
      text: input.trim(),
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      priority,
    })
    setInput('')
    setDueDate('')
    setDueTime('')
    setPriority('medium')
    setShowOptions(false)
  }

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }

  const commitEdit = (id: string) => {
    if (editText.trim()) {
      onUpdate(id, { text: editText.trim() })
    }
    setEditingId(null)
  }

  const renderTodoRow = (todo: TodoItem) => (
    <div
      key={todo.id}
      className="group flex items-start justify-between gap-2 rounded-xl px-2.5 py-2 transition"
      style={{ backgroundColor: 'var(--bg-input)' }}
    >
      <div className="flex flex-1 items-start gap-2">
        <button
          type="button"
          onClick={() => onToggle(todo.id)}
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition cursor-pointer"
          style={{
            backgroundColor: todo.done ? 'var(--accent)' : 'transparent',
            borderColor: todo.done ? 'var(--accent)' : 'var(--border-strong)',
            color: 'var(--accent-text)',
          }}
        >
          {todo.done && <Check className="h-3 w-3" />}
        </button>

        <div className="min-w-0 flex-1">
          {editingId === todo.id ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={() => commitEdit(todo.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitEdit(todo.id)
                if (e.key === 'Escape') setEditingId(null)
              }}
              autoFocus
              className="w-full rounded border px-1.5 py-0.5 text-xs outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-strong)' }}
            />
          ) : (
            <div className={`text-xs leading-relaxed ${todo.done ? 'line-through opacity-55' : ''}`}>
              {todo.text}
            </div>
          )}

          {(todo.dueDate || todo.dueTime || todo.priority === 'high') && (
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span style={{ color: PRIORITY_STYLE[todo.priority].color }}>
                ● {PRIORITY_STYLE[todo.priority].label}
              </span>
              {todo.dueDate && (
                <span style={{ color: 'var(--text-muted)' }}>
                  {todo.dueDate}
                  {todo.dueTime ? ` ${todo.dueTime}` : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => startEdit(todo)}
          title="수정"
          className="opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onRemove(todo.id)}
          title="삭제"
          className="opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <form onSubmit={handleSubmit} className="space-y-1.5">
        <div className="flex gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="오늘 할 일을 적어보세요..."
            className="flex-1 rounded-xl border px-3 py-2 text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
          />
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            title="날짜·우선순위 설정"
            className="rounded-xl border px-2.5 text-[11px] font-medium cursor-pointer"
            style={{
              backgroundColor: showOptions ? 'var(--accent-soft)' : 'var(--bg-input)',
              borderColor: 'var(--border-soft)',
              color: showOptions ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            옵션
          </button>
          <button
            type="submit"
            className="flex items-center justify-center rounded-xl px-3 py-2 text-xs font-medium transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            aria-label="할 일 추가"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showOptions && (
          <div
            className="grid grid-cols-3 gap-1.5 rounded-xl border p-2 text-[11px]"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          >
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-lg border px-1.5 py-1 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            />
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="rounded-lg border px-1.5 py-1 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TodoPriority)}
              className="rounded-lg border px-1.5 py-1 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            >
              <option value="high">높음</option>
              <option value="medium">보통</option>
              <option value="low">낮음</option>
            </select>
          </div>
        )}
      </form>

      <div className="desk-scrollbar flex max-h-56 flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5">
        {todos.length === 0 ? (
          <p className="py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            등록된 할 일이 없습니다. 가볍게 하나 적어볼까요?
          </p>
        ) : (
          <>
            {activeTodos.map(renderTodoRow)}
            {doneTodos.length > 0 && (
              <div className="pt-1.5">
                <div
                  className="mb-1 text-[10px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  완료됨 ({doneTodos.length})
                </div>
                <div className="space-y-1">{doneTodos.map(renderTodoRow)}</div>
              </div>
            )}
          </>
        )}
      </div>

      {todos.length > 0 && (
        <div
          className="flex items-center justify-between pt-1 text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            완료 {doneTodos.length} / {todos.length}
          </span>
          {doneTodos.length > 0 && (
            <button
              type="button"
              onClick={onClearDone}
              className="underline-offset-2 hover:underline cursor-pointer"
            >
              완료된 항목 정리
            </button>
          )}
        </div>
      )}
    </div>
  )
}
