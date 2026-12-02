import { useMemo, useState } from 'react'
import { Pin, Plus, Search, Tag, Trash2 } from 'lucide-react'
import type { NoteItem } from '../../types/desk'

interface NotesWidgetProps {
  notes: NoteItem[]
  onAddNote: (title?: string) => string
  onUpdateNote: (
    id: string,
    patch: Partial<Pick<NoteItem, 'title' | 'content' | 'tags' | 'pinned'>>,
  ) => void
  onRemoveNote: (id: string) => void
}

export function NotesWidget({ notes, onAddNote, onUpdateNote, onRemoveNote }: NotesWidgetProps) {
  const [activeId, setActiveId] = useState(notes[0]?.id ?? '')
  const [search, setSearch] = useState('')
  const [tagInput, setTagInput] = useState('')

  const sortedNotes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...notes]
      .filter((n) => {
        if (!q) return true
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        )
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        return b.updatedAt - a.updatedAt
      })
  }, [notes, search])

  const activeNote =
    sortedNotes.find((n) => n.id === activeId) ?? sortedNotes[0] ?? notes[0]

  const handleAdd = () => {
    setSearch('')
    const nextId = onAddNote(`메모 ${notes.length + 1}`)
    setActiveId(nextId)
  }

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeNote) return
    const trimmed = tagInput.trim()
    if (!trimmed || activeNote.tags.includes(trimmed)) {
      setTagInput('')
      return
    }
    onUpdateNote(activeNote.id, { tags: [...activeNote.tags, trimmed] })
    setTagInput('')
  }

  if (!activeNote) return null

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-1 items-center gap-1.5 rounded-lg border px-2.5 py-1"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        >
          <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="메모 제목 · 내용 · 태그 검색"
            className="w-full bg-transparent text-[11px] outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{ borderColor: 'var(--border-soft)', color: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>새 메모</span>
        </button>
      </div>

      <div className="desk-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {sortedNotes.map((note) => {
          const active = note.id === activeNote.id
          return (
            <button
              key={note.id}
              type="button"
              onClick={() => setActiveId(note.id)}
              className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              {note.pinned && <Pin className="h-2.5 w-2.5" />}
              <span>{note.title || '제목 없음'}</span>
            </button>
          )
        })}
      </div>

      <div
        className="flex flex-1 flex-col gap-2 rounded-xl border p-3"
        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b pb-2"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <input
            type="text"
            value={activeNote.title}
            onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
            placeholder="메모 제목"
            className="w-full bg-transparent text-xs font-semibold outline-none"
          />
          <button
            type="button"
            onClick={() => onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })}
            title={activeNote.pinned ? '고정 해제' : '중요 메모 고정'}
            className="rounded p-1 transition hover:opacity-80 cursor-pointer"
            style={{ color: activeNote.pinned ? 'var(--warm)' : 'var(--text-muted)' }}
          >
            <Pin className="h-3.5 w-3.5" />
          </button>
          {notes.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const nextFallback = notes.find((n) => n.id !== activeNote.id)
                onRemoveNote(activeNote.id)
                if (nextFallback) setActiveId(nextFallback.id)
              }}
              title="현재 메모 삭제"
              className="rounded p-1 transition hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <textarea
          value={activeNote.content}
          onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
          placeholder="여기에 자유롭게 적어두세요. 입력하는 즉시 자동 저장됩니다."
          rows={5}
          className="desk-scrollbar w-full flex-1 resize-none bg-transparent text-xs leading-relaxed outline-none"
        />

        <div className="flex flex-wrap items-center gap-1.5 border-t pt-2" style={{ borderColor: 'var(--border-soft)' }}>
          <Tag className="h-3 w-3" style={{ color: 'var(--text-muted)' }} />
          {activeNote.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                onUpdateNote(activeNote.id, {
                  tags: activeNote.tags.filter((t) => t !== tag),
                })
              }
              title="클릭하여 태그 삭제"
              className="rounded-md px-1.5 py-0.5 text-[10px] font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
            >
              #{tag} ×
            </button>
          ))}
          <form onSubmit={handleAddTag} className="inline-flex">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="+ 태그 입력 후 Enter"
              className="w-28 bg-transparent text-[10px] outline-none"
            />
          </form>
        </div>
      </div>
    </div>
  )
}
