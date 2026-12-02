import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookMarked,
  CheckSquare,
  ExternalLink,
  Layers,
  LayoutGrid,
  NotebookPen,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import type {
  BookmarkItem,
  NoteItem,
  ProjectItem,
  TodoItem,
  WorkspaceProfile,
} from '../types/desk'
import { sanitizeHttpUrl } from '../utils/security'

interface CommandPaletteProps {
  open: boolean
  bookmarks: BookmarkItem[]
  notes: NoteItem[]
  todos: TodoItem[]
  projects: ProjectItem[]
  profiles: WorkspaceProfile[]
  openLinksInNewTab: boolean
  onClose: () => void
  onLoadProfile: (profileId: string) => void
  onToggleCustomizing: () => void
  onOpenCustomizeDrawer: () => void
  onOpenWidgetLibrary: () => void
  onOpenArchive: () => void
  onOpenSettings: () => void
  onAddTodo: (text: string) => void
  onToggleTodo: (id: string) => void
}

interface PaletteAction {
  id: string
  group: string
  label: string
  sublabel?: string
  keywords: string
  kind: 'bookmark' | 'note' | 'todo' | 'project' | 'profile' | 'action'
  run: () => void
}

export function CommandPalette({
  open,
  bookmarks,
  notes,
  todos,
  projects,
  profiles,
  openLinksInNewTab,
  onClose,
  onLoadProfile,
  onToggleCustomizing,
  onOpenCustomizeDrawer,
  onOpenWidgetLibrary,
  onOpenArchive,
  onOpenSettings,
  onAddTodo,
  onToggleTodo,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(timer)
  }, [open])

  const actions = useMemo<PaletteAction[]>(() => {
    const bookmarkActions: PaletteAction[] = bookmarks.map((bm) => ({
      id: `bm-${bm.id}`,
      group: '북마크',
      label: `${bm.icon || '🔖'} ${bm.label}`,
      sublabel: bm.folder,
      keywords: `${bm.label} ${bm.folder} ${bm.url}`,
      kind: 'bookmark',
      run: () => {
        const safeUrl = sanitizeHttpUrl(bm.url)
        if (safeUrl) {
          window.open(safeUrl, openLinksInNewTab ? '_blank' : '_self', 'noopener,noreferrer')
        }
        onClose()
      },
    }))

    const noteActions: PaletteAction[] = notes.map((n) => ({
      id: `nt-${n.id}`,
      group: '메모장',
      label: n.title || '제목 없는 메모',
      sublabel: n.content.slice(0, 42).replace(/\n/g, ' '),
      keywords: `${n.title} ${n.content} ${n.tags.join(' ')}`,
      kind: 'note',
      run: () => {
        onClose()
      },
    }))

    const todoActions: PaletteAction[] = todos.map((t) => ({
      id: `td-${t.id}`,
      group: '오늘의 할 일',
      label: t.text,
      sublabel: t.done ? '완료됨 · 클릭하여 되돌리기' : '미완료 · 클릭하여 완료 체크',
      keywords: `${t.text} ${t.dueDate ?? ''}`,
      kind: 'todo',
      run: () => {
        onToggleTodo(t.id)
        onClose()
      },
    }))

    const projectActions: PaletteAction[] = projects.map((p) => ({
      id: `pj-${p.id}`,
      group: '작은 기록함',
      label: p.title,
      sublabel: p.summary.slice(0, 40),
      keywords: `${p.title} ${p.summary} ${p.tags.join(' ')}`,
      kind: 'project',
      run: () => {
        onClose()
        onOpenArchive()
      },
    }))

    const profileActions: PaletteAction[] = profiles.map((prof) => ({
      id: `pr-${prof.id}`,
      group: '작업실 프로필',
      label: `프로필 전환: ${prof.name}`,
      sublabel: prof.description,
      keywords: `프로필 테마 profile ${prof.name} ${prof.description}`,
      kind: 'profile',
      run: () => {
        onLoadProfile(prof.id)
        onClose()
      },
    }))

    const systemActions: PaletteAction[] = [
      {
        id: 'act-library',
        group: '대시보드 기능',
        label: '위젯 라이브러리 열기 (위젯 추가/복원)',
        keywords: '위젯 추가 라이브러리 clock weather sticky calendar habits quote',
        kind: 'action',
        run: () => {
          onClose()
          onOpenWidgetLibrary()
        },
      },
      {
        id: 'act-customize-drawer',
        group: '대시보드 기능',
        label: '테마 · 배경 · 글꼴 꾸미기 열기',
        keywords: '꾸미기 테마 배경 글꼴 다크 라이트',
        kind: 'action',
        run: () => {
          onClose()
          onOpenCustomizeDrawer()
        },
      },
      {
        id: 'act-customize-layout',
        group: '대시보드 기능',
        label: '위젯 배치 편집 모드 전환',
        keywords: '배치 드래그 순서 크기',
        kind: 'action',
        run: () => {
          onToggleCustomizing()
          onClose()
        },
      },
      {
        id: 'act-archive',
        group: '대시보드 기능',
        label: '작은 기록함(Archive) 열기',
        keywords: '기록함 아카이브 프로젝트',
        kind: 'action',
        run: () => {
          onClose()
          onOpenArchive()
        },
      },
      {
        id: 'act-settings',
        group: '대시보드 기능',
        label: '설정 및 JSON 백업/복원 열기',
        keywords: '설정 백업 복원 json 초기화',
        kind: 'action',
        run: () => {
          onClose()
          onOpenSettings()
        },
      },
    ]

    return [
      ...bookmarkActions,
      ...systemActions,
      ...profileActions,
      ...todoActions,
      ...noteActions,
      ...projectActions,
    ]
  }, [
    bookmarks,
    notes,
    todos,
    projects,
    profiles,
    openLinksInNewTab,
    onClose,
    onLoadProfile,
    onToggleCustomizing,
    onOpenCustomizeDrawer,
    onOpenWidgetLibrary,
    onOpenArchive,
    onOpenSettings,
    onToggleTodo,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions.slice(0, 14)
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.sublabel && a.sublabel.toLowerCase().includes(q)) ||
        a.keywords.toLowerCase().includes(q),
    )
  }, [actions, query])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].run()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, filtered, selectedIndex, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-20 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: 'rgba(var(--bg-card-rgb), 0.98)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-float)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="북마크, 메모, 할 일, 위젯, 프로필 통합 검색... (↑↓ 이동 · Enter 실행)"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="desk-scrollbar max-h-96 overflow-y-auto p-2">
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                onAddTodo(query.trim())
                onClose()
              }}
              className="mb-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition hover:opacity-85 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>&ldquo;{query.trim()}&rdquo; 오늘의 할 일에 바로 추가하기</span>
            </button>
          )}

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              일치하는 항목이 없습니다.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === selectedIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--bg-subtle)' : 'transparent',
                    color: 'var(--text-main)',
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.kind === 'bookmark' && (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    )}
                    {item.kind === 'note' && (
                      <NotebookPen className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    )}
                    {item.kind === 'todo' && (
                      <CheckSquare className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--warm)' }} />
                    )}
                    {item.kind === 'project' && (
                      <BookMarked className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--warm)' }} />
                    )}
                    {item.kind === 'profile' && (
                      <Layers className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    )}
                    {item.kind === 'action' &&
                      (item.id === 'act-library' ? (
                        <LayoutGrid className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                      ) : item.id === 'act-settings' ? (
                        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                      ))}

                    <div className="min-w-0">
                      <div className="truncate font-medium">{item.label}</div>
                      {item.sublabel && (
                        <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          {item.sublabel}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {item.group}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
