import { useEffect, useState } from 'react'
import { sfx } from '../fx/sound'
import { type Answer, type Case, contradiction, makeCase, MAX_QUESTIONS, MERCHANTS, questionText, speech, testify, TIME_LIMIT } from '../minigames/merchants'
import type { Scores } from '../minigames/scores'

const SKIN = ['#d9a273', '#e8b48c', '#c98d62']
const COAT = ['#7a2f2a', '#2e5a3c', '#46346e']

/** 商人の似顔絵。ghost なら、正体を現した幽霊になる */
function MerchantArt({ id, ghost }: { id: number; ghost: boolean }) {
  const line = { stroke: '#1a120c', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
  return (
    <svg viewBox="0 0 100 100" className="merchant-art" aria-hidden>
      <path d="M8 100q4-30 42-30t42 30z" fill={ghost ? '#7fdfea' : COAT[id]} {...line} />
      <circle cx="50" cy="48" r="25" fill={ghost ? '#dffaff' : SKIN[id]} {...line} />
      {id === 0 && (
        <>
          <path d="M24 40Q26 16 50 16t26 24z" fill={ghost ? '#9fe9f2' : '#c0392b'} {...line} />
          <path d="M28 34 74 50" fill="none" {...line} />
          <ellipse cx="60" cy="48" rx="8" ry="7" fill="#1a120c" />
          <path d="M40 66q10 5 20 0" fill="none" {...line} />
        </>
      )}
      {id === 1 && (
        <>
          <path d="M26 50q2 40 24 40t24-40q-10 10-24 9t-24-9z" fill={ghost ? '#9fe9f2' : '#c4501c'} {...line} />
          <path d="M26 38q24-22 48 0-6-20-24-20T26 38z" fill={ghost ? '#bff2f8' : '#8a3413'} {...line} />
          <path d="M43 68q7 5 14 0" fill="none" {...line} />
        </>
      )}
      {id === 2 && (
        <>
          <path d="M10 36Q28 10 50 12t40 24Q70 28 50 30T10 36z" fill={ghost ? '#9fe9f2' : '#22202c'} {...line} />
          <path d="M46 22h8M50 18v8" stroke="#f0d080" strokeWidth="3" strokeLinecap="round" />
          <path d="M34 63q8-6 16 0 8-6 16 0-8 6-16 2-8 4-16-2z" fill="#1a120c" />
        </>
      )}
      <circle cx="40" cy="48" r={ghost ? 5 : 3} fill="#1a120c" />
      {id !== 0 && <circle cx="60" cy="48" r={ghost ? 5 : 3} fill="#1a120c" />}
      {ghost && <path d="M45 72q0 18 9 16 5-2 1-16z" fill="#ff7a94" {...line} />}
    </svg>
  )
}

interface Round {
  puzzle: Case
  answers: Answer[]
  /** 告発の結果。まだなら null */
  end: 'right' | 'wrong' | 'late' | null
  picked: number | null
}
const newRound = (): Round => ({ puzzle: makeCase(Math.random), answers: [], end: null, picked: null })

/** 残り時間。0になったら onOut を呼ぶ */
function Hourglass({ onOut }: { onOut: () => void }) {
  const [left, setLeft] = useState(TIME_LIMIT)
  useEffect(() => {
    const until = performance.now() + TIME_LIMIT
    const timer = setInterval(() => setLeft(Math.max(0, until - performance.now())), 200)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (left === 0) onOut()
  }, [left])
  return (
    <div role="timer" className="merchant-timer" data-hurry={left < 15_000 || undefined}>
      <span style={{ width: `${(left / TIME_LIMIT) * 100}%` }} />
      <b>残り {Math.ceil(left / 1000)}秒</b>
    </div>
  )
}

export function MerchantGame({ best, onRecord }: { best: number; onRecord: (now: Partial<Scores>) => void }) {
  const [round, setRound] = useState<Round | null>(null)
  const [streak, setStreak] = useState(0)

  if (!round) {
    return (
      <div className="dive-lobby">
        <div className="flex justify-center gap-2">
          {MERCHANTS.map(({ letter }, id) => (
            <div key={letter} className="w-20">
              <MerchantArt id={id} ghost={false} />
            </div>
          ))}
        </div>
        <h3 className="mt-2 font-display text-xl font-bold">嘘つき海賊商人を見抜け！</h3>
        <p className="text-sm font-bold">この中に1人、幽霊が化けた偽物がいる</p>
        <p className="mt-2 text-sm leading-6">
          偽物は<b className="text-lamp">必ず嘘</b>をつき、残りの2人は<b className="text-lamp">必ず本当</b>のことを言います。
          <br />
          質問は{MAX_QUESTIONS}回まで、制限時間は60秒。証言を読み比べて、嘘つきを告発しよう。
          <br />
          黙った商人は、嘘も本当も言っていません。
        </p>
        <button type="button" onClick={() => setRound(newRound())} className="ghost-start mt-4">
          推理をはじめる
        </button>
      </div>
    )
  }

  const { puzzle, answers, end, picked } = round
  const asked = answers.length
  const ask = (question: Case['questions'][number]) => {
    sfx.click()
    setRound({ ...round, answers: [...answers, testify(puzzle, question, answers, streak, Math.random)] })
  }
  const finish = (choice: number | null) => {
    const right = choice === puzzle.liar
    setRound({ ...round, picked: choice, end: choice === null ? 'late' : right ? 'right' : 'wrong' })
    if (!right) return sfx.buzzer()
    sfx.fanfare(false)
    setStreak(streak + 1)
    onRecord({ sleuth: streak + 1 })
  }
  const liar = MERCHANTS[puzzle.liar].letter

  return (
    <div className="merchant-table">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold whitespace-nowrap">🔥 {streak}連勝</span>
        {end ? <span className="flex-1" /> : <Hourglass key={`${puzzle.liar}-${streak}`} onOut={() => finish(null)} />}
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {MERCHANTS.map(({ letter, name }, id) => {
          const exposed = end !== null && id === puzzle.liar
          return (
            <div key={letter} className="merchant-card" data-liar={exposed || undefined} data-picked={(end && picked === id) || undefined}>
              <MerchantArt id={id} ghost={exposed} />
              <p className="text-center text-xs leading-4 font-bold">
                <span className="text-lg text-lamp">{letter}</span>
                <br />
                {exposed ? '👻 嘘つき！' : <span className="merchant-name">{name}</span>}
              </p>
              {!end && (
                <button type="button" onClick={() => finish(id)} aria-label={`${letter}を告発する。こいつが嘘つきだ！`} className="merchant-accuse">
                  👉 こいつが
                  <br />
                  嘘つきだ！
                </button>
              )}
            </div>
          )
        })}
      </div>

      {end && (
        <div role="status" className="merchant-verdict" data-end={end}>
          <p className="font-display text-xl font-bold">
            {end === 'right' ? `お見事！ ${liar}が幽霊だ！` : end === 'late' ? `時間切れ！ 幽霊は${liar}だった……` : `はずれ！ 幽霊は${liar}だった……`}
          </p>
          <ul className="mt-1 text-xs leading-5 sm:text-sm">
            {MERCHANTS.map(({ letter }, id) => {
              const found = id !== puzzle.liar && contradiction(answers, id)
              return (
                found && (
                  <li key={letter}>
                    {letter}が嘘つきだとすると、{found.speakers.map((speaker) => `${MERCHANTS[speaker].letter}「${speech(found.answer.testimonies[speaker], speaker, found.answer.question)}」`).join('と')}のつじつまが合わない。
                  </li>
                )
              )
            })}
          </ul>
          <button
            type="button"
            onClick={() => {
              if (end !== 'right') setStreak(0)
              setRound(newRound())
            }}
            className="ghost-start mt-3"
          >
            {end === 'right' ? '次の商人たちへ' : 'もう一度挑む'}
          </button>
          {end !== 'right' && (
            <p className="mt-1 text-xs">
              今回は{streak}連勝（最高 {Math.max(best, streak)}連勝）
            </p>
          )}
        </div>
      )}

      <div className="merchant-talks">
        {answers.map(({ question, testimonies }) => (
          <section key={question} className="merchant-talk">
            <h4 className="text-sm font-bold text-lamp">Q. {questionText(question, puzzle.subject)}</h4>
            <dl>
              {testimonies.map((testimony, speaker) => (
                <div key={speaker} data-silent={testimony.kind === 'silent' || undefined}>
                  <dt>{MERCHANTS[speaker].letter}</dt>
                  <dd>{speech(testimony, speaker, question)}</dd>
                </div>
            ))}
          </dl>
        </section>
      ))}
      </div>

      {!end && (
        <>
          <p className="mt-3 text-sm font-bold">{asked < MAX_QUESTIONS ? `質問する（あと${MAX_QUESTIONS - asked}回）` : '質問は終わり。嘘つきを指差そう！'}</p>
          {asked < MAX_QUESTIONS && (
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              {puzzle.questions
                .filter((question) => !answers.some((answer) => answer.question === question))
                .map((question) => (
                  <button key={question} type="button" onClick={() => ask(question)} className="merchant-ask">
                    💬 {questionText(question, puzzle.subject)}
                  </button>
                ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
