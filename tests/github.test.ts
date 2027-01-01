import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { checkRepo, syncAll } from '../src/planner/github.ts'
import { mergeEntries, setEntry } from '../src/planner/model.ts'
import type { Entries } from '../src/planner/model.ts'

const config = { repo: 'me/planner', token: 'test' }
let files: Map<string, { sha: string; content: string }>
let counter: number
let calls: string[]
let beforePut: (() => void) | null
let isPrivate: boolean

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

beforeEach(() => {
  files = new Map()
  counter = 0
  calls = []
  beforePut = null
  isPrivate = true
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const path = String(url).replace('https://api.github.com/repos/me/planner', '')
    const method = init.method ?? 'GET'
    calls.push(`${method} ${path}`)
    if (path === '') return json(200, { private: isPrivate })
    if (path === '/contents/data') {
      if (files.size === 0) return json(404, {})
      return json(200, [...files].map(([name, { sha }]) => ({ name, sha })))
    }
    const name = path.replace('/contents/data/', '')
    if (method === 'GET') return json(200, files.get(name))
    const hook = beforePut
    beforePut = null
    hook?.()
    const body = JSON.parse(String(init.body)) as { content: string; sha?: string }
    if (files.get(name)?.sha !== body.sha) return json(409, {})
    const sha = `sha${(counter += 1)}`
    files.set(name, { sha, content: body.content })
    return json(200, { content: { sha } })
  }) as typeof fetch
})

function device(entries: Entries = {}) {
  const state = { entries }
  const synced = new Map()
  return {
    state,
    sync: () =>
      syncAll(config, {
        get: () => state.entries,
        merge: (incoming) => { state.entries = mergeEntries(state.entries, incoming) },
      }, synced),
  }
}

test('빈 저장소에서 시작해 두 기기가 같은 기록을 갖는다', async () => {
  const pc = device(setEntry({}, '2027-01-01|diary', '새해 첫 일기 🌿'))
  const phone = device(setEntry({}, '2026-12-31|memo', '마무리'))
  await pc.sync()
  await phone.sync()
  await pc.sync()
  assert.deepEqual(pc.state.entries, phone.state.entries)
  assert.equal(phone.state.entries['2027-01-01|diary'].v, '새해 첫 일기 🌿')
})

test('바뀐 것이 없으면 목록만 확인한다', async () => {
  const pc = device(setEntry({}, '2027-01-01|memo', 'a'))
  await pc.sync()
  calls = []
  await pc.sync()
  assert.deepEqual(calls, ['GET /contents/data'])
})

test('동시에 저장해도 양쪽 내용이 모두 남는다', async () => {
  const pc = device(setEntry({}, '2027-01-01|memo', 'pc'))
  await pc.sync()
  const phone = device()
  await phone.sync()
  pc.state.entries = setEntry(pc.state.entries, '2027-01-01|s09', '출근')
  phone.state.entries = setEntry(phone.state.entries, '2027-01-01|diary', '폰')
  const other = mergeEntries(pc.state.entries, {})
  beforePut = () => {
    files.set('2027-01.json', { sha: 'race', content: Buffer.from(JSON.stringify(other)).toString('base64') })
  }
  await phone.sync()
  await pc.sync()
  assert.deepEqual(pc.state.entries, phone.state.entries)
  assert.equal(pc.state.entries['2027-01-01|s09'].v, '출근')
  assert.equal(pc.state.entries['2027-01-01|diary'].v, '폰')
})

test('손상된 파일은 덮어쓰지 않는다', async () => {
  files.set('2027-01.json', { sha: 'x', content: btoa('{broken') })
  await assert.rejects(device(setEntry({}, '2027-01-01|memo', 'a')).sync(), /손상/)
  assert.equal(files.get('2027-01.json')?.sha, 'x')
})

test('공개 저장소는 거부한다', async () => {
  await checkRepo(config)
  isPrivate = false
  await assert.rejects(checkRepo(config), /비공개/)
})
