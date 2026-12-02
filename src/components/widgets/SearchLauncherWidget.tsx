import { useState } from 'react'
import { ExternalLink, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { SEARCH_ENGINES } from '../../data/defaultDesk'
import type { BookmarkItem, SearchEngineId } from '../../types/desk'

interface SearchLauncherWidgetProps {
  searchEngine: SearchEngineId
  bookmarks: BookmarkItem[]
  bookmarkFolders: string[]
  folderFilter?: string
  openLinksInNewTab: boolean
  isCustomizing: boolean
  onSelectEngine: (engine: SearchEngineId) => void
  onAddFolder: (name: string) => void
  onUpsertBookmark: (bookmark: Omit<BookmarkItem, 'id' | 'order'> & { id?: string }) => void
  onRemoveBookmark: (id: string) => void
  onReorderBookmarks: (dragId: string, targetId: string) => void
}

const ICON_CHOICES = ['🔍', '🌿', '💻', '📝', '✨', '▶️', '📚', '☕', '📌', '🌐']

function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function SearchLauncherWidget({
  searchEngine,
  bookmarks,
  bookmarkFolders,
  folderFilter,
  openLinksInNewTab,
  isCustomizing,
  onSelectEngine,
  onAddFolder,
  onUpsertBookmark,
  onRemoveBookmark,
  onReorderBookmarks,
}: SearchLauncherWidgetProps) {
  const [query, setQuery] = useState('')
  const [activeFolder, setActiveFolder] = useState<string>(folderFilter || '전체')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [label, setLabel] = useState('')
  const [url, setUrl] = useState('')
  const [folder, setFolder] = useState(bookmarkFolders[0] || '기타')
  const [icon, setIcon] = useState('🌿')
  const [favorite, setFavorite] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [showFolderAdd, setShowFolderAdd] = useState(false)
  const [dragBmId, setDragBmId] = useState<string | null>(null)

  const engine = SEARCH_ENGINES[searchEngine]
  const effectiveFolder = folderFilter || activeFolder

  const sortedBookmarks = [...bookmarks].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1
    return a.order - b.order
  })

  const visibleBookmarks = sortedBookmarks.filter((bm) => {
    if (effectiveFolder === '전체') return true
    if (effectiveFolder === '즐겨찾기') return bm.favorite
    return bm.folder === effectiveFolder
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    const targetUrl = engine.buildUrl(trimmed)
    window.open(targetUrl, openLinksInNewTab ? '_blank' : '_self', 'noopener,noreferrer')
  }

  const startCreate = () => {
    setEditingId(undefined)
    setLabel('')
    setUrl('')
    setFolder(
      effectiveFolder !== '전체' && effectiveFolder !== '즐겨찾기'
        ? effectiveFolder
        : bookmarkFolders[0] || '기타',
    )
    setIcon('🌿')
    setFavorite(false)
    setShowForm(true)
  }

  const startEdit = (bm: BookmarkItem) => {
    setEditingId(bm.id)
    setLabel(bm.label)
    setUrl(bm.url)
    setFolder(bm.folder)
    setIcon(bm.icon || '🌿')
    setFavorite(bm.favorite)
    setShowForm(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = normalizeUrl(url)
    if (!label.trim() || !normalized) return
    onUpsertBookmark({
      id: editingId,
      label: label.trim(),
      url: normalized,
      folder: folder.trim() || '기타',
      icon,
      favorite,
    })
    setShowForm(false)
    setEditingId(undefined)
  }

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim()) return
    onAddFolder(newFolderName.trim())
    setActiveFolder(newFolderName.trim())
    setNewFolderName('')
    setShowFolderAdd(false)
  }

  return (
    <div className="flex flex-col gap-3.5">
      <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
        <div
          className="flex flex-1 items-center gap-2 rounded-xl border px-3.5 py-2"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={engine.placeholder}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="flex items-center rounded-xl border p-1"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          >
            {(Object.keys(SEARCH_ENGINES) as SearchEngineId[]).map((key) => {
              const active = key === searchEngine
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectEngine(key)}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: active ? 'rgba(var(--bg-card-rgb), 1)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {SEARCH_ENGINES[key].label}
                </button>
              )
            })}
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            검색
          </button>
        </div>
      </form>

      {!folderFilter && (
        <div className="flex flex-wrap items-center gap-1.5">
          {['전체', '즐겨찾기', ...bookmarkFolders].map((f) => {
            const active = effectiveFolder === f
            return (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFolder(f)}
                className="rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                {f}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setShowFolderAdd((v) => !v)}
            className="rounded-lg border border-dashed px-2 py-1 text-[11px] transition hover:opacity-85 cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
          >
            + 폴더
          </button>
        </div>
      )}

      {showFolderAdd && (
        <form onSubmit={handleCreateFolder} className="flex gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="새 폴더 이름"
            className="rounded-lg border px-2.5 py-1 text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
            required
          />
          <button
            type="submit"
            className="rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            추가
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {visibleBookmarks.map((bm) => (
          <div
            key={bm.id}
            draggable={isCustomizing}
            onDragStart={(e) => {
              e.stopPropagation()
              setDragBmId(bm.id)
            }}
            onDragOver={(e) => {
              if (!isCustomizing) return
              e.preventDefault()
              e.stopPropagation()
            }}
            onDrop={(e) => {
              if (!isCustomizing || !dragBmId) return
              e.preventDefault()
              e.stopPropagation()
              onReorderBookmarks(dragBmId, bm.id)
              setDragBmId(null)
            }}
            className="group relative flex items-center justify-between rounded-xl border px-3 py-2 transition"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
          >
            <a
              href={bm.url}
              target={openLinksInNewTab ? '_blank' : '_self'}
              rel="noopener noreferrer"
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                {bm.icon || bm.label.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="truncate text-xs font-semibold">{bm.label}</span>
                  {bm.favorite && (
                    <Star
                      className="h-2.5 w-2.5 shrink-0 fill-current"
                      style={{ color: 'var(--warm)' }}
                    />
                  )}
                </div>
                <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {bm.folder}
                </div>
              </div>
            </a>

            <div className="ml-1 flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => startEdit(bm)}
                title="수정"
                className="rounded p-1 opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <Pencil className="h-3 w-3" />
              </button>
              {isCustomizing ? (
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(bm.id)}
                  title="북마크 삭제"
                  className="rounded p-1 transition hover:opacity-80 cursor-pointer"
                  style={{ color: 'var(--warm)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : (
                <ExternalLink
                  className="h-3 w-3 shrink-0 opacity-0 transition group-hover:opacity-50"
                  style={{ color: 'var(--text-muted)' }}
                />
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={startCreate}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-2 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>북마크 추가</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-2 rounded-xl border p-3 text-xs"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
        >
          <div className="flex flex-wrap items-center gap-1">
            {ICON_CHOICES.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setIcon(em)}
                className="rounded-md px-1.5 py-0.5 text-sm cursor-pointer"
                style={{
                  backgroundColor: icon === em ? 'rgba(var(--bg-card-rgb), 1)' : 'transparent',
                }}
              >
                {em}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(e) => setFavorite(e.target.checked)}
                className="accent-[var(--warm)]"
              />
              <span>즐겨찾기</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="이름 (예: Velog)"
              className="rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              required
            />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="주소 (예: velog.io)"
              className="rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              required
            />
            <input
              type="text"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              list="bm-folder-options"
              placeholder="폴더"
              className="rounded-lg border px-2.5 py-1.5 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            />
            <datalist id="bm-folder-options">
              {bookmarkFolders.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </div>

          <div className="flex justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  onRemoveBookmark(editingId)
                  setShowForm(false)
                }}
                className="mr-auto rounded-lg px-2 py-1 text-xs cursor-pointer"
                style={{ color: 'var(--warm)' }}
              >
                삭제
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-2.5 py-1 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg px-3 py-1 font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              {editingId ? '수정 저장' : '추가'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
