import { useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'
import { errorOf, fakeCount, FIRST_TARGET, GIVE_UP, nextTarget, planPranks, type Prank, type PrankKind, type Rank, rankOf, SUCCESS, VISIBLE } from '../minigames/chicken'
import type { Scores } from '../minigames/scores'

const seconds = (ms: number) => (ms / 1000).toFixed(2)
/** 1/100秒の誤差を「+0.12」のように書く */
const signed = (error: number) => `${error > 0 ? '+' : error < 0 ? '−' : '±'}${(Math.abs(error) / 100).toFixed(2)}`

const PRANK_SOUNDS: Record<PrankKind, (prank: Prank) => void> = {
  fake: () => sfx.click(),
  now: () => sfx.imada(),
  cat: () => sfx.meow(),
  ghost: () => sfx.summon(0),
  quake: () => sfx.sink(0),
  ticks: ({ rate }) => sfx.ticks(1 / rate),
}

const RANK_SOUNDS: Record<Rank['id'], () => void> = {
  SSS: () => {
    sfx.fanfare(true)
    for (let i = 0; i < 6; i++) sfx.sparkle(0.2 + i * 0.22)
  },
  S: () => sfx.fanfare(false),
  A: () => sfx.coin(0),
  B: () => sfx.trick(0),
  C: () => sfx.honk(),
  D: () => sfx.defeat(),
}

function BlackCat() {
  return (
    <svg viewBox="0 0 120 80" className="chicken-cat" aria-hidden>
      <path d="M22 44C6 40 4 18 12 8" fill="none" stroke="#0a0a10" strokeWidth="7" strokeLinecap="round" />
      <path d="M20 38q32-12 58 0l4-20 9 9h10l9-9 3 24q-3 12-19 12l-6 2-3 20h-8l-2-17H46l-9 17h-9l4-20q-13-5-12-18z" fill="#0a0a10" stroke="#8b93b8" strokeWidth="1.500" strokeLinejoin="round" />
      <path d="M92 36h.01M104 36h.01" stroke="#ffe27a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

function CutInGhost() {
  return (
    <svg viewBox="0 0 100 110" className="chicken-ghost" aria-hidden>
      <path d="M12 104V48C12 20 28 6 50 6s38 14 38 42v56l-13-11-12 11-13-11-13 11-12-11z" fill="#eafcff" stroke="#6fd3e6" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="36" cy="44" rx="6" ry="9" fill="#142030" />
      <ellipse cx="64" cy="44" rx="6" ry="9" fill="#142030" />
      <path d="M34 64q16 24 32 0z" fill="#8c1f3a" />
      <path d="M46 72h8v14q-4 6-8 0z" fill="#ff7a94" />
    </svg>
  )
}

/** 計測中の画面。止めた時間を onStop に渡す */
function Race({ target, onStop }: { target: number; onStop: (elapsed: number) => void }) {
  const [now, setNow] = useState(0)
  const [pranks] = useState(() => planPranks(target, Math.random))
  const startedAt = useRef(0)
  const done = useRef(false)

  const stop = (at: number) => {
    const elapsed = at - startedAt.current
    // はじめるときの連打で、すぐ止まらないようにする
    if (done.current || elapsed < 600) return
    done.current = true
    onStop(elapsed)
  }
  useEffect(() => {
    startedAt.current = performance.now()
    let fired = 0
    let frame = requestAnimationFrame(function tick() {
      const elapsed = performance.now() - startedAt.current
      setNow(elapsed)
      while (fired < pranks.length && pranks[fired].at <= elapsed) {
        const prank = pranks[fired++]
        PRANK_SOUNDS[prank.kind](prank)
      }
      if (elapsed > target + GIVE_UP) return stop(performance.now())
      frame = requestAnimationFrame(tick)
    })
    const key = (event: KeyboardEvent) => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      event.preventDefault()
      if (!event.repeat) stop(event.timeStamp)
    }
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', key)
    }
  }, [])

  const active = pranks.filter(({ at, length }) => at <= now && now < at + length)
  const has = (kind: PrankKind) => active.some((prank) => prank.kind === kind)
  const fake = active.find(({ kind }) => kind === 'fake')
  return (
    <div className="chicken-stage" data-quake={has('quake') || undefined}>
      <p className="text-sm font-bold">
        目標 <b className="text-2xl text-lamp tabular-nums">{seconds(target)}</b> 秒
      </p>
      <p className="chicken-clock" data-hidden={now >= VISIBLE || undefined}>
        {now < VISIBLE ? seconds(now) : '？？？？'}
      </p>
      <div className="chicken-fake">
        {fake && (
          <>
            残り およそ<b key={fakeCount(fake, target, now)}>{fakeCount(fake, target, now)}</b>秒
          </>
        )}
      </div>
      <button type="button" onPointerDown={(event) => event.button === 0 && stop(event.timeStamp)} className="chicken-stop">
        ストップ！
      </button>
      {active.map(({ kind, at }) =>
        kind === 'cat' ? <BlackCat key={at} /> : kind === 'ghost' ? <CutInGhost key={at} /> : kind === 'now' ? (
          <div key={at} aria-hidden className="chicken-now">
            今だ！！
          </div>
        ) : null,
      )}
    </div>
  )
}

export function ChickenGame({ best, bestStreak, onRecord }: { best: number | null; bestStreak: number; onRecord: (now: Partial<Scores>) => void }) {
  const [target, setTarget] = useState(FIRST_TARGET)
  const [phase, setPhase] = useState<'ready' | 'racing' | 'over'>('ready')
  const [streak, setStreak] = useState(0)
  const [result, setResult] = useState({ elapsed: 0, record: false })

  if (phase === 'racing') {
    return (
      <Race
        target={target}
        onStop={(elapsed) => {
          const error = errorOf(elapsed, target)
          const close = Math.abs(error)
          const wins = close <= SUCCESS ? streak + 1 : 0
          RANK_SOUNDS[rankOf(error).id]()
          setStreak(wins)
          setResult({ elapsed, record: close <= SUCCESS && (best === null || close < best) })
          onRecord({ closest: close, chickenStreak: wins })
          setPhase('over')
        }}
      />
    )
  }

  const error = errorOf(result.elapsed, target)
  const rank = rankOf(error)
  return (
    <div className="dive-lobby chicken-lobby nope-fresh" data-rank={phase === 'over' ? rank.id : undefined}>
      {phase === 'over' ? (
        <div role="status">
          <p className="chicken-rank">{rank.id}</p>
          <p className="font-display text-2xl font-bold">{rank.name}</p>
          <p className="mt-3 text-sm tabular-nums">
            目標 {seconds(target)}秒 ／ あなた <b className="text-lg">{seconds(result.elapsed)}</b>秒
          </p>
          <p className="text-3xl font-black text-lamp tabular-nums">誤差 {signed(error)}秒</p>
          <p className="text-xs">{error === 0 ? '寸分の狂いもなし！' : error > 0 ? '遅すぎた' : '早すぎた'}</p>
          {result.record && <p className="font-bold text-[#8ff6ff]">🎉 自己ベスト更新！</p>}
          <p className="mt-2 text-sm font-bold">{streak > 0 ? `🔥 ${streak}連勝中（最高 ${Math.max(streak, bestStreak)}連勝）` : `連勝ならず……（±${(SUCCESS / 100).toFixed(2)}秒以内で成功）`}</p>
        </div>
      ) : (
        <div>
          <h3 className="font-display text-xl font-bold">頭の中で数えて、目標ぴったりで止めろ</h3>
          <p className="mt-3 text-4xl font-black text-lamp tabular-nums">{seconds(target)}秒</p>
          <p className="mt-3 text-sm leading-6">
            3秒たつと、数字が<b className="text-lamp">「？？？？」</b>に隠れます。
            <br />
            ボタンかスペースキーでストップ。誤差±{(SUCCESS / 100).toFixed(2)}秒以内なら連勝！
            <br />
            隠れたあとに見えるもの、聞こえるものを、信じてはいけません。
          </p>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          if (phase === 'over') setTarget(nextTarget(target, Math.random))
          setPhase(phase === 'over' ? 'ready' : 'racing')
        }}
        className="ghost-start mt-4"
      >
        {phase === 'over' ? '次の目標へ' : 'スタート！'}
      </button>
    </div>
  )
}
