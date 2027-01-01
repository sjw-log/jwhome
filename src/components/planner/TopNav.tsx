import { BookOpen, CalendarCheck, House, Moon, Sun } from 'lucide-react'
import type { Route } from '../../hooks/useRoute'
import type { ThemeMode } from '../../types/desk'

interface TopNavProps {
  route: Route
  mode: ThemeMode
  onToggleMode: () => void
}

const TABS = [
  { route: 'home', label: '홈', Icon: House },
  { route: 'planner', label: '플래너', Icon: CalendarCheck },
  { route: 'diary', label: '일기', Icon: BookOpen },
] as const

export function TopNav({ route, mode, onToggleMode }: TopNavProps) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <nav aria-label="페이지" className="planner-card flex gap-1 p-1">
        {TABS.map(({ route: target, label, Icon }) => {
          const active = route === target
          return (
            <a
              key={target}
              href={`#/${target === 'home' ? '' : target}`}
              aria-current={active ? 'page' : undefined}
              className="planner-focus flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </a>
          )
        })}
      </nav>
      {route !== 'home' && (
        <button
          type="button"
          onClick={onToggleMode}
          aria-label={mode === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
          className="planner-chip"
        >
          {mode === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      )}
    </div>
  )
}
