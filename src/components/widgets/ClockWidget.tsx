import { useEffect, useState } from 'react'

interface ClockWidgetProps {
  use24h?: boolean
  clockStyle?: 'clean' | 'retro'
  onToggle24h: () => void
}

export function ClockWidget({
  use24h = true,
  clockStyle = 'clean',
  onToggle24h,
}: ClockWidgetProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const hours24 = now.getHours()
  const ampm = hours24 >= 12 ? 'PM' : 'AM'
  const displayHour = use24h ? hours24 : hours24 % 12 || 12
  const hh = String(displayHour).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')

  const dateStr = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(now)

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2 text-center">
      <div
        className={`flex items-baseline gap-1.5 ${
          clockStyle === 'retro' ? 'font-mono rounded-xl border px-4 py-2.5' : ''
        }`}
        style={
          clockStyle === 'retro'
            ? { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }
            : undefined
        }
      >
        {!use24h && (
          <span className="text-xs font-semibold" style={{ color: 'var(--warm)' }}>
            {ampm}
          </span>
        )}
        <span className="text-4xl font-bold tracking-tight tabular-nums">
          {hh}:{mm}
        </span>
        <span className="text-base font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {ss}
        </span>
      </div>

      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {dateStr}
      </p>

      <button
        type="button"
        onClick={onToggle24h}
        className="rounded-lg border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80 cursor-pointer"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-soft)',
          color: 'var(--text-muted)',
        }}
      >
        {use24h ? '24시간제 · 전환' : '12시간제 · 전환'}
      </button>
    </div>
  )
}
