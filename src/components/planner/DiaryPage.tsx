import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { diaryDates, getAnswer, getEnergy, getText, parseDateKey } from '../../planner/model'
import type { Entries } from '../../planner/model'
import { plannerStore } from '../../planner/store'
import { GrowingTextarea } from './GrowingTextarea'

interface DiaryPageProps {
  date: string
  entries: Entries
  onSelectDate: (date: string) => void
}

const PAGE_SIZE = 20
const ENERGY_LEVELS = Array.from({ length: 10 }, (_, index) => index + 1)
const QUESTIONS = [
  '오늘 좋았던 순간 하나는?',
  '오늘 나를 위해 한 일은?',
  '오늘 조금이라도 나아간 일은?',
  '오늘 가장 많이 한 생각은?',
  '오늘 고마웠던 사람이나 일은?',
  '오늘 새로 알게 된 것은?',
  '오늘 힘들었던 일, 지금은 어때?',
  '내일의 나에게 한마디 한다면?',
  '오늘 하루에 제목을 붙인다면?',
  '요즘 기대되는 일은?',
]

function questionFor(date: string): string {
  const dayNumber = Math.round(parseDateKey(date).getTime() / 86_400_000)
  return QUESTIONS[dayNumber % QUESTIONS.length]
}

function formatDay(date: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(parseDateKey(date))
}

export function DiaryPage({ date, entries, onSelectDate }: DiaryPageProps) {
  const [limit, setLimit] = useState(PAGE_SIZE)
  const energy = getEnergy(entries, date)
  const saved = getAnswer(entries, date)
  const question = saved?.question ?? questionFor(date)
  const answer = saved?.answer ?? ''
  const dates = diaryDates(entries)

  const nextQuestion = () => {
    const next = QUESTIONS[(QUESTIONS.indexOf(question) + 1) % QUESTIONS.length]
    plannerStore.set(date, 'question', { question: next, answer })
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[3fr_1fr]">
      <section aria-labelledby="diary-title" className="planner-card space-y-5 p-4 sm:p-6">
        <h2 id="diary-title" className="text-lg font-bold">
          {formatDay(date)}
        </h2>

        <div>
          <div className="mb-2 flex items-baseline justify-between text-sm font-semibold">
            <span id="energy-label">오늘의 에너지</span>
            <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {energy === null ? '아직 선택 안 함' : `${energy} / 10`}
            </span>
          </div>
          <div role="group" aria-labelledby="energy-label" className="grid grid-cols-10 gap-1">
            {ENERGY_LEVELS.map((level) => {
              const filled = energy !== null && level <= energy
              return (
                <button
                  key={level}
                  type="button"
                  aria-label={`에너지 ${level}점`}
                  aria-pressed={energy === level}
                  onClick={() => plannerStore.set(date, 'energy', energy === level ? null : level)}
                  className="planner-focus h-9 cursor-pointer rounded-lg text-xs font-semibold tabular-nums transition"
                  style={{
                    backgroundColor: filled ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: filled ? 'var(--accent-text)' : 'var(--text-muted)',
                  }}
                >
                  {level}
                </button>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl p-3.5" style={{ backgroundColor: 'var(--bg-input)' }}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
              {question}
            </span>
            <button
              type="button"
              onClick={nextQuestion}
              disabled={answer.trim() !== ''}
              className="planner-chip"
            >
              <RefreshCw className="h-3.5 w-3.5" /> 다른 질문
            </button>
          </div>
          <GrowingTextarea
            aria-label={question}
            value={answer}
            placeholder="한 줄이면 충분해요. 건너뛰어도 괜찮아요."
            onChange={(e) => plannerStore.set(date, 'question', { question, answer: e.target.value })}
            className="mt-1.5"
          />
        </div>

        <GrowingTextarea
          aria-label="일기"
          value={getText(entries, date, 'diary')}
          placeholder="오늘 있었던 일과 생각을 자유롭게 적어보세요."
          onChange={(e) => plannerStore.set(date, 'diary', e.target.value)}
          className="min-h-64"
          style={{ lineHeight: '1.75rem' }}
        />
      </section>

      <section aria-labelledby="past-title" className="planner-card p-4">
        <h2 id="past-title" className="mb-2 text-base font-bold">
          지난 일기
        </h2>
        {dates.length === 0 ? (
          <p className="py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
            일기를 쓰면 여기에 날짜별로 모여요.
          </p>
        ) : (
          <ul className="desk-scrollbar max-h-[32rem] space-y-1 overflow-y-auto">
            {dates.slice(0, limit).map((day) => {
              const dayEnergy = getEnergy(entries, day)
              const preview = getText(entries, day, 'diary').trim() || getAnswer(entries, day)?.answer.trim()
              return (
                <li key={day}>
                  <button
                    type="button"
                    onClick={() => onSelectDate(day)}
                    aria-current={day === date ? 'true' : undefined}
                    className="planner-focus w-full cursor-pointer rounded-xl px-3 py-2 text-left"
                    style={{ backgroundColor: day === date ? 'var(--accent-soft)' : 'transparent' }}
                  >
                    <span className="flex justify-between gap-2 text-xs font-semibold">
                      {formatDay(day)}
                      {dayEnergy !== null && (
                        <span className="shrink-0 tabular-nums" style={{ color: 'var(--accent)' }}>
                          {dayEnergy}점
                        </span>
                      )}
                    </span>
                    {preview && (
                      <span className="mt-0.5 block truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                        {preview}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {dates.length > limit && (
          <button type="button" className="planner-chip mt-2 w-full" onClick={() => setLimit((prev) => prev + PAGE_SIZE)}>
            더 보기
          </button>
        )}
      </section>
    </div>
  )
}
