import { BUILT_IN_PROFILES, DEFAULT_APPEARANCE, DEFAULT_DESK_DATA } from '../data/defaultDesk'
import {
  clampNumber,
  safeJsonParse,
  sanitizeHexColor,
  sanitizeHttpUrl,
} from '../utils/security'
import type {
  BookmarkItem,
  DDayItem,
  DeskContent,
  DeskData,
  ExportScope,
  HabitItem,
  ImportMode,
  NoteItem,
  ProjectItem,
  QuoteItem,
  StickyNoteItem,
  TodoItem,
  WidgetInstance,
  WorkspaceProfile,
} from '../types/desk'

const STORAGE_KEY_V2 = 'jws-desk-v2'
const STORAGE_KEY_V1 = 'jws-desk-v1'

export interface DeskStorageProvider {
  load(): DeskData
  save(data: DeskData): { ok: boolean; error?: string }
  exportScoped(data: DeskData, scope: ExportScope): string
  inspectImport(jsonString: string): ImportPreviewResult
  applyImport(current: DeskData, jsonString: string, mode: ImportMode): DeskData | null
}

export interface ImportPreviewResult {
  valid: boolean
  error?: string
  scopeDetected?: ExportScope
  summary?: {
    widgets: number
    bookmarks: number
    todos: number
    ddays: number
    notes: number
    projects: number
    profiles: number
  }
}

interface LegacyV1Shape {
  version?: number
  theme?: string
  searchEngine?: string
  profile?: { deskTitle?: string; greeting?: string; bio?: string }
  settings?: { openLinksInNewTab?: boolean }
  widgets?: { id: string; title?: string; visible?: boolean; span?: number }[]
  bookmarks?: { id: string; label: string; url: string; category?: string }[]
  todos?: { id: string; text: string; done: boolean; createdAt?: number }[]
  ddays?: { id: string; title: string; date: string; emoji?: string }[]
  notes?: { id: string; title: string; content: string; updatedAt?: number }[]
  projects?: {
    id: string
    title: string
    year: string
    summary: string
    tags?: string[]
    highlights?: string[]
    link?: string
  }[]
}

const VALID_WIDGET_TYPES = new Set([
  'search',
  'dday',
  'notes',
  'todo',
  'projects',
  'clock',
  'weather',
  'sticky',
  'calendar',
  'habits',
  'quote',
])

function migrateV1ToV2(v1: LegacyV1Shape): DeskData {
  const mode = v1.theme === 'espresso' ? 'dark' : 'light'
  const palette =
    v1.theme === 'sage' ? 'sage' : v1.theme === 'espresso' ? 'brown' : 'beige'

  const migratedWidgets: WidgetInstance[] = (v1.widgets ?? [])
    .filter((w) => w.id !== 'timer' && VALID_WIDGET_TYPES.has(w.id))
    .map((w, index) => ({
      id: `w-${w.id}`,
      type: w.id as WidgetInstance['type'],
      title: w.title?.trim() || w.id,
      visible: w.visible ?? true,
      size: w.span === 2 ? 'M' : 'S',
      order: index,
      settings: {},
    }))

  const bookmarks: BookmarkItem[] = Array.isArray(v1.bookmarks)
    ? sanitizeBookmarks(
        v1.bookmarks.map((b, idx) => ({
          id: b.id,
          label: b.label,
          url: b.url,
          folder: b.category || '기타',
          icon: '🔖',
          favorite: idx < 3,
          order: idx,
        })),
      )
    : DEFAULT_DESK_DATA.content.bookmarks

  const todos: TodoItem[] = (v1.todos ?? DEFAULT_DESK_DATA.content.todos).map((t, idx) => ({
    id: t.id,
    text: t.text,
    done: Boolean(t.done),
    priority: 'medium',
    createdAt: t.createdAt ?? idx,
  }))

  const ddays: DDayItem[] = (v1.ddays ?? DEFAULT_DESK_DATA.content.ddays).map((d) => ({
    id: d.id,
    title: d.title,
    date: d.date,
    emoji: d.emoji || '🌿',
    category: '일정',
  }))

  const notes: NoteItem[] = (v1.notes ?? DEFAULT_DESK_DATA.content.notes).map((n, idx) => ({
    id: n.id,
    title: n.title,
    content: n.content,
    tags: [],
    pinned: idx === 0,
    updatedAt: n.updatedAt ?? Date.now(),
  }))

  const projects: ProjectItem[] = Array.isArray(v1.projects)
    ? sanitizeProjects(v1.projects)
    : DEFAULT_DESK_DATA.content.projects

  return {
    ...DEFAULT_DESK_DATA,
    searchEngine:
      v1.searchEngine === 'google' ||
      v1.searchEngine === 'naver' ||
      v1.searchEngine === 'youtube' ||
      v1.searchEngine === 'github'
        ? v1.searchEngine
        : DEFAULT_DESK_DATA.searchEngine,
    profile: {
      deskTitle: v1.profile?.deskTitle ?? DEFAULT_DESK_DATA.profile.deskTitle,
      greeting: v1.profile?.greeting ?? DEFAULT_DESK_DATA.profile.greeting,
      bio: v1.profile?.bio ?? DEFAULT_DESK_DATA.profile.bio,
    },
    settings: {
      openLinksInNewTab:
        v1.settings?.openLinksInNewTab ?? DEFAULT_DESK_DATA.settings.openLinksInNewTab,
    },
    appearance: {
      ...DEFAULT_APPEARANCE,
      mode,
      palette,
    },
    widgets: migratedWidgets.length > 0 ? migratedWidgets : DEFAULT_DESK_DATA.widgets,
    content: {
      ...DEFAULT_DESK_DATA.content,
      bookmarks,
      todos,
      ddays,
      notes,
      projects,
    },
  }
}

