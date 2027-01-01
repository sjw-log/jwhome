import { useEffect, useRef, useState } from 'react'
import { Download, Upload, X } from 'lucide-react'
import { toDateKey } from '../../planner/model'
import { plannerStore } from '../../planner/store'
import type { PlannerSnapshot } from '../../planner/store'

interface SyncModalProps {
  sync: PlannerSnapshot['sync']
  onClose: () => void
}

export function SyncModal({ sync, onClose }: SyncModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [repo, setRepo] = useState(sync.repo)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const connect = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await plannerStore.connect({ repo: repo.trim(), token: token.trim() })
      setToken('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '연결하지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const saveBackup = () => {
    const url = URL.createObjectURL(new Blob([plannerStore.exportJson()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `플래너-일기-백업-${toDateKey(new Date())}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const restoreBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const count = plannerStore.importJson(await file.text())
    setMessage(
      count === null
        ? '플래너 백업 파일이 아니에요.'
        : `백업에 있던 기록 ${count}개를 합쳤어요. 더 최근에 쓴 내용은 그대로 두었어요.`,
    )
  }

  const inputClass = 'planner-field mt-1 rounded-xl px-3 py-2'
  const inputStyle = { backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-soft)' }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="sync-title"
      className="planner-card m-auto w-[calc(100%-2rem)] max-w-md backdrop:bg-black/40"
      style={{ color: 'var(--text-main)', backgroundColor: 'rgb(var(--bg-card-rgb))' }}
    >
      <div className="space-y-5 p-5 text-sm">
        <div className="flex items-center justify-between">
          <h2 id="sync-title" className="text-base font-bold">
            기기 연동과 백업
          </h2>
          <button type="button" aria-label="닫기" onClick={() => dialogRef.current?.close()} className="planner-chip">
            <X className="h-4 w-4" />
          </button>
        </div>

        {sync.state === 'off' ? (
          <form onSubmit={(e) => void connect(e)} className="space-y-3">
            <p className="text-xs leading-5" style={{ color: 'var(--text-muted)' }}>
              내 GitHub의 비공개 저장소를 통해 PC와 휴대폰의 기록을 맞춥니다. 두 기기에서 각각 한 번씩만
              연결하면 됩니다.
            </p>
            <label className="block text-xs font-semibold">
              비공개 저장소
              <input
                required
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="아이디/저장소이름"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                className={inputClass}
                style={inputStyle}
              />
            </label>
            <label className="block text-xs font-semibold">
              연동 키 (GitHub 토큰)
              <input
                required
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="github_pat_..."
                autoComplete="off"
                className={inputClass}
                style={inputStyle}
              />
            </label>
            <p className="text-xs leading-5" style={{ color: 'var(--text-muted)' }}>
              키는 이 브라우저에만 저장됩니다. 공용 PC에서는 연결하지 마세요.
            </p>
            <button type="submit" disabled={busy} className="planner-chip planner-chip-accent w-full">
              {busy ? '확인하는 중…' : '연결하기'}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <p>
              <strong>{sync.repo}</strong>에 연결되어 있어요.
            </p>
            {sync.message && <p style={{ color: 'var(--warm)' }}>{sync.message}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                className="planner-chip planner-chip-accent flex-1"
                disabled={sync.state === 'syncing'}
                onClick={plannerStore.syncNow}
              >
                {sync.state === 'syncing' ? '맞추는 중…' : '지금 맞추기'}
              </button>
              <button type="button" className="planner-chip" onClick={plannerStore.disconnect}>
                이 기기 연결 해제
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-2 border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
          <button type="button" className="planner-chip flex-1" onClick={saveBackup}>
            <Download className="h-3.5 w-3.5" /> 백업 저장
          </button>
          <button type="button" className="planner-chip flex-1" onClick={() => fileRef.current?.click()}>
            <Upload className="h-3.5 w-3.5" /> 백업 복원
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            aria-label="백업 파일 선택"
            className="hidden"
            onChange={(e) => void restoreBackup(e)}
          />
        </div>

        <p role="status" className="text-xs empty:hidden" style={{ color: 'var(--warm)' }}>
          {message}
        </p>
      </div>
    </dialog>
  )
}
