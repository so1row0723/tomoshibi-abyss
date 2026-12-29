import { useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'
import { formatTime, type Scores } from '../minigames/scores'
import { STAGES } from '../minigames/stages'
import { AngryFace, UiTrophy } from './AngryFace'
import { STAGE_VIEWS } from './ForbiddenStages'

/** 引っかかってから、ステージ1が始まるまで（ミリ秒） */
const JEER_MS = 1900

/** 挑戦を始めるたびに、右上の「閉じる」が罠の「おせ！！！」にすり替わる確率 */
const BAIT_RATE = 0.25
export interface CloseTrap {
  bait: boolean
  onBait: () => void
}

export function ForbiddenGame({ best, onRecord, onCloseTrap }: { best: number; onRecord: (now: Partial<Scores>) => void; onCloseTrap: (trap: CloseTrap | null) => void }) {
  const [stage, setStage] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'playing' | 'failed' | 'over'>('ready')
  const [tries, setTries] = useState(1)
  const [why, setWhy] = useState('')
  const [flipped, setFlipped] = useState(false)
  const [result, setResult] = useState({ ms: 0, record: false })
  const [now, setNow] = useState(0)
  const [bait, setBait] = useState(false)
  const startedAt = useRef(0)

  const start = () => {
    startedAt.current = performance.now()
    setNow(0)
    setStage(0)
    setBait(Math.random() < BAIT_RATE)
    setPhase('playing')
  }
  useEffect(() => {
    if (phase === 'playing') {
      const timer = setInterval(() => setNow(performance.now() - startedAt.current), 100)
      return () => clearInterval(timer)
    }
    if (phase === 'failed') {
      const timer = setTimeout(start, JEER_MS)
      return () => clearTimeout(timer)
    }
  }, [phase])

  const pass = () => {
    if (stage + 1 < STAGES.length) {
      sfx.trick(0)
      // 記録するのは、たどり着いたステージの番号
      onRecord({ stage: stage + 2 })
      return setStage(stage + 1)
    }
    const ms = Math.max(1, Math.round(performance.now() - startedAt.current))
    sfx.fanfare(true)
    setResult({ ms, record: !best || ms < best })
    onRecord({ stage: STAGES.length, conquest: ms })
    setPhase('over')
  }
  const fail = (reason: string) => {
    if (phase !== 'playing') return
    sfx.buzzer()
    setWhy(reason)
    setTries((count) => count + 1)
    setPhase('failed')
  }

  const latestFail = useRef(fail)
  latestFail.current = fail
  const trapped = phase === 'playing' || phase === 'failed'
  useEffect(() => {
    if (!trapped) return
    onCloseTrap({ bait, onBait: () => latestFail.current('閉じるつもりで「おせ！！！」を押すとは！ 閉じさせませんよ！') })
    return () => onCloseTrap(null)
  }, [trapped, bait])

  if (phase === 'ready' || phase === 'over') {
    return (
      <div className="dive-lobby" role={phase === 'over' ? 'status' : undefined}>
        {phase === 'over' ? (
          <>
            <UiTrophy />
            <h3 className="mt-2 font-display text-2xl font-bold text-lamp">全{STAGES.length}ステージ 完全制覇！</h3>
            <p className="mt-1 text-sm">「うわーん！ 絶対押すなって言ったのに！ ……もう、あなたの勝ちです。これ、あげます」</p>
            <p className="mt-3 text-4xl font-black text-lamp tabular-nums">{formatTime(result.ms)}</p>
            {result.record && <p className="font-bold text-[#8ff6ff]">🎉 最速記録！</p>}
            <p className="mt-1 text-xs">{tries}回目の挑戦で突破</p>
          </>
        ) : (
          <>
            {best > 0 ? (
              <UiTrophy />
            ) : (
              <div className="mx-auto w-20">
                <AngryFace anger={0.5} />
              </div>
            )}
            <h3 className="mt-2 font-display text-xl font-bold">このボタンを、絶対に押さないでください</h3>
            <p className="mt-2 text-sm leading-6">
              赤い「押すな」を押すたびに、怒ったUIが邪魔をしてきます。
              <br />
              全{STAGES.length}ステージ。<b className="text-lamp">1回でも引っかかると、ステージ1からやり直し！</b>
              <br />
              音が手がかりになるステージもあります。
              <br />
              途中でやめるときは、Escキーか、窓の外側を。右上のボタンは信用できません。
            </p>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setTries(1)
            start()
          }}
          className="ghost-start mt-4"
        >
          {phase === 'over' ? 'もう一度押しに行く' : '押しに行く'}
        </button>
      </div>
    )
  }

  if (phase === 'failed') {
    return (
      <div role="alert" className="nope-screen nope-jeer">
        <div className="nope-jeer-face">
          <AngryFace mood="laughing" />
        </div>
        <p className="nope-jeer-boo">ブブーッ！</p>
        <p className="text-xl font-black sm:text-2xl">引っかかったな！</p>
        <p className="mt-3 text-sm font-bold sm:text-base">{why}</p>
        <p className="mt-4 font-black tabular-nums">
          ステージ {stage + 1} → <span className="text-2xl text-lamp">ステージ 1</span>
        </p>
      </div>
    )
  }

  const { id, name, taunt } = STAGES[stage]
  const View = STAGE_VIEWS[id]
  return (
    <div className="nope-screen" data-flip={flipped || undefined}>
      <div className="flex items-center gap-3">
        <AngryFace anger={stage / (STAGES.length - 1)} />
        <p key={id} role="status" className="nope-taunt">
          {taunt}
        </p>
      </div>
      <p className="mt-2 flex justify-between gap-2 text-xs font-bold tabular-nums">
        <span>
          ステージ {stage + 1} / {STAGES.length}「{name}」
        </span>
        <span className="whitespace-nowrap">
          {tries}回目 {formatTime(now)}
        </span>
      </p>
      {/* 続けて押した勢いで次の罠にかからないよう、出てすぐは触れない（nope-fresh） */}
      <div key={id} className="nope-arena nope-fresh">
        <View onPass={pass} onFail={fail} onFlip={setFlipped} />
      </div>
    </div>
  )
}
