import { useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'
import { formatTime, type Scores } from '../minigames/scores'
import { PENALTY, STAGES } from '../minigames/stages'
import { STAGE_VIEWS, UPSIDE_DOWN } from './ForbiddenStages'

/** 怒ったUIの顔。anger は0〜1で、赤くなって眉がつり上がる */
function AngryFace({ anger, crying }: { anger: number; crying: boolean }) {
  const brow = crying ? -5 : anger * 8
  return (
    <svg viewBox="0 0 60 60" className="nope-face" aria-hidden>
      <rect x="4" y="6" width="52" height="46" rx="9" fill={crying ? '#7fb4e8' : `color-mix(in srgb, #ff4a3a ${anger * 100}%, #cfd8e6)`} stroke="#141a26" strokeWidth="3" />
      <circle cx="21" cy="29" r="4.500" fill="#141a26" />
      <circle cx="39" cy="29" r="4.500" fill="#141a26" />
      <path d={`M12 ${21 - brow / 2}L27 ${21 + brow / 2}M48 ${21 - brow / 2}L33 ${21 + brow / 2}`} stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" />
      <path d={crying || anger > 0.3 ? 'M20 44q10-9 20 0' : 'M21 42h18'} fill="none" stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" />
      {crying && <path d="M19 35v12M41 35v12" stroke="#e8f6ff" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  )
}

export function ForbiddenGame({ best, onRecord }: { best: number; onRecord: (now: Partial<Scores>) => void }) {
  const [stage, setStage] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready')
  const [penalty, setPenalty] = useState(0)
  const [scolded, setScolded] = useState(0)
  const [result, setResult] = useState({ ms: 0, record: false })
  const [now, setNow] = useState(0)
  const startedAt = useRef(0)

  useEffect(() => {
    if (phase !== 'playing') return
    const timer = setInterval(() => setNow(performance.now() - startedAt.current), 100)
    return () => clearInterval(timer)
  }, [phase])

  const start = () => {
    startedAt.current = performance.now()
    setNow(0)
    setStage(0)
    setPenalty(0)
    setScolded(0)
    setPhase('playing')
  }
  const pass = () => {
    const cleared = stage + 1
    setScolded(0)
    if (cleared < STAGES.length) {
      sfx.trick(0)
      onRecord({ reached: cleared })
      return setStage(cleared)
    }
    const ms = Math.max(1, Math.round(performance.now() - startedAt.current + penalty))
    sfx.fanfare(true)
    setResult({ ms, record: !best || ms < best })
    onRecord({ reached: cleared, forbidden: ms })
    setPhase('over')
  }
  const miss = (timed = false) => {
    sfx.honk()
    if (timed) setPenalty((sum) => sum + PENALTY)
    setScolded((count) => count + 1)
  }

  if (phase !== 'playing') {
    return (
      <div className="dive-lobby" role={phase === 'over' ? 'status' : undefined}>
        <div className="mx-auto w-20">
          <AngryFace anger={0.5} crying={phase === 'over'} />
        </div>
        {phase === 'over' ? (
          <>
            <h3 className="mt-2 font-display text-2xl font-bold text-lamp">全10ステージ突破！</h3>
            <p className="mt-1 text-sm">「うわーん！ 絶対押すなって言ったのに！ ……でも、最後まで遊んでくれてありがとう」</p>
            <p className="mt-3 text-4xl font-black text-lamp tabular-nums">{formatTime(result.ms)}</p>
            {result.record && <p className="font-bold text-[#8ff6ff]">🎉 最速記録！</p>}
            <p className="mt-1 text-xs">おしおきの{penalty / 1000}秒を含む</p>
          </>
        ) : (
          <>
            <h3 className="mt-2 font-display text-xl font-bold">このボタンを、絶対に押さないでください</h3>
            <p className="mt-2 text-sm leading-6">
              赤い「押すな」を押すたびに、怒ったUIが邪魔をしてきます。
              <br />
              全10ステージ。最後まで押せた時間を競います。押し間違えると+{PENALTY / 1000}秒。
            </p>
          </>
        )}
        <button type="button" onClick={start} className="ghost-start mt-4">
          {phase === 'over' ? 'もう一度押しに行く' : '押しに行く'}
        </button>
      </div>
    )
  }

  const View = STAGE_VIEWS[stage]
  const { name, taunt, scold } = STAGES[stage]
  return (
    <div className="nope-screen" data-flip={stage === UPSIDE_DOWN || undefined}>
      <div className="flex items-center gap-3">
        <AngryFace anger={stage / (STAGES.length - 1)} crying={false} />
        <p key={`${stage}-${scolded}`} role="status" className="nope-taunt">
          {scolded > 0 && scold ? scold : taunt}
        </p>
      </div>
      <p className="mt-2 flex justify-between text-xs font-bold tabular-nums">
        <span>
          ステージ {stage + 1} / {STAGES.length}「{name}」
        </span>
        <span>{formatTime(now + penalty)}</span>
      </p>
      <div key={stage} className="nope-arena">
        <View onPass={pass} onMiss={miss} />
      </div>
    </div>
  )
}
