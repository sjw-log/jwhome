/**
 * 플래너·일기 데이터 모델.
 *
 * 모든 값은 `날짜|항목` 키 하나에 `{ v: 값, t: 수정시각 }`으로 저장한다.
 * 두 기기의 기록을 합칠 때 항목별로 더 최근 값을 고르면 되므로,
 * PC에서 일정을 쓰고 휴대폰에서 일기를 써도 서로 덮어쓰지 않는다.
 */
export interface PlannerTask {
  id: string
  text: string
  done: boolean
  star: boolean
  /** 이전 날짜에서 가져온 업무일 때 최초 업무의 id */
  src?: string
}

export interface DiaryAnswer {
  question: string
  answer: string
}

export interface Entry {
  v: unknown
  t: number
}

export type Entries = Record<string, Entry>

const KEY_PATTERN = /^(\d{4}-\d{2}-\d{2})\|(tasks|memo|diary|energy|question|s(?:[01]\d|2[0-3]))$/
const CARRY_LOOKBACK_DAYS = 14

export function entryKey(date: string, field: string): string {
  return `${date}|${field}`
}

export function hourField(hour: number): string {
  return `s${String(hour).padStart(2, '0')}`
}

export function newTaskId(): string {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

// ---------- 날짜 ----------

export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function shiftDate(key: string, days: number): string {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function isDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateKey(parseDateKey(value)) === value
}

// ---------- 검증 · 병합 ----------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function cleanValue(field: string, value: unknown): unknown {
  if (field === 'tasks') {
    if (!Array.isArray(value)) return undefined
    return value.filter(isRecord).flatMap((task): PlannerTask[] => {
      if (typeof task.id !== 'string' || typeof task.text !== 'string') return []
      return [
        {
          id: task.id,
          text: task.text,
          done: task.done === true,
          star: task.star === true,
          ...(typeof task.src === 'string' ? { src: task.src } : {}),
        },
      ]
    })
  }
  if (field === 'energy') {
    if (value === null) return null
    return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 10 ? value : undefined
  }
  if (field === 'question') {
    if (!isRecord(value)) return undefined
    if (typeof value.question !== 'string' || typeof value.answer !== 'string') return undefined
    return { question: value.question, answer: value.answer }
  }
  return typeof value === 'string' ? value : undefined
}

/** 외부(저장소·백업 파일)에서 온 데이터 중 형식이 맞는 항목만 남긴다. */
export function cleanEntries(raw: unknown): Entries {
  const result: Entries = {}
  if (!isRecord(raw)) return result
  for (const [key, entry] of Object.entries(raw)) {
    const match = KEY_PATTERN.exec(key)
    if (!match || !isDateKey(match[1]) || !isRecord(entry)) continue
    if (typeof entry.t !== 'number' || !Number.isFinite(entry.t)) continue
    const v = cleanValue(match[2], entry.v)
    if (v !== undefined) result[key] = { v, t: entry.t }
  }
  return result
}

function isNewer(a: Entry, b: Entry): boolean {
  if (a.t !== b.t) return a.t > b.t
  return JSON.stringify(a.v) > JSON.stringify(b.v)
}

export function mergeEntries(base: Entries, incoming: Entries): Entries {
  let merged = base
  for (const [key, entry] of Object.entries(incoming)) {
    const current = base[key]
    if (current && !isNewer(entry, current)) continue
    if (merged === base) merged = { ...base }
    merged[key] = entry
  }
  return merged
}

export function setEntry(entries: Entries, key: string, v: unknown, now = Date.now()): Entries {
  const previous = entries[key]
  // 기기 시계가 조금 어긋나 있어도 방금 한 수정이 항상 이전 값보다 최신이 되게 한다.
  return { ...entries, [key]: { v, t: previous ? Math.max(now, previous.t + 1) : now } }
}

export function monthEntries(entries: Entries, month: string): Entries {
  return Object.fromEntries(
    Object.entries(entries)
      .filter(([key]) => key.startsWith(`${month}-`))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  )
}

// ---------- 읽기 ----------

export function getTasks(entries: Entries, date: string): PlannerTask[] {
  return (entries[entryKey(date, 'tasks')]?.v as PlannerTask[] | undefined) ?? []
}

export function getText(entries: Entries, date: string, field: string): string {
  return (entries[entryKey(date, field)]?.v as string | undefined) ?? ''
}

export function getEnergy(entries: Entries, date: string): number | null {
  return (entries[entryKey(date, 'energy')]?.v as number | null | undefined) ?? null
}

export function getAnswer(entries: Entries, date: string): DiaryAnswer | null {
  return (entries[entryKey(date, 'question')]?.v as DiaryAnswer | undefined) ?? null
}

export function hasPlan(entries: Entries, date: string): boolean {
  if (getTasks(entries, date).some((task) => task.text.trim())) return true
  if (getText(entries, date, 'memo').trim()) return true
  return Array.from({ length: 24 }, (_, hour) => hourField(hour)).some((field) =>
    getText(entries, date, field).trim(),
  )
}

export function hasDiary(entries: Entries, date: string): boolean {
  return Boolean(
    getText(entries, date, 'diary').trim() ||
      getEnergy(entries, date) !== null ||
      getAnswer(entries, date)?.answer.trim(),
  )
}

