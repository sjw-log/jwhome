export type ColorPaletteId = 'beige' | 'sage' | 'bluegray' | 'brown' | 'charcoal'
export type ThemeMode = 'light' | 'dark'
export type FontFamilyId = 'pretendard' | 'notosans' | 'batang' | 'mono'
export type CardStyleId = 'solid' | 'glass' | 'outline'
export type RadiusStyleId = 'sharp' | 'soft' | 'round'
export type GridGapId = 'compact' | 'normal' | 'relaxed'

export type SearchEngineId = 'google' | 'naver' | 'youtube' | 'github'

export type WidgetSize = 'S' | 'M' | 'L'

export type WidgetType =
  | 'search'
  | 'dday'
  | 'notes'
  | 'todo'
  | 'projects'
  | 'clock'
  | 'weather'
  | 'sticky'
  | 'calendar'
  | 'habits'
  | 'quote'

export interface WidgetSettings {
  opacity?: number // 40..100 override
  folderFilter?: string // for search/launcher
  clock24h?: boolean // for clock
  clockStyle?: 'clean' | 'retro' // for clock
  weatherCity?: string // for weather
  stickyColor?: StickyColorId // default color for sticky widget
  [key: string]: unknown
}

export interface WidgetInstance {
  id: string
  type: WidgetType
  title: string
  visible: boolean
  size: WidgetSize
  order: number
  settings: WidgetSettings
}

export interface AppearanceSettings {
  mode: ThemeMode
  palette: ColorPaletteId
  customAccent: string // empty string means palette default
  font: FontFamilyId
  cardOpacity: number // 40..100
  cardStyle: CardStyleId
  radiusStyle: RadiusStyleId
  gridGap: GridGapId
  backgroundImageId: string | null
  backgroundBrightness: number // 40..130
  backgroundBlur: number // 0..20
}

export interface WorkspaceProfile {
  id: string
  name: string
  description: string
  builtIn?: boolean
  appearance: AppearanceSettings
  widgets: WidgetInstance[]
}

export interface BookmarkItem {
  id: string
  label: string
  url: string
  folder: string
  icon: string
  favorite: boolean
  order: number
}

export type TodoPriority = 'high' | 'medium' | 'low'

export interface TodoItem {
  id: string
  text: string
  done: boolean
  dueDate?: string // YYYY-MM-DD
  dueTime?: string // HH:mm
  priority: TodoPriority
  createdAt: number
}

export interface DDayItem {
  id: string
  title: string
  date: string // YYYY-MM-DD
  emoji: string
  category: string
}

export interface NoteItem {
  id: string
  title: string
  content: string
  tags: string[]
  pinned: boolean
  updatedAt: number
}

export type StickyColorId = 'butter' | 'sage' | 'peach' | 'lavender' | 'cloud'

export interface StickyNoteItem {
  id: string
  widgetId: string
  content: string
  color: StickyColorId
  updatedAt: number
}

export interface HabitItem {
  id: string
  title: string
  emoji: string
  completedDates: string[] // YYYY-MM-DD
  createdAt: number
}

export interface QuoteItem {
  id: string
  text: string
  author: string
  favorite: boolean
  custom?: boolean
}

export interface ProjectItem {
  id: string
  title: string
  year: string
  date?: string
  summary: string
  tags: string[]
  highlights: string[]
  link?: string
}

export interface DeskProfile {
  deskTitle: string
  greeting: string
  bio: string
}

export interface DeskSettings {
  openLinksInNewTab: boolean
}

export interface DeskContent {
  bookmarks: BookmarkItem[]
  bookmarkFolders: string[]
  todos: TodoItem[]
  ddays: DDayItem[]
  notes: NoteItem[]
  stickies: StickyNoteItem[]
  habits: HabitItem[]
  quotes: QuoteItem[]
  projects: ProjectItem[]
}

export interface DeskData {
  schemaVersion: 2
  searchEngine: SearchEngineId
  profile: DeskProfile
  settings: DeskSettings
  appearance: AppearanceSettings
  widgets: WidgetInstance[]
  workspaceProfiles: WorkspaceProfile[]
  content: DeskContent
}

export type ExportScope = 'all' | 'widgets' | 'appearance' | 'content'
export type ImportMode = 'replace' | 'merge'
