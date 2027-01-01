import { useEffect, useState } from 'react'
import { Cloud, CloudAlert, CloudOff } from 'lucide-react'
import { hasDiary, hasPlan, toDateKey } from '../../planner/model'
import { usePlanner } from '../../planner/store'
import type { SyncState } from '../../planner/store'
import { DateStrip } from './DateStrip'
import { DiaryPage } from './DiaryPage'
import { PlannerPage } from './PlannerPage'
import { SyncModal } from './SyncModal'

const SYNC_LABELS: Record<SyncState, string> = {
  off: '이 기기에만 저장됨',
  pending: '저장됨 · 곧 연동',
  syncing: '연동 중…',
  ok: '모든 기기에 연동됨',
  error: '연동 확인 필요',
}

/** 자정이 지나도 밤에 쓰던 날짜를 새벽 4시까지 그대로 둔다. */
const ROLLOVER_HOUR = 4

export function PlannerArea({ view }: { view: 'planner' | 'diary' }) {
  const { entries, saveError, sync } = usePlanner()
  const [today, setToday] = useState(() => toDateKey(new Date()))
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours())
  const [date, setDate] = useState(today)
  const [syncOpen, setSyncOpen] = useState(false)

  useEffect(() => {
    const check = () => {
      const now = new Date()
      const next = toDateKey(now)
      setCurrentHour(now.getHours())
      if (next === today || now.getHours() < ROLLOVER_HOUR) return
      setToday(next)
      setDate((current) => (current === today ? next : current))
    }
    const interval = window.setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', check)
    }
  }, [today])

  const SyncIcon = sync.state === 'off' ? CloudOff : sync.state === 'error' ? CloudAlert : Cloud
  const hasRecord = (day: string) =>
    view === 'planner' ? hasPlan(entries, day) : hasDiary(entries, day)

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">
          {view === 'planner' ? '데일리 플래너' : '오늘의 일기'}
        </h1>
        <button
          type="button"
          onClick={() => setSyncOpen(true)}
          className="planner-chip"
          style={{ color: sync.state === 'error' ? 'var(--warm)' : 'var(--text-muted)' }}
        >
          <SyncIcon className="h-4 w-4" />
          {SYNC_LABELS[sync.state]}
        </button>
      </div>

      {saveError && (
        <p
          role="alert"
          className="rounded-xl border px-4 py-2.5 text-xs"
          style={{ backgroundColor: 'var(--warm-soft)', borderColor: 'var(--warm)', color: 'var(--warm)' }}
        >
          {saveError}
        </p>
      )}

      <DateStrip date={date} today={today} hasRecord={hasRecord} onSelect={setDate} />

      {view === 'planner' ? (
        <PlannerPage date={date} today={today} currentHour={currentHour} entries={entries} />
      ) : (
        <DiaryPage date={date} entries={entries} onSelectDate={setDate} />
      )}

      {syncOpen && <SyncModal sync={sync} onClose={() => setSyncOpen(false)} />}
    </main>
  )
}
