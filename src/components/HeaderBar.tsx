import { useEffect, useState } from 'react'
import {
  BookMarked,
  Command,
  LayoutGrid,
  Leaf,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react'
import type { DeskProfile, ThemeMode } from '../types/desk'

interface HeaderBarProps {
  profile: DeskProfile
  mode: ThemeMode
  isCustomizing: boolean
  onToggleMode: () => void
  onToggleCustomizing: () => void
  onOpenCustomizeDrawer: () => void
  onOpenWidgetLibrary: () => void
  onUpdateProfile: (patch: Partial<DeskProfile>) => void
  onOpenCommand: () => void
  onOpenArchive: () => void
  onOpenSettings: () => void
}

function formatKoreanClock(now: Date) {
  const dateText = new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(now)
  const timeText = new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)
  return { dateText, timeText }
}

export function HeaderBar({
  profile,
  mode,
  isCustomizing,
  onToggleMode,
  onToggleCustomizing,
  onOpenCustomizeDrawer,
  onOpenWidgetLibrary,
  onUpdateProfile,
  onOpenCommand,
  onOpenArchive,
  onOpenSettings,
}: HeaderBarProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(id)
  }, [])

  const { dateText, timeText } = formatKoreanClock(now)

  return (
    <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Leaf className="h-4.5 w-4.5" />
          </span>

          {isCustomizing ? (
            <input
              type="text"
              value={profile.deskTitle}
              onChange={(e) => onUpdateProfile({ deskTitle: e.target.value })}
              className="rounded-lg border px-2.5 py-1 text-xl font-bold tracking-tight outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-strong)',
              }}
              placeholder="홈페이지 이름"
            />
          ) : (
            <h1 className="whitespace-nowrap text-2xl font-bold tracking-tight">
              {profile.deskTitle}
            </h1>
          )}

          <span
            className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            {dateText} · {timeText}
          </span>
        </div>

        {isCustomizing ? (
          <input
            type="text"
            value={profile.greeting}
            onChange={(e) => onUpdateProfile({ greeting: e.target.value })}
            className="w-full max-w-md rounded-lg border px-2.5 py-1 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-muted)',
            }}
            placeholder="오늘의 한 줄 인사말"
          />
        ) : (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {profile.greeting}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenCommand}
          className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-muted)',
          }}
        >
          <Command className="h-3.5 w-3.5" />
          <span>Ctrl + K</span>
        </button>

        <button
          type="button"
          onClick={onOpenWidgetLibrary}
          className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-main)',
          }}
        >
          <LayoutGrid className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span>위젯 추가</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleCustomizing()
            if (!isCustomizing) onOpenCustomizeDrawer()
          }}
          className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor: isCustomizing ? 'var(--accent)' : 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: isCustomizing ? 'var(--accent)' : 'var(--border-soft)',
            color: isCustomizing ? 'var(--accent-text)' : 'var(--text-main)',
          }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{isCustomizing ? '배치 완료' : '꾸미기'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCustomizeDrawer}
          title="테마 · 배경 · 글꼴 · 프로필 꾸미기"
          className="rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-main)',
          }}
        >
          테마/배경
        </button>

        <button
          type="button"
          onClick={onOpenArchive}
          className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-main)',
          }}
        >
          <BookMarked className="h-3.5 w-3.5" style={{ color: 'var(--warm)' }} />
          <span>기록함</span>
        </button>

        <button
          type="button"
          onClick={onToggleMode}
          title={mode === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
          className="flex items-center justify-center rounded-xl border p-2 transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-muted)',
          }}
        >
          {mode === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="설정 및 백업"
          className="flex items-center justify-center rounded-xl border p-2 transition hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--bg-card-rgb), 0.9)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-muted)',
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  )
}
