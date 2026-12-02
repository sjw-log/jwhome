import { useRef, useState } from 'react'
import { ImagePlus, Moon, Plus, Sun, Trash2, X } from 'lucide-react'
import { FONT_OPTIONS, LAYOUT_PRESETS, PALETTE_OPTIONS } from '../data/defaultDesk'
import type {
  AppearanceSettings,
  CardStyleId,
  GridGapId,
  RadiusStyleId,
  WorkspaceProfile,
} from '../types/desk'

interface CustomizeDrawerProps {
  open: boolean
  appearance: AppearanceSettings
  workspaceProfiles: WorkspaceProfile[]
  onClose: () => void
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void
  onUploadBackground: (file: File) => Promise<void>
  onClearBackground: () => Promise<void>
  onApplyPreset: (presetId: 'default' | 'minimal' | 'memo') => void
  onSaveProfile: (name: string, description: string) => void
  onLoadProfile: (id: string) => void
  onDeleteProfile: (id: string) => void
}

type DrawerTab = 'theme' | 'background' | 'layout' | 'profiles'

const ACCENT_PRESETS = ['', '#55745c', '#bf7646', '#4e6c87', '#7b6888', '#3f6a4c']

export function CustomizeDrawer({
  open,
  appearance,
  workspaceProfiles,
  onClose,
  onUpdateAppearance,
  onUploadBackground,
  onClearBackground,
  onApplyPreset,
  onSaveProfile,
  onLoadProfile,
  onDeleteProfile,
}: CustomizeDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('theme')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [profileName, setProfileName] = useState('')
  const [profileDesc, setProfileDesc] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      await onUploadBackground(file)
    } catch {
      setUploadError('배경 이미지를 저장하지 못했습니다.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!profileName.trim()) return
    onSaveProfile(profileName, profileDesc)
    setProfileName('')
    setProfileDesc('')
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/25 backdrop-blur-[1px]" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l"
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
          <div>
            <h2 className="text-sm font-bold">작업실 꾸미기</h2>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              모든 변경 사항은 즉시 자동 저장됩니다.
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

        <div
          className="grid grid-cols-4 gap-1 border-b p-2"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-subtle)' }}
        >
          {(
            [
              { id: 'theme', label: '색상·글꼴' },
              { id: 'background', label: '배경·카드' },
              { id: 'layout', label: '프리셋' },
              { id: 'profiles', label: '프로필' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="rounded-lg py-1.5 text-xs font-medium transition cursor-pointer"
              style={{
                backgroundColor: tab === t.id ? 'rgba(var(--bg-card-rgb), 1)' : 'transparent',
                color: tab === t.id ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="desk-scrollbar flex-1 space-y-6 overflow-y-auto p-5 text-xs">
          {tab === 'theme' && (
            <>
              <div className="space-y-2">
                <div className="font-semibold">화면 모드</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateAppearance({ mode: 'light' })}
                    className="flex items-center justify-center gap-2 rounded-xl border py-2.5 font-medium cursor-pointer"
                    style={{
                      backgroundColor:
                        appearance.mode === 'light' ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        appearance.mode === 'light' ? 'var(--accent)' : 'var(--border-soft)',
                      color: appearance.mode === 'light' ? 'var(--accent)' : 'var(--text-main)',
                    }}
                  >
                    <Sun className="h-4 w-4" />
                    <span>라이트 모드</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateAppearance({ mode: 'dark' })}
                    className="flex items-center justify-center gap-2 rounded-xl border py-2.5 font-medium cursor-pointer"
                    style={{
                      backgroundColor:
                        appearance.mode === 'dark' ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        appearance.mode === 'dark' ? 'var(--accent)' : 'var(--border-soft)',
                      color: appearance.mode === 'dark' ? 'var(--accent)' : 'var(--text-main)',
                    }}
                  >
                    <Moon className="h-4 w-4" />
                    <span>다크 모드</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold">기본 색상 팔레트</div>
                <div className="grid grid-cols-1 gap-2">
                  {PALETTE_OPTIONS.map((p) => {
                    const active = appearance.palette === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ palette: p.id })}
                        className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-soft)',
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-5 w-5 rounded-full border"
                            style={{ backgroundColor: p.swatch, borderColor: 'var(--border-strong)' }}
                          />
                          <span className="font-medium">{p.label}</span>
                        </div>
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: p.accent }}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold">포인트 컬러 (선택)</div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_PRESETS.map((color, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onUpdateAppearance({ customAccent: color })}
                      className="rounded-lg border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      style={{
                        backgroundColor: color || 'var(--bg-input)',
                        color: color ? '#ffffff' : 'var(--text-main)',
                        borderColor:
                          appearance.customAccent === color
                            ? 'var(--text-main)'
                            : 'var(--border-soft)',
                      }}
                    >
                      {color ? '' : '기본값'}
                      {color && <span className="inline-block h-3 w-4" />}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={appearance.customAccent || '#55745c'}
                    onChange={(e) => onUpdateAppearance({ customAccent: e.target.value })}
                    title="직접 색상 선택"
                    className="h-8 w-10 cursor-pointer rounded-lg border bg-transparent p-0.5"
                    style={{ borderColor: 'var(--border-soft)' }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold">글꼴</div>
                <div className="space-y-2">
                  {FONT_OPTIONS.map((f) => {
                    const active = appearance.font === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ font: f.id })}
                        className="flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-soft)',
                        }}
                      >
                        <div>
                          <div className="font-semibold">{f.label}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {f.sample}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'background' && (
            <>
              <div className="space-y-2.5">
                <div className="font-semibold">배경 이미지 (IndexedDB 로컬 저장)</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2.5 font-medium transition hover:opacity-85 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--border-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>{uploading ? '처리 중...' : '이미지 업로드'}</span>
                  </button>
                  {appearance.backgroundImageId && (
                    <button
                      type="button"
                      onClick={() => void onClearBackground()}
                      className="rounded-xl border px-3 py-2 font-medium cursor-pointer"
                      style={{ borderColor: 'var(--border-soft)', color: 'var(--warm)' }}
                    >
                      제거
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleFileChange(e)}
                    className="hidden"
                  />
                </div>
                {uploadError && (
                  <p className="text-[11px]" style={{ color: 'var(--warm)' }}>
                    {uploadError}
                  </p>
                )}

                {appearance.backgroundImageId && (
                  <div className="space-y-3 rounded-xl border p-3" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}>
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between">
                        <span>배경 밝기</span>
                        <span>{appearance.backgroundBrightness}%</span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={130}
                        value={appearance.backgroundBrightness}
                        onChange={(e) =>
                          onUpdateAppearance({ backgroundBrightness: Number(e.target.value) })
                        }
                        className="accent-[var(--accent)]"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between">
                        <span>배경 블러</span>
                        <span>{appearance.backgroundBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={appearance.backgroundBlur}
                        onChange={(e) =>
                          onUpdateAppearance({ backgroundBlur: Number(e.target.value) })
                        }
                        className="accent-[var(--accent)]"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="font-semibold">위젯 카드 스타일</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'solid', label: '솔리드' },
                      { id: 'glass', label: '글래스' },
                      { id: 'outline', label: '아웃라인' },
                    ] as { id: CardStyleId; label: string }[]
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onUpdateAppearance({ cardStyle: st.id })}
                      className="rounded-xl border py-2 font-medium cursor-pointer"
                      style={{
                        backgroundColor:
                          appearance.cardStyle === st.id ? 'var(--accent-soft)' : 'var(--bg-input)',
                        borderColor:
                          appearance.cardStyle === st.id ? 'var(--accent)' : 'var(--border-soft)',
                        color:
                          appearance.cardStyle === st.id ? 'var(--accent)' : 'var(--text-main)',
                      }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <label className="flex flex-col gap-1 pt-1">
                  <div className="flex justify-between">
                    <span>카드 불투명도</span>
                    <span>{appearance.cardOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={appearance.cardOpacity}
                    onChange={(e) =>
                      onUpdateAppearance({ cardOpacity: Number(e.target.value) })
                    }
                    className="accent-[var(--accent)]"
                  />
                </label>

                <div className="space-y-1.5">
                  <div>카드 모서리</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'sharp', label: '단정함' },
                        { id: 'soft', label: '부드러움' },
                        { id: 'round', label: '둥긂' },
                      ] as { id: RadiusStyleId; label: string }[]
                    ).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ radiusStyle: r.id })}
                        className="rounded-xl border py-2 font-medium cursor-pointer"
                        style={{
                          backgroundColor:
                            appearance.radiusStyle === r.id
                              ? 'var(--accent-soft)'
                              : 'var(--bg-input)',
                          borderColor:
                            appearance.radiusStyle === r.id
                              ? 'var(--accent)'
                              : 'var(--border-soft)',
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div>위젯 간 간격</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'compact', label: '좁게' },
                        { id: 'normal', label: '보통' },
                        { id: 'relaxed', label: '넓게' },
                      ] as { id: GridGapId; label: string }[]
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ gridGap: g.id })}
                        className="rounded-xl border py-2 font-medium cursor-pointer"
                        style={{
                          backgroundColor:
                            appearance.gridGap === g.id ? 'var(--accent-soft)' : 'var(--bg-input)',
                          borderColor:
                            appearance.gridGap === g.id ? 'var(--accent)' : 'var(--border-soft)',
                        }}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'layout' && (
            <div className="space-y-3">
              <div className="font-semibold">빠른 레이아웃 프리셋</div>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                초기 배치 구성을 빠르게 적용합니다. 적용 후에도 위젯을 자유롭게 바꿀 수 있어요.
              </p>
              {LAYOUT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.id)}
                  className="flex w-full flex-col gap-1 rounded-xl border p-3.5 text-left transition hover:opacity-85 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
                >
                  <div className="font-bold">{preset.label}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          )}

          {tab === 'profiles' && (
            <div className="space-y-4">
              <form
                onSubmit={handleSaveProfile}
                className="space-y-2 rounded-xl border p-3.5"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
              >
                <div className="font-semibold">현재 작업실 구성 저장</div>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="프로필 이름 (예: 주말 공부)"
                  className="w-full rounded-lg border px-2.5 py-1.5 outline-none"
                  style={{
                    backgroundColor: 'rgba(var(--bg-card-rgb), 1)',
                    borderColor: 'var(--border-soft)',
                  }}
                  required
                />
                <input
                  type="text"
                  value={profileDesc}
                  onChange={(e) => setProfileDesc(e.target.value)}
                  placeholder="짧은 설명 (선택)"
                  className="w-full rounded-lg border px-2.5 py-1.5 outline-none"
                  style={{
                    backgroundColor: 'rgba(var(--bg-card-rgb), 1)',
                    borderColor: 'var(--border-soft)',
                  }}
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1 rounded-lg py-2 font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>현재 테마+배치 저장하기</span>
                </button>
              </form>

              <div className="space-y-2">
                <div className="font-semibold">저장된 프로필 ({workspaceProfiles.length})</div>
                {workspaceProfiles.map((prof) => (
                  <div
                    key={prof.id}
                    className="flex items-center justify-between gap-2 rounded-xl border p-3"
                    style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>{prof.name}</span>
                        {prof.builtIn && (
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--text-muted)',
                            }}
                          >
                            기본
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {prof.description}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadProfile(prof.id)}
                        className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        불러오기
                      </button>
                      {!prof.builtIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(prof.id)}
                          title="삭제"
                          className="rounded p-1 cursor-pointer"
                          style={{ color: 'var(--warm)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
