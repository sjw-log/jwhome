import { useRef, useState } from 'react'
import { Download, RotateCcw, Upload, X } from 'lucide-react'
import type { ImportPreviewResult } from '../storage/deskStorage'
import type { DeskSettings, ExportScope, ImportMode } from '../types/desk'

interface SettingsModalProps {
  open: boolean
  settings: DeskSettings
  onClose: () => void
  onUpdateSettings: (patch: Partial<DeskSettings>) => void
  onExportJson: (scope: ExportScope) => string
  onInspectImport: (jsonString: string) => ImportPreviewResult
  onApplyImport: (jsonString: string, mode: ImportMode) => boolean
  onReset: () => Promise<void>
}

const SCOPE_OPTIONS: { id: ExportScope; label: string }[] = [
  { id: 'all', label: '전체 백업' },
  { id: 'widgets', label: '위젯 배치만' },
  { id: 'appearance', label: '테마·프로필만' },
  { id: 'content', label: '메모·할일·북마크만' },
]

export function SettingsModal({
  open,
  settings,
  onClose,
  onUpdateSettings,
  onExportJson,
  onInspectImport,
  onApplyImport,
  onReset,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [exportScope, setExportScope] = useState<ExportScope>('all')
  const [pendingJson, setPendingJson] = useState<string | null>(null)
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  if (!open) return null

  const handleDownload = () => {
    const content = onExportJson(exportScope)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `jws-desk-${exportScope}-${dateStamp}.json`
    link.click()
    URL.revokeObjectURL(url)
    setStatusMessage(`'${SCOPE_OPTIONS.find((s) => s.id === exportScope)?.label}' 파일을 저장했습니다.`)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setPendingJson(null)
      setPreview(null)
      setStatusMessage('백업 JSON 파일은 5MB 이하만 불러올 수 있습니다.')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '')
      const inspected = onInspectImport(text)
      setPreview(inspected)
      setPendingJson(inspected.valid ? text : null)
      setStatusMessage(inspected.valid ? '' : (inspected.error ?? '파일을 읽을 수 없습니다.'))
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleConfirmImport = (mode: ImportMode) => {
    if (!pendingJson) return
    const ok = onApplyImport(pendingJson, mode)
    if (ok) {
      setStatusMessage(
        mode === 'merge'
          ? '기존 데이터와 병합하여 불러왔습니다.'
          : '백업 데이터로 덮어쓰기를 완료했습니다.',
      )
      setPendingJson(null)
      setPreview(null)
    } else {
      setStatusMessage('데이터 적용 중 오류가 발생했습니다.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: 'rgba(var(--bg-card-rgb), 0.98)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-float)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <h2 className="text-sm font-bold">설정 및 데이터 백업</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 transition hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="desk-scrollbar max-h-[80vh] space-y-5 overflow-y-auto p-5 text-xs">
          <label
            className="flex items-center justify-between rounded-xl border px-3.5 py-3 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
          >
            <div>
              <div className="font-semibold">새 탭에서 링크 열기</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                검색 결과와 북마크를 새 탭으로 엽니다.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.openLinksInNewTab}
              onChange={(e) => onUpdateSettings({ openLinksInNewTab: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>

          <div className="space-y-2.5">
            <div className="font-semibold">JSON 데이터 내보내기</div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {SCOPE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExportScope(opt.id)}
                  className="rounded-xl border py-2 text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      exportScope === opt.id ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor:
                      exportScope === opt.id ? 'var(--accent)' : 'var(--border-soft)',
                    color: exportScope === opt.id ? 'var(--accent)' : 'var(--text-main)',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 font-semibold transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>선택한 범위 JSON 내보내기</span>
            </button>
          </div>

          <div className="space-y-2.5 border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="font-semibold">JSON 데이터 가져오기</div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              파일 내용을 먼저 확인한 뒤, 기존 데이터와 병합하거나 전체 덮어쓰기를 선택할 수 있습니다.
            </p>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-soft)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>백업 JSON 파일 선택</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {preview?.valid && preview.summary && (
              <div
                className="space-y-2.5 rounded-xl border p-3.5"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-strong)' }}
              >
                <div className="font-semibold" style={{ color: 'var(--accent)' }}>
                  가져오기 미리보기 ({preview.scopeDetected})
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div>위젯: {preview.summary.widgets}개</div>
                  <div>북마크: {preview.summary.bookmarks}개</div>
                  <div>할 일: {preview.summary.todos}개</div>
                  <div>D-Day: {preview.summary.ddays}개</div>
                  <div>메모: {preview.summary.notes}개</div>
                  <div>기록함: {preview.summary.projects}개</div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleConfirmImport('merge')}
                    className="rounded-lg py-2 font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    기존과 병합 (Merge)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmImport('replace')}
                    className="rounded-lg border py-2 font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(var(--bg-card-rgb), 1)',
                      borderColor: 'var(--warm)',
                      color: 'var(--warm)',
                    }}
                  >
                    전체 덮어쓰기
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('모든 설정과 데이터를 초기 상태로 되돌릴까요?')) {
                  void onReset().then(() => {
                    setPendingJson(null)
                    setPreview(null)
                    setStatusMessage('초기 상태로 되돌렸습니다.')
                  })
                }
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 font-medium transition hover:opacity-85 cursor-pointer"
              style={{ borderColor: 'var(--border-soft)', color: 'var(--warm)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>기본값으로 초기화</span>
            </button>
          </div>

          {statusMessage && (
            <p className="text-center font-medium" style={{ color: 'var(--accent)' }}>
              {statusMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