export function diaryDates(entries: Entries): string[] {
  const dates = new Set(Object.keys(entries).map((key) => key.slice(0, 10)))
  return [...dates].filter((date) => hasDiary(entries, date)).sort().reverse()
}

// ---------- 업무 목록 ----------

/** 가장 최근에 업무를 적은 날(최대 2주 전)에서 아직 가져오지 않은 미완료 업무를 찾는다. */
export function findCarryOver(
  entries: Entries,
  date: string,
): { date: string; tasks: PlannerTask[] } | null {
  const taken = new Set(getTasks(entries, date).map((task) => task.src))
  for (let back = 1; back <= CARRY_LOOKBACK_DAYS; back += 1) {
    const from = shiftDate(date, -back)
    const written = getTasks(entries, from).filter((task) => task.text.trim())
    if (written.length === 0) continue
    const tasks = written.filter((task) => !task.done && !taken.has(task.src ?? task.id))
    return tasks.length > 0 ? { date: from, tasks } : null
  }
  return null
}

export function carryOver(current: PlannerTask[], incoming: PlannerTask[]): PlannerTask[] {
  return [
    ...current.filter((task) => task.text.trim()),
    ...incoming.map((task) => ({
      id: newTaskId(),
      text: task.text,
      done: false,
      star: task.star,
      src: task.src ?? task.id,
    })),
  ]
}

/** 붙여넣은 한 줄에서 글머리표·체크박스·별표를 읽어낸다. */
export function parseTaskLine(line: string): Pick<PlannerTask, 'text' | 'done' | 'star'> {
  let text = line.trim().replace(/^(?:[-*•·]\s+|\d+[.)]\s+)/, '')
  let done = false
  const box = /^(?:\[( |x|X)?\]|([☐☑✅✔]))\s*/.exec(text)
  if (box) {
    done = box[1]?.toLowerCase() === 'x' || (box[2] !== undefined && box[2] !== '☐')
    text = text.slice(box[0].length)
  }
  const star = /^[★⭐]\s*/u.exec(text)
  if (star) text = text.slice(star[0].length)
  return { text, done, star: star !== null }
}

export function formatTasks(tasks: PlannerTask[]): string {
  return tasks
    .filter((task) => task.text.trim())
    .map((task) => `${task.done ? '☑' : '☐'} ${task.star ? '★ ' : ''}${task.text}`)
    .join('\n')
}

/**
 * 줄바꿈이 들어온 업무를 여러 업무로 나눈다. 엔터와 여러 줄 붙여넣기가 모두 이 경로를 탄다.
 * (키 이벤트 대신 입력된 글자를 보기 때문에 한글 조합 중 엔터와 휴대폰 키보드에서도 동작한다.)
 */
export function splitTask(
  tasks: PlannerTask[],
  id: string,
  value: string,
  caret: number,
): { tasks: PlannerTask[]; focus: { id: string; caret: number } } {
  const index = tasks.findIndex((task) => task.id === id)
  const lines = value.replace(/\r/g, '').split('\n')
  const caretLine = value.slice(0, caret).split('\n').length - 1
  const caretColumn = caret - (value.lastIndexOf('\n', caret - 1) + 1)

  const isEnter = lines.length === 2 && value.length <= tasks[index].text.length + 1
  if (isEnter) {
    // 엔터 한 번: 커서 위치에서 나누고 완료·별표는 글이 남은 쪽에 둔다.
    const next: PlannerTask = { id: newTaskId(), text: lines[1], done: false, star: false }
    const keepsState = lines[0].trim() !== '' || lines[1].trim() === ''
    const first = { ...tasks[index], text: lines[0] }
    const pair = keepsState
      ? [first, next]
      : [{ ...first, done: false, star: false }, { ...next, done: first.done, star: first.star }]
    return {
      tasks: [...tasks.slice(0, index), ...pair, ...tasks.slice(index + 1)],
      focus: { id: pair[caretLine].id, caret: caretColumn },
    }
  }

  const rows = lines.flatMap((line, lineIndex): PlannerTask[] => {
    const parsed = parseTaskLine(line)
    if (!parsed.text) return []
    if (lineIndex > 0) return [{ id: newTaskId(), ...parsed }]
    const base = tasks[index]
    return [{ ...base, ...parsed, done: base.done || parsed.done, star: base.star || parsed.star }]
  })
  if (rows.length === 0) rows.push({ ...tasks[index], text: '' })
  const last = rows[rows.length - 1]
  return {
    tasks: [...tasks.slice(0, index), ...rows, ...tasks.slice(index + 1)],
    focus: { id: last.id, caret: last.text.length },
  }
}

export function moveTask(tasks: PlannerTask[], id: string, toIndex: number): PlannerTask[] {
  const from = tasks.findIndex((task) => task.id === id)
  if (from < 0) return tasks
  const rest = tasks.filter((task) => task.id !== id)
  // toIndex는 옮기기 전 목록에서의 '끼워 넣을 틈' 위치다.
  const target = Math.max(0, Math.min(rest.length, toIndex > from ? toIndex - 1 : toIndex))
  if (target === from) return tasks
  return [...rest.slice(0, target), tasks[from], ...rest.slice(target)]
}
