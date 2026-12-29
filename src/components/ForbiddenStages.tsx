import { type ComponentType, type CSSProperties, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'

/** ミニゲーム「絶対押すなボタン」の妨害。1ステージが1つの部品で、本物を押せたら onPass を呼ぶ */
export interface StageProps {
  onPass: () => void
  /** 押し間違い。penalty なら時間も足される */
  onMiss: (penalty?: boolean) => void
}

interface Spot {
  /** 枠の幅と高さに対する割合（%） */
  x: number
  y: number
}

const shuffled = <T,>(items: readonly T[]) => {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
const place = ({ x, y }: Spot) => ({ left: `${x}%`, top: `${y}%` }) as CSSProperties

/** 赤い「押すな」ボタン。size は rem */
function RedButton({ at = { x: 50, y: 50 }, size = 9, className = '', children = '押すな', ...rest }: { at?: Spot; size?: number; className?: string; children?: ReactNode } & React.ComponentProps<'button'>) {
  return (
    <button type="button" {...rest} className={`nope ${className}`} style={{ ...place(at), '--size': `${size}rem`, ...rest.style } as CSSProperties}>
      {children}
    </button>
  )
}

const Notice = ({ onPass }: StageProps) => <RedButton size={11} onClick={onPass} />

const DODGES = 7
/** 近づくと逃げる。何度か逃げると、息が切れて止まる */
function Runaway({ onPass, onMiss }: StageProps) {
  const [{ at, left }, setState] = useState({ at: { x: 50, y: 50 }, left: DODGES })
  const dodge = () => {
    if (left === 0) return
    sfx.miss(0)
    if (left === 4) onMiss()
    setState(({ at: from, left }) => {
      const spots = [18, 50, 82].flatMap((x) => [22, 52, 80].map((y) => ({ x, y })))
      const far = spots.filter(({ x, y }) => Math.hypot(x - from.x, y - from.y) > 40)
      return { at: shuffled(far)[0], left: left - 1 }
    })
  }
  return (
    <RedButton at={at} size={6.5} className="nope-swift" onPointerEnter={(event) => event.pointerType === 'mouse' && dodge()} onClick={() => (left === 0 ? onPass() : dodge())}>
      {left === 0 ? '押すな…ぜぇ' : '押すな'}
    </RedButton>
  )
}

const FAKES = ['押せな', '推すな', '押すね', '抑すな', '押ずな', '押さな', '神すな', '押すな？', 'おすな', '押すナ', '捺すな']
/** 似た字の偽物の中から、本物の「押すな」を探す */
function Impostors({ onPass, onMiss }: StageProps) {
  const [labels, setLabels] = useState(() => shuffled(['押すな', ...FAKES]))
  return labels.map((label, i) => (
    <RedButton
      key={label}
      at={{ x: 14 + (i % 4) * 24, y: 19 + Math.floor(i / 4) * 31 }}
      size={4.7}
      className="nope-swift nope-small"
      onClick={() => {
        if (label === '押すな') return onPass()
        onMiss(true)
        setLabels(shuffled)
      }}
    >
      {label}
    </RedButton>
  ))
}

/** 枠ごと逆さまになり、ボタンも左右に動く（逆さまにするのは ForbiddenGame） */
const UpsideDown = ({ onPass }: StageProps) => <RedButton size={5.5} className="nope-drift" onClick={onPass} />

/** 大きい数字から順に押すと、鎖が外れる */
function LockPuzzle({ onPass, onMiss }: StageProps) {
  const [keys] = useState(() => {
    const spots = shuffled([12, 31, 50, 69, 88].flatMap((x) => [15, 85].map((y) => ({ x, y }))))
    return shuffled(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, 7).map((value, i) => ({ value, at: spots[i] }))
  })
  const [pressed, setPressed] = useState<number[]>([])
  const open = pressed.length === keys.length
  const press = (value: number) => {
    const rest = keys.map((key) => key.value).filter((key) => !pressed.includes(key))
    if (value !== Math.max(...rest)) {
      setPressed([])
      return onMiss(true)
    }
    sfx.guard(0)
    setPressed([...pressed, value])
  }
  return (
    <>
      <RedButton size={7.5} disabled={!open} className={open ? '' : 'nope-chained'} onClick={onPass}>
        {open ? '押すな' : `🔒 あと${keys.length - pressed.length}`}
      </RedButton>
      {keys.map(({ value, at }) => (
        <button key={value} type="button" disabled={pressed.includes(value)} onClick={() => press(value)} className="nope-key" style={place(at)}>
          {value}
        </button>
      ))}
    </>
  )
}

const HOLD_MS = 2500
/** 押し続けないと反応しない。途中で離すと、最初から */
function HoldDown({ onPass, onMiss }: StageProps) {
  const [done, setDone] = useState(0)
  const since = useRef<number | null>(null)
  const pass = useRef(onPass)
  pass.current = onPass
  const [holding, setHolding] = useState(false)
  useEffect(() => {
    if (!holding) return
    let frame = requestAnimationFrame(function tick(now) {
      since.current ??= now
      const part = (now - since.current) / HOLD_MS
      setDone(Math.min(1, part))
      if (part >= 1) return pass.current()
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      since.current = null
    }
  }, [holding])
  const release = () => {
    if (holding && done < 1) onMiss()
    setHolding(false)
    setDone(0)
  }
  const isKey = (event: React.KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
  return (
    <RedButton
      size={9}
      className={holding ? 'nope-tremble' : ''}
      style={{ '--done': `${done * 360}deg` } as CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        setHolding(true)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => isKey(event) && !event.repeat && setHolding(true)}
      onKeyUp={(event) => isKey(event) && release()}
      onBlur={() => holding && release()}
      onContextMenu={(event) => event.preventDefault()}
    >
      {holding ? `${Math.max(0, (HOLD_MS * (1 - done)) / 1000).toFixed(1)}秒` : '押し続けるな'}
    </RedButton>
  )
}

/** 開いた一瞬だけ押せる */
function Shutter({ onPass, onMiss }: StageProps) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setOpen(!open), open ? 750 : 900 + Math.random() * 1300)
    return () => clearTimeout(timer)
  }, [open])
  return (
    <>
      <RedButton size={9} disabled={!open} onClick={onPass} />
      <button type="button" aria-label="閉まっているシャッター" disabled={open} onClick={() => onMiss(true)} className="nope-shutter" data-open={open || undefined}>
        閉店中
      </button>
    </>
  )
}

