import { useLayoutEffect, useRef, useState } from 'react'
import { GripVertical, Plus, Star, X } from 'lucide-react'
import { moveTask, newTaskId, splitTask } from '../../planner/model'
import type { PlannerTask } from '../../planner/model'
import { GrowingTextarea } from './GrowingTextarea'

interface TaskListProps {
  tasks: PlannerTask[]
  onChange: (tasks: PlannerTask[]) => void
}

export function TaskList({ tasks, onChange }: TaskListProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const pendingFocus = useRef<{ id: string; caret: number } | null>(null)
  // 빈 날에도 바로 쓸 수 있도록 보여주는 줄. 글자를 적기 전에는 저장하지 않는다.
  const [draft] = useState<PlannerTask>(() => ({ id: newTaskId(), text: '', done: false, star: false }))
  const [drag, setDrag] = useState<{ id: string; gap: number } | null>(null)
  const rows = tasks.length > 0 ? tasks : [draft]

  const fieldOf = (id: string) =>
    listRef.current?.querySelector<HTMLTextAreaElement>(`[data-task="${id}"] textarea`)

  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    const field = fieldOf(target.id)
    field?.focus()
    field?.setSelectionRange(target.caret, target.caret)
  })

  const patch = (id: string, change: Partial<PlannerTask>) =>
    onChange(rows.map((task) => (task.id === id ? { ...task, ...change } : task)))

  const remove = (id: string) => onChange(rows.filter((task) => task.id !== id))

  const handleText = (id: string, field: HTMLTextAreaElement) => {
    if (!field.value.includes('\n')) {
      patch(id, { text: field.value })
      return
    }
    const result = splitTask(rows, id, field.value, field.selectionStart)
    pendingFocus.current = result.focus
    onChange(result.tasks)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>, index: number) => {
    if (event.nativeEvent.isComposing) return
    const field = event.currentTarget
    const task = rows[index]
    const atStart = field.selectionStart === 0 && field.selectionEnd === 0
    const atEnd = field.selectionStart === field.value.length

    if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      pendingFocus.current = { id: task.id, caret: field.selectionStart }
      onChange(moveTask(rows, task.id, event.key === 'ArrowUp' ? Math.max(0, index - 1) : index + 2))
    } else if (event.key === 'Backspace' && atStart && index > 0) {
      event.preventDefault()
      const previous = rows[index - 1]
      pendingFocus.current = { id: previous.id, caret: previous.text.length }
      onChange(
        rows
          .filter((row) => row.id !== task.id)
          .map((row) => (row.id === previous.id ? { ...row, text: previous.text + task.text } : row)),
      )
    } else if (event.shiftKey) {
      return
    } else if (event.key === 'ArrowUp' && index > 0 && (atStart || field.clientHeight < 40)) {
      event.preventDefault()
      fieldOf(rows[index - 1].id)?.focus()
    } else if (event.key === 'ArrowDown' && index < rows.length - 1 && (atEnd || field.clientHeight < 40)) {
      event.preventDefault()
      fieldOf(rows[index + 1].id)?.focus()
    }
  }

  const startDrag = (event: React.PointerEvent, id: string) => {
    if (event.button !== 0) return
    event.preventDefault()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    let gap = rows.findIndex((task) => task.id === id)
    setDrag({ id, gap })

    const onMove = (e: Event) => {
      const { clientY } = e as PointerEvent
      const items = [...(listRef.current?.children ?? [])]
      const below = items.findIndex((item) => {
        const box = item.getBoundingClientRect()
        return clientY < box.top + box.height / 2
      })
      gap = below === -1 ? items.length : below
      setDrag({ id, gap })
    }
    const finish = (e: Event) => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', finish)
      handle.removeEventListener('pointercancel', finish)
      setDrag(null)
      if (e.type === 'pointerup') onChange(moveTask(rows, id, gap))
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', finish)
    handle.addEventListener('pointercancel', finish)
  }

  const addRow = () => {
    const last = rows[rows.length - 1]
    if (!last.text) {
      fieldOf(last.id)?.focus()
      return
    }
    const next = { id: newTaskId(), text: '', done: false, star: false }
    pendingFocus.current = { id: next.id, caret: 0 }
    onChange([...rows, next])
  }

  return (
    <div>
      <ul ref={listRef}>
        {rows.map((task, index) => (
          <li
            key={task.id}
            data-task={task.id}
            className="group relative flex items-start gap-1 border-b py-1.5"
            style={{ borderColor: 'var(--border-soft)', opacity: drag?.id === task.id ? 0.45 : 1 }}
          >
            {drag && (drag.gap === index || (drag.gap === rows.length && index === rows.length - 1)) && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 h-0.5 rounded-full"
                style={{
                  backgroundColor: 'var(--accent)',
                  [drag.gap === index ? 'top' : 'bottom']: -1,
                }}
              />
            )}
            <button
              type="button"
              aria-label="끌어서 순서 변경 (키보드: Alt+위/아래)"
              title="끌어서 순서 변경 (Alt+↑↓)"
              onPointerDown={(e) => startDrag(e, task.id)}
              className="planner-focus flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md"
              style={{ color: 'var(--text-muted)' }}
            >
              <GripVertical className="h-4 w-4 opacity-60" />
            </button>
            <label className="flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center">
              <input
                type="checkbox"
                aria-label={`완료: ${task.text || '빈 업무'}`}
                checked={task.done}
                onChange={(e) => patch(task.id, { done: e.target.checked })}
                className="h-4.5 w-4.5 cursor-pointer accent-[var(--accent)]"
              />
            </label>
            <GrowingTextarea
              aria-label="업무"
              value={task.text}
              placeholder={index === 0 && rows.length === 1 ? '할 일을 적고 엔터를 눌러보세요' : ''}
              enterKeyHint="enter"
              onChange={(e) => handleText(task.id, e.currentTarget)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="min-w-0 flex-1 py-1"
              style={{
                textDecoration: task.done ? 'line-through' : undefined,
                color: task.done ? 'var(--text-muted)' : undefined,
                fontWeight: task.star && !task.done ? 600 : undefined,
              }}
            />
            <button
              type="button"
              aria-label="중요 업무"
              aria-pressed={task.star}
              onClick={() => patch(task.id, { star: !task.star })}
              className="planner-focus flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md"
              style={{ color: task.star ? 'var(--warm)' : 'var(--text-muted)' }}
            >
              <Star className="h-4 w-4" fill={task.star ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              aria-label="업무 삭제"
              onClick={() => remove(task.id)}
              className="planner-focus flex h-8 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-50 hover:opacity-100"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={addRow}
        className="planner-focus mt-1 flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-xs"
        style={{ color: 'var(--text-muted)' }}
      >
        <Plus className="h-4 w-4" /> 할 일 추가
      </button>
    </div>
  )
}