function sanitizeBookmarks(items: unknown): BookmarkItem[] {
  if (!Array.isArray(items)) return DEFAULT_DESK_DATA.content.bookmarks
  return items
    .map((b, idx): BookmarkItem | null => {
      if (!b || typeof b !== 'object') return null
      const obj = b as Partial<BookmarkItem>
      const safeUrl = sanitizeHttpUrl(obj.url)
      if (!safeUrl || typeof obj.label !== 'string') return null
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : `bm-${idx}`,
        label: obj.label,
        url: safeUrl,
        folder: typeof obj.folder === 'string' && obj.folder ? obj.folder : '기타',
        icon: typeof obj.icon === 'string' && obj.icon ? obj.icon : '🔖',
        favorite: Boolean(obj.favorite),
        order: typeof obj.order === 'number' ? obj.order : idx,
      }
    })
    .filter((item): item is BookmarkItem => item !== null)
}

function sanitizeProjects(items: unknown): ProjectItem[] {
  if (!Array.isArray(items)) return DEFAULT_DESK_DATA.content.projects
  return items
    .map((p, idx): ProjectItem | null => {
      if (!p || typeof p !== 'object') return null
      const obj = p as Partial<ProjectItem>
      if (typeof obj.title !== 'string' || typeof obj.summary !== 'string') return null
      const safeLink = obj.link ? sanitizeHttpUrl(obj.link) ?? undefined : undefined
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : `pj-${idx}`,
        title: obj.title,
        year: typeof obj.year === 'string' ? obj.year : '2026',
        date: typeof obj.date === 'string' ? obj.date : undefined,
        summary: obj.summary,
        tags: Array.isArray(obj.tags) ? obj.tags.filter((t): t is string => typeof t === 'string') : [],
        highlights: Array.isArray(obj.highlights)
          ? obj.highlights.filter((h): h is string => typeof h === 'string')
          : [],
        link: safeLink,
      }
    })
    .filter((item): item is ProjectItem => item !== null)
}

