import { useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GripVertical,
  Settings2,
  Trash2,
} from 'lucide-react'
import type {
  AppearanceSettings,
  WidgetInstance,
  WidgetSettings,
  WidgetSize,
} from '../types/desk'
import { WIDGET_REGISTRY } from '../widgets/registry'

interface BentoCardProps {
  widget: WidgetInstance
  appearance: AppearanceSettings
  bookmarkFolders: string[]
  isCustomizing: boolean
  canMovePrev: boolean
  canMoveNext: boolean
  isDragging: boolean
  isDragOver: boolean
  onDragStart: (id: string) => void
  onDragOver: (id: string) => void
  onDrop: (id: string) => void
  onDragEnd: () => void
  onMove: (id: string, dir: -1 | 1) => void
  onSetSize: (id: string, size: WidgetSize) => void
  onToggleVisible: (id: string) => void
  onRemove: (id: string) => void
  onUpdateWidget: (id: string, patch: Partial<Pick<WidgetInstance, 'title'>>) => void
  onUpdateWidgetSettings: (id: string, patch: Partial<WidgetSettings>) => void
  children: ReactNode
}

const SIZE_CLASSES: Record<WidgetSize, string> = {
  S: 'md:col-span-1',
  M: 'md:col-span-2',
  L: 'md:col-span-2 lg:col-span-2 md:row-span-2',
}

const RADIUS_CLASSES = {
  sharp: 'rounded-lg',
  soft: 'rounded-xl',
  round: 'rounded-2xl',
} as const

