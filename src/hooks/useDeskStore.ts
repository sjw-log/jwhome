import { useEffect, useState } from 'react'
import { DEFAULT_DESK_DATA, LAYOUT_PRESETS } from '../data/defaultDesk'
import { localDeskStorage } from '../storage/deskStorage'
import { sanitizeHexColor } from '../utils/security'
import {
  deleteBackgroundImage,
  loadBackgroundImageUrl,
  saveBackgroundImage,
} from '../storage/imageDb'
import type {
  AppearanceSettings,
  BookmarkItem,
  DDayItem,
  DeskData,
  DeskProfile,
  DeskSettings,
  ExportScope,
  HabitItem,
  ImportMode,
  NoteItem,
  ProjectItem,
  QuoteItem,
  SearchEngineId,
  StickyColorId,
  StickyNoteItem,
  TodoItem,
  WidgetInstance,
  WidgetSettings,
  WidgetSize,
  WidgetType,
  WorkspaceProfile,
} from '../types/desk'
import { WIDGET_REGISTRY } from '../widgets/registry'

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function useDeskStore() {
  const [desk, setDesk] = useState<DeskData>(() => localDeskStorage.load())
  const [storageWarning, setStorageWarning] = useState<string | null>(null)
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null)

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-mode', desk.appearance.mode)
    root.setAttribute('data-palette', desk.appearance.palette)
    root.setAttribute('data-font', desk.appearance.font)
    const safeAccent = sanitizeHexColor(desk.appearance.customAccent)
    if (safeAccent) {
      root.style.setProperty('--accent', safeAccent)
      root.style.setProperty('--accent-hover', safeAccent)
    } else {
      root.style.removeProperty('--accent')
      root.style.removeProperty('--accent-hover')
    }
  }, [desk.appearance])

  useEffect(() => {
    const res = localDeskStorage.save(desk)
    queueMicrotask(() => {
      setStorageWarning(res.ok ? null : (res.error ?? '저장 중 오류가 발생했습니다.'))
    })
  }, [desk])

  useEffect(() => {
    let active = true
    let createdUrl: string | null = null
    const id = desk.appearance.backgroundImageId
    if (!id) {
      return
    }
    loadBackgroundImageUrl(id).then((url) => {
      if (!active) {
        if (url) URL.revokeObjectURL(url)
        return
      }
      createdUrl = url
      setBackgroundImageUrl(url)
    })
    return () => {
      active = false
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [desk.appearance.backgroundImageId])

  const effectiveBackgroundUrl = desk.appearance.backgroundImageId ? backgroundImageUrl : null

  const setSearchEngine = (searchEngine: SearchEngineId) =>
    setDesk((prev) => ({ ...prev, searchEngine }))

  const updateProfile = (patch: Partial<DeskProfile>) =>
    setDesk((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }))

  const updateSettings = (patch: Partial<DeskSettings>) =>
    setDesk((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))

  const updateAppearance = (patch: Partial<AppearanceSettings>) =>
    setDesk((prev) => ({ ...prev, appearance: { ...prev.appearance, ...patch } }))

  const uploadBackground = async (file: File) => {
    const prevId = desk.appearance.backgroundImageId
    const nextId = createId('bg')
    await saveBackgroundImage(nextId, file)
    if (prevId) {
      await deleteBackgroundImage(prevId)
    }
    updateAppearance({ backgroundImageId: nextId })
  }

  const clearBackgroundImage = async () => {
    const prevId = desk.appearance.backgroundImageId
    updateAppearance({ backgroundImageId: null })
    if (prevId) {
      await deleteBackgroundImage(prevId)
    }
  }

  // Widget management
  const addWidget = (type: WidgetType) => {
    const meta = WIDGET_REGISTRY[type]
    const newId = createId(`w-${type}`)
    setDesk((prev) => {
      const nextOrder = prev.widgets.length
      const nextWidget: WidgetInstance = {
        id: newId,
        type,
        title: meta.name,
        visible: true,
        size: meta.defaultSize,
        order: nextOrder,
        settings: { ...meta.defaultSettings },
      }
      const nextStickies =
        type === 'sticky'
          ? [
              ...prev.content.stickies,
              {
                id: createId('st'),
                widgetId: newId,
                content: '',
                color: (meta.defaultSettings.stickyColor as StickyColorId) ?? 'butter',
                updatedAt: Date.now(),
              },
            ]
          : prev.content.stickies
      return {
        ...prev,
        widgets: [...prev.widgets, nextWidget],
        content: { ...prev.content, stickies: nextStickies },
      }
    })
  }

  const removeWidget = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      widgets: prev.widgets
        .filter((w) => w.id !== id)
        .map((w, idx) => ({ ...w, order: idx })),
      content: {
        ...prev.content,
        stickies: prev.content.stickies.filter((s) => s.widgetId !== id),
      },
    }))

  const toggleWidgetVisible = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)),
    }))

  const setWidgetSize = (id: string, size: WidgetSize) =>
    setDesk((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, size } : w)),
    }))

  const updateWidget = (id: string, patch: Partial<Pick<WidgetInstance, 'title' | 'visible' | 'size'>>) =>
    setDesk((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }))

  const updateWidgetSettings = (id: string, patch: Partial<WidgetSettings>) =>
    setDesk((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === id ? { ...w, settings: { ...w.settings, ...patch } } : w,
      ),
    }))

  const moveWidget = (id: string, direction: -1 | 1) =>
    setDesk((prev) => {
      const sorted = [...prev.widgets].sort((a, b) => a.order - b.order)
      const idx = sorted.findIndex((w) => w.id === id)
      const target = idx + direction
      if (idx < 0 || target < 0 || target >= sorted.length) return prev
      const [item] = sorted.splice(idx, 1)
      sorted.splice(target, 0, item)
      return { ...prev, widgets: sorted.map((w, i) => ({ ...w, order: i })) }
    })

  const reorderWidgets = (dragId: string, targetId: string) => {
    if (dragId === targetId) return
    setDesk((prev) => {
      const sorted = [...prev.widgets].sort((a, b) => a.order - b.order)
      const fromIdx = sorted.findIndex((w) => w.id === dragId)
      const toIdx = sorted.findIndex((w) => w.id === targetId)
      if (fromIdx < 0 || toIdx < 0) return prev
      const [moved] = sorted.splice(fromIdx, 1)
      sorted.splice(toIdx, 0, moved)
      return { ...prev, widgets: sorted.map((w, i) => ({ ...w, order: i })) }
    })
  }

  const applyLayoutPreset = (presetId: 'default' | 'minimal' | 'memo') => {
    const preset = LAYOUT_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setDesk((prev) => ({
      ...prev,
      widgets: preset.widgets.map((w, idx) => ({ ...w, order: idx })),
    }))
  }

  // Workspace profiles
  const saveWorkspaceProfile = (name: string, description = '') => {
    const trimmed = name.trim()
    if (!trimmed) return
    setDesk((prev) => {
      const newProfile: WorkspaceProfile = {
        id: createId('prof'),
        name: trimmed,
        description: description.trim() || '사용자 저장 작업실',
        appearance: { ...prev.appearance },
        widgets: prev.widgets.map((w) => ({ ...w, settings: { ...w.settings } })),
      }
      return {
        ...prev,
        workspaceProfiles: [...prev.workspaceProfiles, newProfile],
      }
    })
  }

  const loadWorkspaceProfile = (profileId: string) => {
    setDesk((prev) => {
      const found = prev.workspaceProfiles.find((p) => p.id === profileId)
      if (!found) return prev
      return {
        ...prev,
        appearance: {
          ...found.appearance,
          backgroundImageId: prev.appearance.backgroundImageId,
        },
        widgets: found.widgets.map((w, idx) => ({
          ...w,
          order: idx,
          settings: { ...w.settings },
        })),
      }
    })
  }

  const deleteWorkspaceProfile = (profileId: string) =>
    setDesk((prev) => ({
      ...prev,
      workspaceProfiles: prev.workspaceProfiles.filter((p) => p.id !== profileId || p.builtIn),
    }))

  // Bookmarks & Folders
  const addBookmarkFolder = (folderName: string) => {
    const trimmed = folderName.trim()
    if (!trimmed) return
    setDesk((prev) => {
      if (prev.content.bookmarkFolders.includes(trimmed)) return prev
      return {
        ...prev,
        content: {
          ...prev.content,
          bookmarkFolders: [...prev.content.bookmarkFolders, trimmed],
        },
      }
    })
  }

  const upsertBookmark = (bookmark: Omit<BookmarkItem, 'id' | 'order'> & { id?: string }) =>
    setDesk((prev) => {
      const nextFolders = prev.content.bookmarkFolders.includes(bookmark.folder)
        ? prev.content.bookmarkFolders
        : [...prev.content.bookmarkFolders, bookmark.folder]

      if (bookmark.id) {
        return {
          ...prev,
          content: {
            ...prev.content,
            bookmarkFolders: nextFolders,
            bookmarks: prev.content.bookmarks.map((b) =>
              b.id === bookmark.id ? { ...b, ...bookmark, id: b.id } : b,
            ),
          },
        }
      }
      const nextItem: BookmarkItem = {
        ...bookmark,
        id: createId('bm'),
        order: prev.content.bookmarks.length,
      }
      return {
        ...prev,
        content: {
          ...prev.content,
          bookmarkFolders: nextFolders,
          bookmarks: [...prev.content.bookmarks, nextItem],
        },
      }
    })

  const removeBookmark = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        bookmarks: prev.content.bookmarks.filter((b) => b.id !== id),
      },
    }))

  const reorderBookmarks = (dragId: string, targetId: string) => {
    if (dragId === targetId) return
    setDesk((prev) => {
      const sorted = [...prev.content.bookmarks].sort((a, b) => a.order - b.order)
      const from = sorted.findIndex((b) => b.id === dragId)
      const to = sorted.findIndex((b) => b.id === targetId)
      if (from < 0 || to < 0) return prev
      const [moved] = sorted.splice(from, 1)
      sorted.splice(to, 0, moved)
      return {
        ...prev,
        content: {
          ...prev.content,
          bookmarks: sorted.map((b, idx) => ({ ...b, order: idx })),
        },
      }
    })
  }

  // Todos
  const addTodo = (item: Omit<TodoItem, 'id' | 'done' | 'createdAt'>) => {
    const trimmed = item.text.trim()
    if (!trimmed) return
    const nextItem: TodoItem = {
      id: createId('td'),
      text: trimmed,
      done: false,
      dueDate: item.dueDate || undefined,
      dueTime: item.dueTime || undefined,
      priority: item.priority || 'medium',
      createdAt: Date.now(),
    }
    setDesk((prev) => ({
      ...prev,
      content: { ...prev.content, todos: [nextItem, ...prev.content.todos] },
    }))
  }

  const updateTodo = (id: string, patch: Partial<Omit<TodoItem, 'id' | 'createdAt'>>) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        todos: prev.content.todos.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      },
    }))

  const toggleTodo = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        todos: prev.content.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      },
    }))

  const removeTodo = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        todos: prev.content.todos.filter((t) => t.id !== id),
      },
    }))

  const clearDoneTodos = () =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        todos: prev.content.todos.filter((t) => !t.done),
      },
    }))

  // D-Days
  const upsertDDay = (item: Omit<DDayItem, 'id'> & { id?: string }) =>
    setDesk((prev) => {
      if (item.id) {
        return {
          ...prev,
          content: {
            ...prev.content,
            ddays: prev.content.ddays.map((d) =>
              d.id === item.id ? { ...d, ...item, id: d.id } : d,
            ),
          },
        }
      }
      return {
        ...prev,
        content: {
          ...prev.content,
          ddays: [...prev.content.ddays, { ...item, id: createId('dd') }],
        },
      }
    })

  const removeDDay = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        ddays: prev.content.ddays.filter((d) => d.id !== id),
      },
    }))

  // Notes
  const addNote = (title = '새 메모') => {
    const nextNote: NoteItem = {
      id: createId('nt'),
      title,
      content: '',
      tags: [],
      pinned: false,
      updatedAt: Date.now(),
    }
    setDesk((prev) => ({
      ...prev,
      content: { ...prev.content, notes: [nextNote, ...prev.content.notes] },
    }))
    return nextNote.id
  }

  const updateNote = (
    id: string,
    patch: Partial<Pick<NoteItem, 'title' | 'content' | 'tags' | 'pinned'>>,
  ) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        notes: prev.content.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n,
        ),
      },
    }))

  const removeNote = (id: string) =>
    setDesk((prev) => {
      if (prev.content.notes.length <= 1) return prev
      return {
        ...prev,
        content: {
          ...prev.content,
          notes: prev.content.notes.filter((n) => n.id !== id),
        },
      }
    })

  // Sticky Notes (instance-scoped)
  const addSticky = (widgetId: string, color: StickyColorId = 'butter') => {
    const next: StickyNoteItem = {
      id: createId('st'),
      widgetId,
      content: '',
      color,
      updatedAt: Date.now(),
    }
    setDesk((prev) => ({
      ...prev,
      content: { ...prev.content, stickies: [...prev.content.stickies, next] },
    }))
  }

  const updateSticky = (
    id: string,
    patch: Partial<Pick<StickyNoteItem, 'content' | 'color'>>,
  ) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        stickies: prev.content.stickies.map((s) =>
          s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s,
        ),
      },
    }))

  const removeSticky = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        stickies: prev.content.stickies.filter((s) => s.id !== id),
      },
    }))

  // Habits
  const addHabit = (title: string, emoji = '🌿') => {
    const trimmed = title.trim()
    if (!trimmed) return
    const next: HabitItem = {
      id: createId('hb'),
      title: trimmed,
      emoji,
      completedDates: [],
      createdAt: Date.now(),
    }
    setDesk((prev) => ({
      ...prev,
      content: { ...prev.content, habits: [...prev.content.habits, next] },
    }))
  }

  const toggleHabitDate = (habitId: string, dateStr: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        habits: prev.content.habits.map((h) => {
          if (h.id !== habitId) return h
          const exists = h.completedDates.includes(dateStr)
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== dateStr)
              : [...h.completedDates, dateStr],
          }
        }),
      },
    }))

  const removeHabit = (habitId: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        habits: prev.content.habits.filter((h) => h.id !== habitId),
      },
    }))

  // Quotes
  const addQuote = (text: string, author = '나의 메모') => {
    const trimmed = text.trim()
    if (!trimmed) return
    const next: QuoteItem = {
      id: createId('qt'),
      text: trimmed,
      author: author.trim() || '작자 미상',
      favorite: true,
      custom: true,
    }
    setDesk((prev) => ({
      ...prev,
      content: { ...prev.content, quotes: [next, ...prev.content.quotes] },
    }))
  }

  const toggleQuoteFavorite = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        quotes: prev.content.quotes.map((q) =>
          q.id === id ? { ...q, favorite: !q.favorite } : q,
        ),
      },
    }))

  const removeQuote = (id: string) =>
    setDesk((prev) => {
      if (prev.content.quotes.length <= 1) return prev
      return {
        ...prev,
        content: {
          ...prev.content,
          quotes: prev.content.quotes.filter((q) => q.id !== id),
        },
      }
    })

  // Projects / Archive
  const upsertProject = (project: Omit<ProjectItem, 'id'> & { id?: string }) =>
    setDesk((prev) => {
      if (project.id) {
        return {
          ...prev,
          content: {
            ...prev.content,
            projects: prev.content.projects.map((p) =>
              p.id === project.id ? { ...p, ...project, id: p.id } : p,
            ),
          },
        }
      }
      return {
        ...prev,
        content: {
          ...prev.content,
          projects: [{ ...project, id: createId('pj') }, ...prev.content.projects],
        },
      }
    })

  const removeProject = (id: string) =>
    setDesk((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        projects: prev.content.projects.filter((p) => p.id !== id),
      },
    }))

  // Backup / Restore
  const exportJson = (scope: ExportScope = 'all') => localDeskStorage.exportScoped(desk, scope)
  const inspectImportJson = (jsonString: string) => localDeskStorage.inspectImport(jsonString)
  const applyImportJson = (jsonString: string, mode: ImportMode) => {
    const next = localDeskStorage.applyImport(desk, jsonString, mode)
    if (!next) return false
    setDesk(next)
    return true
  }

  const resetToDefault = async () => {
    if (desk.appearance.backgroundImageId) {
      await deleteBackgroundImage(desk.appearance.backgroundImageId)
    }
    setDesk(DEFAULT_DESK_DATA)
  }

  return {
    desk,
    storageWarning,
    backgroundImageUrl: effectiveBackgroundUrl,
    setSearchEngine,
    updateProfile,
    updateSettings,
    updateAppearance,
    uploadBackground,
    clearBackgroundImage,
    addWidget,
    removeWidget,
    toggleWidgetVisible,
    setWidgetSize,
    updateWidget,
    updateWidgetSettings,
    moveWidget,
    reorderWidgets,
    applyLayoutPreset,
    saveWorkspaceProfile,
    loadWorkspaceProfile,
    deleteWorkspaceProfile,
    addBookmarkFolder,
    upsertBookmark,
    removeBookmark,
    reorderBookmarks,
    addTodo,
    updateTodo,
    toggleTodo,
    removeTodo,
    clearDoneTodos,
    upsertDDay,
    removeDDay,
    addNote,
    updateNote,
    removeNote,
    addSticky,
    updateSticky,
    removeSticky,
    addHabit,
    toggleHabitDate,
    removeHabit,
    addQuote,
    toggleQuoteFavorite,
    removeQuote,
    upsertProject,
    removeProject,
    exportJson,
    inspectImportJson,
    applyImportJson,
    resetToDefault,
  }
}