function sanitizeAppearance(raw: Partial<DeskData['appearance']> | undefined): DeskData['appearance'] {
  const merged = { ...DEFAULT_APPEARANCE, ...(raw ?? {}) }
  return {
    ...merged,
    mode: merged.mode === 'dark' ? 'dark' : 'light',
    palette:
      merged.palette === 'beige' ||
      merged.palette === 'sage' ||
      merged.palette === 'bluegray' ||
      merged.palette === 'brown' ||
      merged.palette === 'charcoal'
        ? merged.palette
        : DEFAULT_APPEARANCE.palette,
    customAccent: sanitizeHexColor(merged.customAccent),
    font:
      merged.font === 'pretendard' ||
      merged.font === 'notosans' ||
      merged.font === 'batang' ||
      merged.font === 'mono'
        ? merged.font
        : DEFAULT_APPEARANCE.font,
    cardOpacity: clampNumber(merged.cardOpacity, 40, 100, DEFAULT_APPEARANCE.cardOpacity),
    cardStyle:
      merged.cardStyle === 'solid' ||
      merged.cardStyle === 'glass' ||
      merged.cardStyle === 'outline'
        ? merged.cardStyle
        : DEFAULT_APPEARANCE.cardStyle,
    radiusStyle:
      merged.radiusStyle === 'sharp' ||
      merged.radiusStyle === 'soft' ||
      merged.radiusStyle === 'round'
        ? merged.radiusStyle
        : DEFAULT_APPEARANCE.radiusStyle,
    gridGap:
      merged.gridGap === 'compact' ||
      merged.gridGap === 'normal' ||
      merged.gridGap === 'relaxed'
        ? merged.gridGap
        : DEFAULT_APPEARANCE.gridGap,
    backgroundImageId:
      typeof merged.backgroundImageId === 'string' ? merged.backgroundImageId : null,
    backgroundBrightness: clampNumber(
      merged.backgroundBrightness,
      40,
      130,
      DEFAULT_APPEARANCE.backgroundBrightness,
    ),
    backgroundBlur: clampNumber(
      merged.backgroundBlur,
      0,
      20,
      DEFAULT_APPEARANCE.backgroundBlur,
    ),
  }
}

function normalizeV2(raw: Partial<DeskData>): DeskData {
  const rawWidgets = Array.isArray(raw.widgets) ? raw.widgets : DEFAULT_DESK_DATA.widgets
  const widgets: WidgetInstance[] = rawWidgets
    .filter((w) => w && VALID_WIDGET_TYPES.has(w.type))
    .map((w, idx) => ({
      id: w.id || `w-${w.type}-${idx}`,
      type: w.type,
      title: typeof w.title === 'string' && w.title.trim() ? w.title : w.type,
      visible: typeof w.visible === 'boolean' ? w.visible : true,
      size: w.size === 'S' || w.size === 'M' || w.size === 'L' ? w.size : 'S',
      order: typeof w.order === 'number' ? w.order : idx,
      settings: w.settings && typeof w.settings === 'object' ? w.settings : {},
    }))
    .sort((a, b) => a.order - b.order)

  const rawContent = (raw.content ?? {}) as Partial<DeskContent>

  const profiles = Array.isArray(raw.workspaceProfiles)
    ? raw.workspaceProfiles.map((p) => ({
        ...p,
        appearance: sanitizeAppearance(p.appearance),
      }))
    : BUILT_IN_PROFILES

  return {
    schemaVersion: 2,
    searchEngine:
      raw.searchEngine === 'google' ||
      raw.searchEngine === 'naver' ||
      raw.searchEngine === 'youtube' ||
      raw.searchEngine === 'github'
        ? raw.searchEngine
        : DEFAULT_DESK_DATA.searchEngine,
    profile: {
      ...DEFAULT_DESK_DATA.profile,
      ...(raw.profile ?? {}),
    },
    settings: {
      ...DEFAULT_DESK_DATA.settings,
      ...(raw.settings ?? {}),
    },
    appearance: sanitizeAppearance(raw.appearance),
    widgets: widgets.length > 0 ? widgets : DEFAULT_DESK_DATA.widgets,
    workspaceProfiles: profiles.length > 0 ? profiles : BUILT_IN_PROFILES,
    content: {
      bookmarkFolders: Array.isArray(rawContent.bookmarkFolders)
        ? rawContent.bookmarkFolders.filter((f): f is string => typeof f === 'string')
        : DEFAULT_DESK_DATA.content.bookmarkFolders,
      bookmarks: sanitizeBookmarks(rawContent.bookmarks),
      todos: Array.isArray(rawContent.todos) ? rawContent.todos : DEFAULT_DESK_DATA.content.todos,
      ddays: Array.isArray(rawContent.ddays) ? rawContent.ddays : DEFAULT_DESK_DATA.content.ddays,
      notes:
        Array.isArray(rawContent.notes) && rawContent.notes.length > 0
          ? rawContent.notes
          : DEFAULT_DESK_DATA.content.notes,
      stickies: Array.isArray(rawContent.stickies)
        ? rawContent.stickies
        : DEFAULT_DESK_DATA.content.stickies,
      habits: Array.isArray(rawContent.habits)
        ? rawContent.habits
        : DEFAULT_DESK_DATA.content.habits,
      quotes:
        Array.isArray(rawContent.quotes) && rawContent.quotes.length > 0
          ? rawContent.quotes
          : DEFAULT_DESK_DATA.content.quotes,
      projects: sanitizeProjects(rawContent.projects),
    },
  }
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map<string, T>()
  for (const item of current) map.set(item.id, item)
  for (const item of incoming) map.set(item.id, item)
  return Array.from(map.values())
}

