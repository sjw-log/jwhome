import { useState } from 'react'
import { Check, Eye, Plus, X } from 'lucide-react'
import type { WidgetInstance, WidgetType } from '../types/desk'
import { WIDGET_LIST } from '../widgets/registry'

interface WidgetLibraryModalProps {
  open: boolean
  widgets: WidgetInstance[]
  onClose: () => void
  onAddWidget: (type: WidgetType) => void
  onToggleVisible: (id: string) => void
}

export function WidgetLibraryModal({
  open,
  widgets,
  onClose,
  onAddWidget,
  onToggleVisible,
}: WidgetLibraryModalProps) {
  const [category, setCategory] = useState<'전체' | '기본' | '생산성' | '라이프'>('전체')

  if (!open) return null

  const filtered =
    category === '전체'
      ? WIDGET_LIST
      : WIDGET_LIST.filter((w) => w.category === category)

  const hiddenWidgets = widgets.filter((w) => !w.visible)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border"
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
          <div>
            <h2 className="text-base font-bold">위젯 라이브러리</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              원하는 위젯을 추가하거나 숨겨둔 위젯을 다시 꺼내보세요.
            </p>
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
          {hiddenWidgets.length > 0 && (
            <div
              className="rounded-xl border p-3.5"
              style={{ backgroundColor: 'var(--warm-soft)', borderColor: 'var(--border-soft)' }}
            >
              <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--warm)' }}>
                숨겨진 위젯 ({hiddenWidgets.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {hiddenWidgets.map((hw) => (
                  <button
                    key={hw.id}
                    type="button"
                    onClick={() => onToggleVisible(hw.id)}
                    className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(var(--bg-card-rgb), 0.95)',
                      borderColor: 'var(--border-soft)',
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    <span>{hw.title} 다시 보이기</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-1.5">
            {(['전체', '기본', '생산성', '라이프'] as const).map((cat) => {
              const active = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                  }}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((meta) => {
              const existing = widgets.filter((w) => w.type === meta.type)
              const canAdd = meta.allowMultiple || existing.length === 0
              const hiddenMatch = existing.find((w) => !w.visible)

              return (
                <div
                  key={meta.type}
                  className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent)',
                          }}
                        >
                          {meta.icon}
                        </span>
                        <span className="text-sm font-semibold">{meta.name}</span>
                      </div>
                      <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-medium"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                      >
                        {meta.category}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {meta.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      크기: {meta.supportedSizes.join(' / ')}
                      {existing.length > 0 && ` · ${existing.length}개 배치됨`}
                    </span>

                    {hiddenMatch && !canAdd ? (
                      <button
                        type="button"
                        onClick={() => onToggleVisible(hiddenMatch.id)}
                        className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>보이기</span>
                      </button>
                    ) : canAdd ? (
                      <button
                        type="button"
                        onClick={() => onAddWidget(meta.type)}
                        className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-text)',
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>추가</span>
                      </button>
                    ) : (
                      <span
                        className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>사용 중</span>
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
