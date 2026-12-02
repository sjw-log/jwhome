import { useState } from 'react'
import { Heart, Plus, RefreshCw, Trash2 } from 'lucide-react'
import type { QuoteItem } from '../../types/desk'

interface QuoteWidgetProps {
  quotes: QuoteItem[]
  onAdd: (text: string, author: string) => void
  onToggleFavorite: (id: string) => void
  onRemove: (id: string) => void
}

export function QuoteWidget({
  quotes,
  onAdd,
  onToggleFavorite,
  onRemove,
}: QuoteWidgetProps) {
  const [index, setIndex] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [text, setText] = useState('')
  const [author, setAuthor] = useState('')

  const current = quotes[index % Math.max(1, quotes.length)]

  const handleNext = () => {
    if (quotes.length <= 1) return
    setIndex((prev) => (prev + 1) % quotes.length)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim(), author.trim())
    setIndex(0)
    setText('')
    setAuthor('')
    setShowForm(false)
  }

  if (!current) return null

  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <div
        className="flex flex-1 flex-col justify-center gap-2 rounded-xl border p-4"
        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
      >
        <p className="text-xs leading-relaxed font-medium">&ldquo;{current.text}&rdquo;</p>
        <div className="text-right text-[11px]" style={{ color: 'var(--text-muted)' }}>
          — {current.author}
        </div>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-1.5 rounded-xl border p-2.5 text-xs"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="좋아하는 문구나 오늘의 다짐을 적어보세요..."
            rows={2}
            className="w-full rounded-lg border p-2 outline-none"
            style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            required
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="출처/작성자"
              className="flex-1 rounded-lg border px-2 py-1 outline-none"
              style={{ backgroundColor: 'rgba(var(--bg-card-rgb), 1)', borderColor: 'var(--border-soft)' }}
            />
            <button
              type="submit"
              className="rounded-lg px-3 py-1 font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-2 py-1 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              취소
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleFavorite(current.id)}
              title="마음에 드는 문구 저장"
              className="rounded-lg border p-1.5 transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: current.favorite ? 'var(--warm-soft)' : 'var(--bg-input)',
                borderColor: 'var(--border-soft)',
                color: current.favorite ? 'var(--warm)' : 'var(--text-muted)',
              }}
            >
              <Heart className={`h-3.5 w-3.5 ${current.favorite ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleNext}
              title="다른 문구 보기"
              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-soft)',
                color: 'var(--text-muted)',
              }}
            >
              <RefreshCw className="h-3 w-3" />
              <span>다른 문구</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {quotes.length > 1 && current.custom && (
              <button
                type="button"
                onClick={() => {
                  onRemove(current.id)
                  setIndex(0)
                }}
                title="문구 삭제"
                className="rounded-lg p-1.5 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-soft)',
                color: 'var(--accent)',
              }}
            >
              <Plus className="h-3 w-3" />
              <span>작성</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
