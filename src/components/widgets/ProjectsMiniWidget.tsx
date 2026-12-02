import { ArrowUpRight } from 'lucide-react'
import type { ProjectItem } from '../../types/desk'

interface ProjectsMiniWidgetProps {
  projects: ProjectItem[]
  onOpenArchive: () => void
}

export function ProjectsMiniWidget({ projects, onOpenArchive }: ProjectsMiniWidgetProps) {
  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <div className="flex flex-col gap-2">
        {projects.slice(0, 2).map((pj) => (
          <button
            key={pj.id}
            type="button"
            onClick={onOpenArchive}
            className="group flex flex-col gap-1 rounded-xl border p-3 text-left transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-semibold">{pj.title}</span>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {pj.year}
              </span>
            </div>
            <p
              className="line-clamp-2 text-[11px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {pj.summary}
            </p>
          </button>
        ))}

        {projects.length === 0 && (
          <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            아직 등록된 기록이 없습니다.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenArchive}
        className="flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-medium transition hover:opacity-85 cursor-pointer"
        style={{
          backgroundColor: 'var(--warm-soft)',
          borderColor: 'var(--border-soft)',
          color: 'var(--warm)',
        }}
      >
        <span>만든 것들 기록함 열기</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