export function BentoCard({
  widget,
  appearance,
  bookmarkFolders,
  isCustomizing,
  canMovePrev,
  canMoveNext,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMove,
  onSetSize,
  onToggleVisible,
  onRemove,
  onUpdateWidget,
  onUpdateWidgetSettings,
  children,
}: BentoCardProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)

  if (!widget.visible && !isCustomizing) {
    return null
  }

  const meta = WIDGET_REGISTRY[widget.type]
  const opacity = (widget.settings.opacity ?? appearance.cardOpacity) / 100
  const isGlass = appearance.cardStyle === 'glass'
  const isOutline = appearance.cardStyle === 'outline'

  const cardBg = isOutline
    ? `rgba(var(--bg-card-rgb), ${Math.min(opacity, 0.25)})`
    : `rgba(var(--bg-card-rgb), ${isGlass ? Math.min(opacity, 0.78) : opacity})`

  return (
    <section
      draggable={isCustomizing}
      onDragStart={(e) => {
        if (!isCustomizing) return
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', widget.id)
        onDragStart(widget.id)
      }}
      onDragOver={(e) => {
        if (!isCustomizing) return
        e.preventDefault()
        onDragOver(widget.id)
      }}
      onDrop={(e) => {
        if (!isCustomizing) return
        e.preventDefault()
        onDrop(widget.id)
      }}
      onDragEnd={onDragEnd}
      className={`desk-card relative flex flex-col p-5 ${RADIUS_CLASSES[appearance.radiusStyle]} ${
        SIZE_CLASSES[widget.size]
      } ${!widget.visible ? 'opacity-55 border-dashed' : ''} ${
        isDragging ? 'opacity-45 scale-[0.98]' : ''
      } ${isDragOver ? 'ring-2 ring-[var(--accent)]' : ''} ${
        isGlass ? 'backdrop-blur-md' : ''
      }`}
      style={{
        backgroundColor: cardBg,
        borderWidth: isOutline ? '1.5px' : '1px',
        borderStyle: !widget.visible ? 'dashed' : 'solid',
        borderColor: isDragOver ? 'var(--accent)' : 'var(--border-soft)',
      }}
    >
      <header className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {isCustomizing && (
            <span
              className="cursor-grab active:cursor-grabbing"
              style={{ color: 'var(--text-muted)' }}
              title="드래그해서 위치 이동"
            >
              <GripVertical className="h-4 w-4" />
            </span>
          )}
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {meta.icon}
          </span>
          <h2 className="truncate text-sm font-semibold tracking-tight">{widget.title}</h2>
        </div>

        <div className="flex items-center gap-1">
          {isCustomizing && (
            <div
              className="flex items-center gap-0.5 rounded-lg px-1 py-0.5"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <button
                type="button"
                disabled={!canMovePrev}
                onClick={() => onMove(widget.id, -1)}
                title="앞으로 이동"
                className="rounded p-1 transition hover:opacity-80 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!canMoveNext}
                onClick={() => onMove(widget.id, 1)}
                title="뒤로 이동"
                className="rounded p-1 transition hover:opacity-80 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {meta.supportedSizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onSetSize(widget.id, sz)}
                  title={`크기 ${sz}`}
                  className="rounded px-1.5 py-0.5 text-[10px] font-bold transition cursor-pointer"
                  style={{
                    backgroundColor: widget.size === sz ? 'var(--bg-card)' : 'transparent',
                    color: widget.size === sz ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {sz}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onToggleVisible(widget.id)}
                title={widget.visible ? '위젯 숨기기' : '위젯 보이기'}
                className="rounded p-1 transition hover:opacity-80 cursor-pointer"
                style={{ color: widget.visible ? 'var(--accent)' : 'var(--warm)' }}
              >
                {widget.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen((v) => !v)}
                title="위젯 개별 설정"
                className="rounded p-1 transition hover:opacity-80 cursor-pointer"
                style={{ color: settingsOpen ? 'var(--accent)' : 'var(--text-muted)' }}
              >
                <Settings2 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onRemove(widget.id)}
                title="위젯 제거"
                className="rounded p-1 transition hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--warm)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {!isCustomizing && (
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              title="위젯 설정"
              className="rounded-lg p-1 opacity-45 transition hover:opacity-100 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {settingsOpen && (
        <div
          className="mb-3.5 space-y-2.5 rounded-xl border p-3 text-xs"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">위젯 설정</span>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="text-[11px] underline-offset-2 hover:underline cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              닫기
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                위젯 제목
              </span>
              <input
                type="text"
                value={widget.title}
                onChange={(e) => onUpdateWidget(widget.id, { title: e.target.value })}
                className="rounded-lg border px-2.5 py-1 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                개별 투명도 ({widget.settings.opacity ?? appearance.cardOpacity}%)
              </span>
              <input
                type="range"
                min={40}
                max={100}
                value={widget.settings.opacity ?? appearance.cardOpacity}
                onChange={(e) =>
                  onUpdateWidgetSettings(widget.id, { opacity: Number(e.target.value) })
                }
                className="accent-[var(--accent)]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              크기:
            </span>
            {meta.supportedSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onSetSize(widget.id, sz)}
                className="rounded-lg border px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: widget.size === sz ? 'var(--accent)' : 'var(--bg-card)',
                  borderColor: widget.size === sz ? 'var(--accent)' : 'var(--border-soft)',
                  color: widget.size === sz ? 'var(--accent-text)' : 'var(--text-main)',
                }}
              >
                {sz === 'S' ? 'Small' : sz === 'M' ? 'Medium' : 'Large'}
              </button>
            ))}

            {widget.settings.opacity !== undefined && (
              <button
                type="button"
                onClick={() => onUpdateWidgetSettings(widget.id, { opacity: undefined })}
                className="ml-auto text-[11px] underline cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                전체 투명도 따르기
              </button>
            )}
          </div>

          {widget.type === 'search' && (
            <label className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                북마크 표시 폴더
              </span>
              <select
                value={widget.settings.folderFilter ?? ''}
                onChange={(e) =>
                  onUpdateWidgetSettings(widget.id, {
                    folderFilter: e.target.value || undefined,
                  })
                }
                className="rounded-lg border px-2 py-1 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
              >
                <option value="">전체 폴더</option>
                {bookmarkFolders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          )}

          {widget.type === 'clock' && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={widget.settings.clock24h ?? true}
                  onChange={(e) =>
                    onUpdateWidgetSettings(widget.id, { clock24h: e.target.checked })
                  }
                  className="accent-[var(--accent)]"
                />
                <span>24시간제 표시</span>
              </label>
              <select
                value={widget.settings.clockStyle ?? 'clean'}
                onChange={(e) =>
                  onUpdateWidgetSettings(widget.id, {
                    clockStyle: e.target.value as 'clean' | 'retro',
                  })
                }
                className="rounded-lg border px-2 py-1 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
              >
                <option value="clean">모던 스타일</option>
                <option value="retro">모노 디지털</option>
              </select>
            </div>
          )}

          {widget.type === 'weather' && (
            <label className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                기본 도시
              </span>
              <input
                type="text"
                value={widget.settings.weatherCity ?? '서울'}
                onChange={(e) =>
                  onUpdateWidgetSettings(widget.id, { weatherCity: e.target.value })
                }
                className="w-32 rounded-lg border px-2 py-1 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
                placeholder="예: 서울, 부산"
              />
            </label>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  )
}