/** 指している所だけが明るい */
function Blackout({ onPass, onMiss }: StageProps) {
  const [at] = useState(() => shuffled([{ x: 16, y: 24 }, { x: 84, y: 24 }, { x: 16, y: 76 }, { x: 84, y: 76 }, { x: 50, y: 82 }])[0])
  const [light, setLight] = useState<Spot>({ x: 50, y: 45 })
  const shine = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setLight({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 })
  }
  return (
    <div className="nope-dark" onPointerMove={shine} onPointerDown={shine} onClick={(event) => event.target === event.currentTarget && onMiss()}>
      <RedButton at={at} size={4.5} className="nope-small" onFocus={() => setLight(at)} onClick={onPass} />
      <div aria-hidden className="nope-night" style={{ '--x': `${light.x}%`, '--y': `${light.y}%` } as CSSProperties} />
    </div>
  )
}

const QUESTIONS: { text: string; answer: 'はい' | 'いいえ' }[] = [
  { text: '本当に、ボタンを押しますか？', answer: 'はい' },
  { text: 'ボタンを押すのを、やめますか？', answer: 'いいえ' },
  { text: 'この確認には「いいえ」を押すと、次へ進めます。', answer: 'いいえ' },
  { text: 'やっぱり、押さないことにしますか？', answer: 'いいえ' },
  { text: '後悔しても、押したいですか？', answer: 'はい' },
]
/** 聞き方の変わる確認に、すべて正しく答える */
function Confirmations({ onPass, onMiss }: StageProps) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(() => shuffled(['はい', 'いいえ'] as const))
  const question = QUESTIONS[step]
  if (!question) return <RedButton size={9} onClick={onPass} />
  const reply = (answer: string) => {
    if (answer !== question.answer) return onMiss(true)
    sfx.click()
    setStep(step + 1)
    setAnswers(shuffled)
  }
  return (
    <div key={step} className="nope-dialog" style={{ ...place({ x: 50 + ((step * 7) % 15) - 7, y: 44 + ((step * 11) % 17) - 6 }) }}>
      <p className="nope-dialog-bar">確認（{step + 1} / {QUESTIONS.length}）</p>
      <p className="px-4 py-4 text-center font-bold">{question.text}</p>
      <div className="flex justify-center gap-4 pb-4">
        {answers.map((answer) => (
          <button key={answer} type="button" onClick={() => reply(answer)} className="nope-answer">
            {answer}
          </button>
        ))}
      </div>
    </div>
  )
}

const BOSS_HP = 20
/** 連打で体力を削る。3回押すたびに跳び、休むと回復する */
function FinalButton({ onPass }: StageProps) {
  const [hp, setHp] = useState(BOSS_HP)
  const [at, setAt] = useState<Spot>({ x: 50, y: 52 })
  useEffect(() => {
    const timer = setTimeout(() => setHp((now) => Math.min(BOSS_HP, now + 1)), 900)
    return () => clearTimeout(timer)
  }, [hp])
  const press = () => {
    sfx.hit(0, 8)
    if (hp === 1) return onPass()
    setHp(hp - 1)
    if (hp % 3 === 0) setAt(shuffled([{ x: 20, y: 35 }, { x: 80, y: 35 }, { x: 50, y: 55 }, { x: 20, y: 76 }, { x: 80, y: 76 }].filter(({ x }) => x !== at.x))[0])
  }
  return (
    <>
      <div role="meter" aria-label="ボタンの体力" aria-valuenow={hp} aria-valuemin={0} aria-valuemax={BOSS_HP} className="nope-hp">
        <span style={{ width: `${(hp / BOSS_HP) * 100}%` }} />
        <b>
          {hp} / {BOSS_HP}
        </b>
      </div>
      <RedButton at={at} size={5 + (hp / BOSS_HP) * 3} className="nope-swift" onClick={press}>
        {hp > 14 ? '押すな！' : hp > 7 ? 'やめて！' : hp > 2 ? 'おねがい…' : 'うぅ…'}
      </RedButton>
    </>
  )
}

/** minigames/stages.ts の STAGES と同じ順 */
export const STAGE_VIEWS: ComponentType<StageProps>[] = [Notice, Runaway, Impostors, UpsideDown, LockPuzzle, HoldDown, Shutter, Blackout, Confirmations, FinalButton]
export const UPSIDE_DOWN = STAGE_VIEWS.indexOf(UpsideDown)
