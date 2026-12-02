import { Plus, Trash2 } from 'lucide-react'
import { STICKY_COLORS } from '../../data/defaultDesk'
import type { StickyColorId, StickyNoteItem, ThemeMode } from '../../types/desk'

interface StickyNoteWidgetProps {
  widgetId: string
  stickies: StickyNoteItem[]
  mode: ThemeMode
  defaultColor?: StickyColorId
  onAdd: (widgetId: string, color: StickyColorId) => void
  onUpdate: (id: string, patch: Partial<Pick<StickyNoteItem, 'content' | 'color'>>) => void
  onRemove: (id: string) => void
}

const COLOR_KEYS = Object.keys(STICKY_COLORS) as StickyColorId[]

export function StickyNoteWidget({
  widgetId,
  stickies,
  mode,
  defaultColor = 'butter',
  onAdd,
  onUpdate,
  onRemove,
}: StickyNoteWidgetProps) {
  const widgetStickies = stickies.filter((s) => s.widgetId === widgetId)

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="desk-scrollbar flex max-h-60 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
        {widgetStickies.length === 0 ? (
          <p className="py-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            포스트잇을 붙여 짧은 메모를 남겨보세요.
          </p>
        ) : (
          widgetStickies.map((note) => {
            const palette = STICKY_COLORS[note.color] ?? STICKY_COLORS.butter
            return (
              <div
                key={note.id}
                className="flex flex-col gap-2 rounded-xl border p-3 transition"
                style={{
                  backgroundColor: mode === 'dark' ? palette.darkBg : palette.bg,
                  borderColor: mode === 'dark' ? palette.darkBorder : palette.border,
                }}
              >
                <textarea
                  value={note.content}
                  onChange={(e) => onUpdate(note.id, { content: e.target.value })}
                  placeholder="짧은 메모를 적어보세요..."
                  rows={3}
                  className="w-full resize-none bg-transparent text-xs leading-relaxed outline-none"
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {COLOR_KEYS.map((cKey) => {
                      const c = STICKY_COLORS[cKey]
                      return (
                        <button
                          key={cKey}
                          type="button"
                          onClick={() => onUpdate(note.id, { color: cKey })}
                          title={c.label}
                          className="h-3.5 w-3.5 rounded-full border cursor-pointer"
                          style={{
                            backgroundColor: mode === 'dark' ? c.darkBg : c.bg,
                            borderColor:
                              note.color === cKey ? 'var(--text-main)' : 'var(--border-strong)',
                          }}
                        />
                      )
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(note.id)}
                    title="포스트잇 삭제"
                    className="rounded p-1 opacity-60 transition hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => onAdd(widgetId, defaultColor)}
        className="flex items-center justify-center gap-1 rounded-xl border border-dashed py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
        style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>포스트잇 추가</span>
      </button>
    </div>
  )
}
