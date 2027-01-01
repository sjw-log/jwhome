import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  carryOver, cleanEntries, findCarryOver, formatTasks, getTasks, mergeEntries, moveTask,
  parseTaskLine, setEntry, shiftDate, splitTask,
} from '../src/planner/model.ts'
import type { PlannerTask } from '../src/planner/model.ts'

const task = (id: string, text: string, extra: Partial<PlannerTask> = {}): PlannerTask => ({
  id, text, done: false, star: false, ...extra,
})

test('날짜 이동은 연말·윤년을 넘어간다', () => {
  assert.equal(shiftDate('2026-12-31', 1), '2027-01-01')
  assert.equal(shiftDate('2028-03-01', -1), '2028-02-29')
})

test('엔터는 커서 위치에서 업무를 나눈다', () => {
  const end = splitTask([task('a', '가나')], 'a', '가나\n', 3)
  assert.deepEqual(end.tasks.map((t) => t.text), ['가나', ''])
  assert.deepEqual(end.focus, { id: end.tasks[1].id, caret: 0 })
  const middle = splitTask([task('a', '가나', { star: true })], 'a', '가\n나', 2)
  assert.deepEqual(middle.tasks.map((t) => [t.text, t.star]), [['가', true], ['나', false]])
  const start = splitTask([task('a', '가나', { star: true })], 'a', '\n가나', 1)
  assert.deepEqual(start.tasks.map((t) => [t.text, t.star]), [['', false], ['가나', true]])
})

test('여러 줄 붙여넣기는 빈 줄과 기호를 정리하고 커서를 끝에 둔다', () => {
  const value = '- [ ] 하나\r\n\n☑ ★ 둘\n3) 셋'
  const result = splitTask([task('a', ''), task('b', '뒤')], 'a', value, value.length)
  assert.deepEqual(
    result.tasks.map((t) => [t.text, t.done, t.star]),
    [['하나', false, false], ['둘', true, true], ['셋', false, false], ['뒤', false, false]],
  )
  assert.equal(result.focus.id, result.tasks[2].id)
})

test('두 줄만 붙여넣어도 기호를 정리한다', () => {
  const result = splitTask([task('a', '')], 'a', '☑ 하나\n☐ 둘', 9)
  assert.deepEqual(result.tasks.map((t) => [t.text, t.done]), [['하나', true], ['둘', false]])
})

test('복사한 목록을 다시 붙여넣으면 같은 상태가 된다', () => {
  const tasks = [task('a', '하나', { done: true }), task('b', '둘', { star: true })]
  assert.deepEqual(formatTasks(tasks).split('\n').map(parseTaskLine), [
    { text: '하나', done: true, star: false },
    { text: '둘', done: false, star: true },
  ])
})

test('순서 변경은 끼워 넣을 틈 기준으로 움직인다', () => {
  const tasks = ['a', 'b', 'c'].map((id) => task(id, id))
  const order = (id: string, to: number) => moveTask(tasks, id, to).map((t) => t.id).join('')
  assert.equal(order('a', 3), 'bca')
  assert.equal(order('c', 0), 'cab')
  assert.equal(order('a', 1), 'abc')
  assert.equal(order('b', 2), 'abc')
})

test('미완료 업무는 한 번만 가져오고 며칠 쉬어도 찾는다', () => {
  let entries = setEntry({}, '2027-01-01|tasks', [task('a', '남음'), task('b', '끝', { done: true })])
  const found = findCarryOver(entries, '2027-01-04')
  assert.equal(found?.date, '2027-01-01')
  assert.deepEqual(found?.tasks.map((t) => t.id), ['a'])
  entries = setEntry(entries, '2027-01-04|tasks', carryOver([], found!.tasks))
  assert.equal(findCarryOver(entries, '2027-01-04'), null)
  const next = findCarryOver(entries, '2027-01-05')
  assert.equal(carryOver([], next!.tasks)[0].src, 'a')
  assert.equal(getTasks(entries, '2027-01-01').length, 2)
})

test('병합은 순서와 무관하게 항목별 최신 값을 남긴다', () => {
  const a = { '2027-01-01|memo': { v: '옛', t: 1 }, '2027-01-01|diary': { v: '일기', t: 5 } }
  const b = { '2027-01-01|memo': { v: '새', t: 2 }, '2027-01-01|s09': { v: '출근', t: 1 } }
  assert.deepEqual(mergeEntries(a, b), mergeEntries(b, a))
  assert.equal(mergeEntries(a, b)['2027-01-01|memo'].v, '새')
  assert.equal(mergeEntries(a, a), a)
})

test('시계가 느린 기기의 수정도 최신이 된다', () => {
  const entries = { '2027-01-01|memo': { v: '옛', t: 1000 } }
  assert.equal(setEntry(entries, '2027-01-01|memo', '새', 500)['2027-01-01|memo'].t, 1001)
})

test('형식이 잘못된 외부 데이터는 버린다', () => {
  assert.deepEqual(
    Object.keys(cleanEntries({
      '2027-01-01|memo': { v: 'ok', t: 1 },
      '2027-02-31|memo': { v: 'x', t: 1 },
      '2027-01-01|s24': { v: 'x', t: 1 },
      '2027-01-01|energy': { v: 99, t: 1 },
      '2027-01-01|diary': { v: {}, t: 1 },
      '2027-01-02|memo': { v: 'x' },
    })),
    ['2027-01-01|memo'],
  )
})
