import { cleanEntries, monthEntries } from './model.ts'
import type { Entries } from './model.ts'

/**
 * 사용자의 '비공개' GitHub 저장소를 기기 간 공용 저장소로 쓴다.
 * 한 달치가 `data/2027-01.json` 파일 하나이며, 커밋 기록이 그대로 변경 이력이 된다.
 */
export interface SyncConfig {
  repo: string
  token: string
}

export interface SyncTarget {
  get: () => Entries
  merge: (incoming: Entries) => void
}

/** 마지막으로 맞춰진 상태. 바뀐 달만 주고받기 위해 기억한다. */
export type SyncedMonths = Map<string, { sha: string; body: string }>

export class SyncError extends Error {
  readonly retry: boolean

  constructor(message: string, retry = false) {
    super(message)
    this.retry = retry
  }
}

const MAX_ATTEMPTS = 3

async function request(
  config: SyncConfig,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`https://api.github.com/repos/${config.repo}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    })
  } catch {
    throw new SyncError('인터넷 연결을 확인해 주세요. 기록은 이 기기에 저장되어 있어요.')
  }
  if (response.status === 401) {
    throw new SyncError('연동 키가 만료되었거나 올바르지 않아요. 새 키로 다시 연결해 주세요.')
  }
  if (response.status === 403 || response.status === 429) {
    throw new SyncError('저장소에 쓸 권한이 없거나 요청이 너무 많아요. 키의 권한을 확인해 주세요.')
  }
  return response
}

export async function checkRepo(config: SyncConfig): Promise<void> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(config.repo)) {
    throw new SyncError('저장소는 "아이디/저장소이름" 형식으로 적어 주세요.')
  }
  const response = await request(config, '')
  if (!response.ok) {
    throw new SyncError('저장소를 찾을 수 없어요. 이름과 키의 저장소 선택을 확인해 주세요.')
  }
  const info = (await response.json()) as { private?: boolean }
  if (info.private !== true) {
    throw new SyncError('공개 저장소예요. 일기가 공개되지 않도록 비공개(Private) 저장소만 연결할 수 있어요.')
  }
}

function encode(text: string): string {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function decode(base64: string): string {
  const binary = atob(base64.replace(/\s/g, ''))
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
}

function serialize(entries: Entries, month: string): string {
  return JSON.stringify(monthEntries(entries, month), null, 1)
}

async function listMonths(config: SyncConfig): Promise<Map<string, string>> {
  const response = await request(config, '/contents/data')
  if (response.status === 404) return new Map() // 아직 아무것도 올리지 않은 저장소
  if (!response.ok) throw new SyncError('저장소를 읽지 못했어요. 잠시 후 다시 시도할게요.')
  const files = (await response.json()) as { name: string; sha: string }[]
  return new Map(
    files.flatMap(({ name, sha }) => {
      const match = /^(\d{4}-\d{2})\.json$/.exec(name)
      return match ? [[match[1], sha] as const] : []
    }),
  )
}

async function readMonth(config: SyncConfig, month: string): Promise<{ sha: string; entries: Entries }> {
  const response = await request(config, `/contents/data/${month}.json`)
  if (!response.ok) throw new SyncError('저장소를 읽지 못했어요. 잠시 후 다시 시도할게요.')
  const file = (await response.json()) as { sha: string; content: string }
  try {
    return { sha: file.sha, entries: cleanEntries(JSON.parse(decode(file.content))) }
  } catch {
    // 읽을 수 없는 파일을 덮어쓰면 기록을 잃으므로 멈춘다.
    throw new SyncError(`저장소의 ${month}.json 파일이 손상되어 연동을 멈췄어요.`)
  }
}

async function writeMonth(
  config: SyncConfig,
  month: string,
  body: string,
  sha: string | undefined,
): Promise<string> {
  const response = await request(config, `/contents/data/${month}.json`, {
    method: 'PUT',
    body: JSON.stringify({ message: `planner: ${month}`, content: encode(body), sha }),
  })
  if (response.status === 409 || response.status === 422) {
    throw new SyncError('다른 기기와 동시에 저장되어 다시 맞추는 중이에요.', true)
  }
  if (!response.ok) throw new SyncError('저장소에 저장하지 못했어요. 키의 쓰기 권한을 확인해 주세요.')
  const result = (await response.json()) as { content: { sha: string } }
  return result.content.sha
}

async function syncOnce(config: SyncConfig, target: SyncTarget, synced: SyncedMonths): Promise<void> {
  const remoteShas = await listMonths(config)
  const months = new Set([
    ...remoteShas.keys(),
    ...Object.keys(target.get()).map((key) => key.slice(0, 7)),
  ])

  for (const month of [...months].sort().reverse()) {
    let sha = remoteShas.get(month)
    const known = synced.get(month)
    let remoteBody = ''
    if (sha && known?.sha === sha) {
      remoteBody = known.body
    } else if (sha) {
      const remote = await readMonth(config, month)
      sha = remote.sha
      remoteBody = serialize(remote.entries, month)
      target.merge(monthEntries(remote.entries, month))
    }
    const body = serialize(target.get(), month)
    if (body !== remoteBody) sha = await writeMonth(config, month, body, sha)
    if (sha) synced.set(month, { sha, body })
  }
}

export async function syncAll(
  config: SyncConfig,
  target: SyncTarget,
  synced: SyncedMonths,
): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await syncOnce(config, target, synced)
    } catch (error) {
      if (!(error instanceof SyncError) || !error.retry || attempt >= MAX_ATTEMPTS) throw error
      synced.clear()
    }
  }
}