export const localDeskStorage: DeskStorageProvider = {
  load(): DeskData {
    try {
      const v2Raw = localStorage.getItem(STORAGE_KEY_V2)
      if (v2Raw) {
        const parsed = safeJsonParse<Partial<DeskData>>(v2Raw)
        return parsed ? normalizeV2(parsed) : DEFAULT_DESK_DATA
      }
      const v1Raw = localStorage.getItem(STORAGE_KEY_V1)
      if (v1Raw) {
        const parsed = safeJsonParse<LegacyV1Shape>(v1Raw)
        return parsed ? migrateV1ToV2(parsed) : DEFAULT_DESK_DATA
      }
      return DEFAULT_DESK_DATA
    } catch {
      return DEFAULT_DESK_DATA
    }
  },

  save(data: DeskData) {
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(data))
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : '로컬 저장 공간이 부족합니다.',
      }
    }
  },

  exportScoped(data: DeskData, scope: ExportScope): string {
    if (scope === 'widgets') {
      return JSON.stringify(
        { schemaVersion: 2, exportScope: 'widgets', widgets: data.widgets },
        null,
        2,
      )
    }
    if (scope === 'appearance') {
      return JSON.stringify(
        {
          schemaVersion: 2,
          exportScope: 'appearance',
          appearance: { ...data.appearance, backgroundImageId: null },
          workspaceProfiles: data.workspaceProfiles,
        },
        null,
        2,
      )
    }
    if (scope === 'content') {
      return JSON.stringify(
        { schemaVersion: 2, exportScope: 'content', content: data.content },
        null,
        2,
      )
    }
    return JSON.stringify(
      {
        ...data,
        exportScope: 'all',
        appearance: { ...data.appearance, backgroundImageId: null },
      },
      null,
      2,
    )
  },

  inspectImport(jsonString: string): ImportPreviewResult {
    try {
      const parsed = safeJsonParse<Record<string, unknown>>(jsonString)
      if (!parsed || typeof parsed !== 'object') {
        return { valid: false, error: '유효한 JSON 객체 형식이 아닙니다.' }
      }

      const isV1 = parsed.version === 1 && !('schemaVersion' in parsed)
      if (isV1) {
        const migrated = migrateV1ToV2(parsed as unknown as LegacyV1Shape)
        return {
          valid: true,
          scopeDetected: 'all',
          summary: {
            widgets: migrated.widgets.length,
            bookmarks: migrated.content.bookmarks.length,
            todos: migrated.content.todos.length,
            ddays: migrated.content.ddays.length,
            notes: migrated.content.notes.length,
            projects: migrated.content.projects.length,
            profiles: migrated.workspaceProfiles.length,
          },
        }
      }

      const scope =
        parsed.exportScope === 'widgets' ||
        parsed.exportScope === 'appearance' ||
        parsed.exportScope === 'content' ||
        parsed.exportScope === 'all'
          ? parsed.exportScope
          : 'all'

      const content = (parsed.content ?? {}) as Partial<DeskContent>
      const widgets = Array.isArray(parsed.widgets) ? parsed.widgets : []
      const profiles = Array.isArray(parsed.workspaceProfiles) ? parsed.workspaceProfiles : []

      const hasAnyKnownField =
        'widgets' in parsed ||
        'appearance' in parsed ||
        'content' in parsed ||
        'workspaceProfiles' in parsed ||
        'profile' in parsed

      if (!hasAnyKnownField) {
        return { valid: false, error: "JW's Desk 백업 파일 구조와 일치하지 않습니다." }
      }

      return {
        valid: true,
        scopeDetected: scope,
        summary: {
          widgets: widgets.length,
          bookmarks: Array.isArray(content.bookmarks) ? content.bookmarks.length : 0,
          todos: Array.isArray(content.todos) ? content.todos.length : 0,
          ddays: Array.isArray(content.ddays) ? content.ddays.length : 0,
          notes: Array.isArray(content.notes) ? content.notes.length : 0,
          projects: Array.isArray(content.projects) ? content.projects.length : 0,
          profiles: profiles.length,
        },
      }
    } catch {
      return { valid: false, error: 'JSON 문법을 해석할 수 없습니다. 올바른 파일인지 확인해 주세요.' }
    }
  },

  applyImport(current: DeskData, jsonString: string, mode: ImportMode): DeskData | null {
    try {
      const raw = safeJsonParse<Record<string, unknown>>(jsonString)
      if (!raw || typeof raw !== 'object') return null

      if (raw.version === 1 && !('schemaVersion' in raw)) {
        const migrated = migrateV1ToV2(raw as unknown as LegacyV1Shape)
        if (mode === 'replace') return migrated
        return {
          ...current,
          content: {
            ...current.content,
            bookmarks: mergeById<BookmarkItem>(
              current.content.bookmarks,
              migrated.content.bookmarks,
            ),
            todos: mergeById<TodoItem>(current.content.todos, migrated.content.todos),
            ddays: mergeById<DDayItem>(current.content.ddays, migrated.content.ddays),
            notes: mergeById<NoteItem>(current.content.notes, migrated.content.notes),
            projects: mergeById<ProjectItem>(current.content.projects, migrated.content.projects),
          },
        }
      }

      const incoming = raw as Partial<DeskData> & { exportScope?: ExportScope }
      if (mode === 'replace') {
        return normalizeV2({
          ...current,
          ...incoming,
          appearance: incoming.appearance
            ? {
                ...current.appearance,
                ...incoming.appearance,
                backgroundImageId: current.appearance.backgroundImageId,
              }
            : current.appearance,
          content: incoming.content
            ? { ...current.content, ...incoming.content }
            : current.content,
        })
      }

      // Merge mode
      const incContent = (incoming.content ?? {}) as Partial<DeskContent>
      return normalizeV2({
        ...current,
        profile: incoming.profile ? { ...current.profile, ...incoming.profile } : current.profile,
        appearance: incoming.appearance
          ? {
              ...current.appearance,
              ...incoming.appearance,
              backgroundImageId: current.appearance.backgroundImageId,
            }
          : current.appearance,
        widgets: Array.isArray(incoming.widgets)
          ? mergeById<WidgetInstance>(current.widgets, incoming.widgets)
          : current.widgets,
        workspaceProfiles: Array.isArray(incoming.workspaceProfiles)
          ? mergeById<WorkspaceProfile>(current.workspaceProfiles, incoming.workspaceProfiles)
          : current.workspaceProfiles,
        content: {
          bookmarkFolders: Array.from(
            new Set([
              ...current.content.bookmarkFolders,
              ...(incContent.bookmarkFolders ?? []),
            ]),
          ),
          bookmarks: mergeById<BookmarkItem>(
            current.content.bookmarks,
            incContent.bookmarks ?? [],
          ),
          todos: mergeById<TodoItem>(current.content.todos, incContent.todos ?? []),
          ddays: mergeById<DDayItem>(current.content.ddays, incContent.ddays ?? []),
          notes: mergeById<NoteItem>(current.content.notes, incContent.notes ?? []),
          stickies: mergeById<StickyNoteItem>(
            current.content.stickies,
            incContent.stickies ?? [],
          ),
          habits: mergeById<HabitItem>(current.content.habits, incContent.habits ?? []),
          quotes: mergeById<QuoteItem>(current.content.quotes, incContent.quotes ?? []),
          projects: mergeById<ProjectItem>(current.content.projects, incContent.projects ?? []),
        },
      })
    } catch {
      return null
    }
  },
}
