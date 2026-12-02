import { useMemo, useState } from 'react'
import { ExternalLink, Leaf, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import type { DeskProfile, ProjectItem } from '../types/desk'
import { sanitizeHttpUrl } from '../utils/security'

interface ArchiveModalProps {
  open: boolean
  profile: DeskProfile
  projects: ProjectItem[]
  onClose: () => void
  onUpdateProfile: (patch: Partial<DeskProfile>) => void
  onUpsertProject: (project: Omit<ProjectItem, 'id'> & { id?: string }) => void
  onRemoveProject: (id: string) => void
}

export function ArchiveModal({
  open,
  profile,
  projects,
  onClose,
  onUpdateProfile,
  onUpsertProject,
  onRemoveProject,
}: ArchiveModalProps) {
  const [editingBio, setEditingBio] = useState(false)
  const [bioDraft, setBioDraft] = useState(profile.bio)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [title, setTitle] = useState('')
  const [year, setYear] = useState('2026')
  const [date, setDate] = useState('')
  const [summary, setSummary] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [highlightsRaw, setHighlightsRaw] = useState('')
  const [link, setLink] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return projects
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }, [projects, search])

  if (!open) return null

  const handleSaveBio = () => {
    onUpdateProfile({ bio: bioDraft.trim() || profile.bio })
    setEditingBio(false)
  }

  const openCreate = () => {
    setEditingId(undefined)
    setTitle('')
    setYear('2026')
    setDate(new Date().toISOString().slice(0, 10))
    setSummary('')
    setTagsRaw('')
    setHighlightsRaw('')
    setLink('')
    setShowForm(true)
  }

  const openEdit = (pj: ProjectItem) => {
    setEditingId(pj.id)
    setTitle(pj.title)
    setYear(pj.year)
    setDate(pj.date ?? '')
    setSummary(pj.summary)
    setTagsRaw(pj.tags.join(', '))
    setHighlightsRaw(pj.highlights.join('\n'))
    setLink(pj.link ?? '')
    setShowForm(true)
  }

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !summary.trim()) return

    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const highlights = highlightsRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    onUpsertProject({
      id: editingId,
      title: title.trim(),
      year: year.trim() || '2026',
      date: date || undefined,
      summary: summary.trim(),
      tags,
      highlights,
      link: link.trim() ? (sanitizeHttpUrl(link, true) ?? undefined) : undefined,
    })

    setShowForm(false)
    setEditingId(undefined)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: 'rgba(var(--bg-card-rgb), 0.98)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-float)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
            >
              <Leaf className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold">작은 기록함 (Archive)</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                직접 만들고 사용해 본 것들을 조용히 모아두는 공간
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 transition hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="desk-scrollbar flex-1 space-y-5 overflow-y-auto p-6">
          <div
            className="rounded-xl border p-4"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                {profile.deskTitle} 소개
              </span>
              {!editingBio ? (
                <button
                  type="button"
                  onClick={() => {
                    setBioDraft(profile.bio)
                    setEditingBio(true)
                  }}
                  className="text-[11px] underline-offset-2 hover:underline cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  소개 수정
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveBio}
                    className="text-[11px] font-semibold cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    저장
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBio(false)}
                    className="text-[11px] cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    취소
                  </button>
                </div>
              )}
            </div>

            {editingBio ? (
              <textarea
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                rows={2}
                className="w-full rounded-lg border p-2 text-xs leading-relaxed outline-none"
                style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              />
            ) : (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-main)' }}>
                {profile.bio}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-1 items-center gap-2 rounded-xl border px-3 py-1.5"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
            >
              <Search className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="기록 제목 · 내용 · 기술 검색"
                className="w-full bg-transparent text-xs outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openCreate}
              className="flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-soft)',
                color: 'var(--accent)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>새 기록 추가</span>
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSaveProject}
              className="space-y-2.5 rounded-xl border p-4"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="제목"
                  className="rounded-lg border px-2.5 py-1.5 text-xs outline-none sm:col-span-2"
                  style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                  required
                />
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="연도"
                  className="rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                  style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-lg border px-2 py-1.5 text-xs outline-none"
                  style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                />
              </div>

              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="어떤 계기로 만들었는지, 무엇을 하는 도구인지 간단히 적어주세요."
                rows={2}
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                required
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="태그 (쉼표 구분: React, Python)"
                  className="rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                  style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                />
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="외부 링크 URL (선택)"
                  className="rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                  style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
                />
              </div>

              <textarea
                value={highlightsRaw}
                onChange={(e) => setHighlightsRaw(e.target.value)}
                placeholder="주요 특징이나 배운 점 (줄바꿈으로 여러 줄 입력)"
                rows={3}
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  {editingId ? '수정 저장' : '저장하기'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {filtered.map((pj) => (
              <article
                key={pj.id}
                className="group rounded-xl border p-4"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
              >
                <div className="mb-1.5 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold">{pj.title}</h4>
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                    >
                      {pj.date || pj.year}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {pj.link && sanitizeHttpUrl(pj.link) && (
                      <a
                        href={sanitizeHttpUrl(pj.link) ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition hover:opacity-80"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        <span>열기</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(pj)}
                      title="수정"
                      className="rounded p-1 opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveProject(pj.id)}
                      title="삭제"
                      className="rounded p-1 opacity-0 transition group-hover:opacity-75 hover:opacity-100 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mb-3 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {pj.summary}
                </p>

                {pj.highlights.length > 0 && (
                  <ul className="mb-3 space-y-1 text-xs">
                    {pj.highlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span style={{ color: 'var(--accent)' }}>•</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {pj.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {pj.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg px-2 py-0.5 text-[11px] font-medium"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
