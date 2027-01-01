import { useSyncExternalStore } from 'react'
import { safeJsonParse } from '../utils/security.ts'
import { checkRepo, syncAll } from './github.ts'
import type { SyncConfig, SyncedMonths } from './github.ts'
import { cleanEntries, entryKey, mergeEntries, setEntry } from './model.ts'
import type { Entries } from './model.ts'

const DATA_KEY = 'jws-planner-v1'
const SYNC_KEY = 'jws-planner-sync-v1'
const PUSH_DELAY_MS = 4_000
const PULL_INTERVAL_MS = 60_000

export type SyncState = 'off' | 'pending' | 'syncing' | 'ok' | 'error'

export interface PlannerSnapshot {
  entries: Entries
  saveError: string | null
  sync: { state: SyncState; repo: string; message: string }
}

function loadEntries(): Entries {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (!raw) return {}
    const parsed = safeJsonParse<unknown>(raw)
    if (parsed === null) localStorage.setItem(`${DATA_KEY}-damaged`, raw) // 덮어쓰기 전에 원본 보관
    return cleanEntries(parsed)
  } catch {
    return {}
  }
}

function loadConfig(): SyncConfig | null {
  try {
    const raw = safeJsonParse<Partial<SyncConfig>>(localStorage.getItem(SYNC_KEY) ?? 'null')
    return raw && typeof raw.repo === 'string' && typeof raw.token === 'string'
      ? { repo: raw.repo, token: raw.token }
      : null
  } catch {
    return null
  }
}

let config = loadConfig()
let snapshot: PlannerSnapshot = {
  entries: loadEntries(),
  saveError: null,
  sync: { state: config ? 'pending' : 'off', repo: config?.repo ?? '', message: '' },
}
const listeners = new Set<() => void>()

function publish(patch: Partial<PlannerSnapshot>) {
  snapshot = { ...snapshot, ...patch }
  for (const listener of listeners) listener()
}

function publishSync(state: SyncState, message = '') {
  publish({ sync: { state, repo: config?.repo ?? '', message } })
}

function commit(entries: Entries) {
  if (entries === snapshot.entries) return
  let saveError: string | null = null
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(entries))
  } catch {
    saveError = '이 브라우저에 저장하지 못했어요. 저장 공간이나 시크릿 모드를 확인해 주세요.'
  }
  publish({ entries, saveError })
}

// ---------- 연동 ----------

let synced: SyncedMonths = new Map()
let pushTimer: number | undefined
let running = false
let runAgain = false

async function runSync(): Promise<void> {
  window.clearTimeout(pushTimer)
  if (!config) return
  if (running) {
    runAgain = true
    return
  }
  running = true
  const active = config
  const activeSynced = synced
  publishSync('syncing')
  try {
    await syncAll(
      active,
      {
        get: () => snapshot.entries,
        merge: (incoming) => commit(mergeEntries(snapshot.entries, incoming)),
      },
      activeSynced,
    )
    if (config === active) publishSync('ok')
  } catch (error) {
    if (config === active) {
      publishSync('error', error instanceof Error ? error.message : '연동하지 못했어요.')
    }
  } finally {
    running = false
  }
  if (runAgain) {
    runAgain = false
    void runSync()
  }
}

function schedulePush() {
  if (!config) return
  if (!running) publishSync('pending')
  window.clearTimeout(pushTimer)
  pushTimer = window.setTimeout(() => void runSync(), PUSH_DELAY_MS)
}

export const plannerStore = {
  set(date: string, field: string, value: unknown) {
    commit(setEntry(snapshot.entries, entryKey(date, field), value))
    schedulePush()
  },

  syncNow: () => void runSync(),

  async connect(next: SyncConfig): Promise<void> {
    await checkRepo(next)
    config = next
    synced = new Map()
    localStorage.setItem(SYNC_KEY, JSON.stringify(next))
    await runSync()
  },

  disconnect() {
    config = null
    synced = new Map()
    window.clearTimeout(pushTimer)
    localStorage.removeItem(SYNC_KEY)
    publishSync('off')
  },

  exportJson: () => JSON.stringify({ app: 'jws-planner', version: 1, entries: snapshot.entries }, null, 2),

  /** 백업을 현재 기록과 합친다. 백업 파일이 아니면 null, 맞으면 들어 있던 항목 수를 돌려준다. */
  importJson(text: string): number | null {
    const parsed = safeJsonParse<{ app?: unknown; entries?: unknown }>(text)
    if (parsed?.app !== 'jws-planner') return null
    const incoming = cleanEntries(parsed.entries)
    commit(mergeEntries(snapshot.entries, incoming))
    schedulePush()
    return Object.keys(incoming).length
  },

  /** 앱이 켜져 있는 동안 다른 탭·다른 기기의 변경을 받아온다. */
  start(): () => void {
    const onStorage = (event: StorageEvent) => {
      if (event.key === DATA_KEY && event.newValue) {
        commit(mergeEntries(snapshot.entries, cleanEntries(safeJsonParse(event.newValue))))
      }
    }
    const onVisibility = () => void runSync() // 열 때는 받아오고, 닫을 때는 바로 올린다
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void runSync()
    }, PULL_INTERVAL_MS)
    window.addEventListener('storage', onStorage)
    window.addEventListener('online', onVisibility)
    document.addEventListener('visibilitychange', onVisibility)
    void runSync()
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('online', onVisibility)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  },
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePlanner(): PlannerSnapshot {
  return useSyncExternalStore(subscribe, () => snapshot)
}
