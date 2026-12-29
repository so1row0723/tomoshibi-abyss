import { type ComponentType, type CSSProperties, useEffect, useState } from 'react'
import { sfx } from '../fx/sound'
import { QUIZ_ROUNDS, QUIZZES } from '../minigames/quiz'
import type { StageId } from '../minigames/stages'
import { Barrage } from './ForbiddenBarrage'
import { place, RedButton, shuffled, type Spot, type StageProps, SystemDialog, useHold } from './ForbiddenParts'
import { Blackout, ColorTrap, CountdownScam, CursorSwarm, Daruma, FinalInterrupt, HoldFeint, Interrupt, MashStop, ShellGame, Sonar, WordTrap } from './ForbiddenTraps'

/** ミニゲーム「絶対押すなボタン」のステージの一覧と、体を張った妨害のステージ。引っかけは ForbiddenTraps.tsx */

const Notice = ({ onPass }: StageProps) => <RedButton size={11} onClick={onPass} />

/** 近づくと逃げる。何度か逃げると、息が切れて止まる */
function Runaway({ onPass, dodges = 7 }: StageProps & { dodges?: number }) {
  const [{ at, left }, setState] = useState({ at: { x: 50, y: 50 }, left: dodges })
  const dodge = () => {
    if (left === 0) return
    sfx.miss(0)
    setState(({ at: from, left }) => {
      const spots = [18, 50, 82].flatMap((x) => [22, 52, 80].map((y) => ({ x, y })))
      return { at: shuffled(spots.filter(({ x, y }) => Math.hypot(x - from.x, y - from.y) > 40))[0], left: left - 1 }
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
function Impostors({ onPass, onFail }: StageProps) {
  const [labels] = useState(() => shuffled(['押すな', ...FAKES]))
  return labels.map((label, i) => (
    <RedButton key={label} at={{ x: 14 + (i % 4) * 24, y: 19 + Math.floor(i / 4) * 31 }} size={4.7} className="nope-small" onClick={() => (label === '押すな' ? onPass() : onFail(`それは「${label}」！ 偽物です！`))}>
      {label}
    </RedButton>
  ))
}

/** 画面ごと逆さまになり、ボタンが「押せ」といっしょに動き回る */
function UpsideDown({ onPass, onFail, onFlip, traps = 1 }: StageProps & { traps?: number }) {
  useEffect(() => {
    onFlip(true)
    return () => onFlip(false)
  }, [])
  return (
    <>
      {Array.from({ length: traps }, (_, i) => (
        <RedButton key={i} size={5} className="nope-drift" style={{ animationDelay: `${-1.7 * (i + 1)}s` }} onClick={() => onFail('頭に血がのぼって、「押せ」を押しましたね！')}>
          押せ
        </RedButton>
      ))}
      {/* 重なったときは、本物が上になる */}
      <RedButton size={5.5} className="nope-drift" onClick={onPass} />
    </>
  )
}

/** 大きい数字から順に押すと、鎖が外れる */
function LockPuzzle({ onPass, onFail }: StageProps) {
  const [keys] = useState(() => {
    const spots = shuffled([12, 31, 50, 69, 88].flatMap((x) => [15, 85].map((y) => ({ x, y }))))
    return shuffled(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, 7).map((value, i) => ({ value, at: spots[i] }))
  })
  const [pressed, setPressed] = useState<number[]>([])
  const open = pressed.length === keys.length
  const press = (value: number) => {
    const biggest = Math.max(...keys.map((key) => key.value).filter((key) => !pressed.includes(key)))
    if (value !== biggest) return onFail(`${value}より大きい${biggest}が残っています！ ドカーン！`)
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

const HOLD_MS = 3200
/** 最後まで押し続ける。途中で、離してもいいとうそをつく */
function HoldDown({ onPass, onFail }: StageProps) {
  const [done, setDone] = useState(0)
  const [holding, setHolding] = useState(false)
  useEffect(() => {
    if (!holding) return
    let since: number | null = null
    let frame = requestAnimationFrame(function tick(now) {
      since ??= now
      const part = (now - since) / HOLD_MS
      setDone(Math.min(1, part))
      if (part >= 1) return onPass()
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [holding])
  const hold = useHold(
    () => setHolding(true),
    () => onFail(done > 0.35 ? '「離していいよ」は、うそでした〜！' : 'もう離したんですか！？'),
  )
  return (
    <RedButton {...hold} size={10} className={holding ? 'nope-tremble' : ''} style={{ '--done': `${done * 360}deg` } as CSSProperties}>
      {!holding ? '離すな' : done < 0.35 ? 'ぐぬぬ…' : done < 0.8 ? '今すぐ離せ！' : '離していいよ？'}
    </RedButton>
  )
}

/** 開いた一瞬だけ押せる */
function Shutter({ onPass, onFail }: StageProps) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setOpen(!open), open ? 900 : 1000 + Math.random() * 1400)
    return () => clearTimeout(timer)
  }, [open])
  return (
    <>
      <RedButton size={9} disabled={!open} onClick={onPass} />
      <button type="button" aria-label="閉まっているシャッター" disabled={open} onClick={() => onFail('ガシャーン！ 閉店中に、触りましたね！')} className="nope-shutter" data-open={open || undefined}>
        閉店中
      </button>
    </>
  )
}

const QUESTIONS: { text: string; answer: string }[] = [
  { text: '本当に、ボタンを押しますか？', answer: 'はい' },
  { text: 'ボタンを押すのを、やめますか？', answer: 'いいえ' },
  { text: 'この確認には「いいえ」を押すと、次へ進めます。', answer: 'いいえ' },
  { text: 'やっぱり、押さないことにしますか？', answer: 'いいえ' },
  { text: '後悔しても、押したいですか？', answer: 'はい' },
]
/** 聞き方の変わる確認に、すべて正しく答える */
function Confirmations({ onPass, onFail }: StageProps) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(() => shuffled(['はい', 'いいえ']))
  const question = QUESTIONS[step]
  if (!question) return <RedButton size={9} onClick={onPass} />
  return (
    <SystemDialog
      key={step}
      title={`確認（${step + 1} / ${QUESTIONS.length}）`}
      at={{ x: 50 + ((step * 7) % 15) - 7, y: 44 + ((step * 11) % 17) - 6 }}
      answers={answers}
      onAnswer={(answer) => {
        if (answer !== question.answer) return onFail('よく読まずに、答えましたね！')
        sfx.click()
        setStep(step + 1)
        setAnswers(shuffled)
      }}
    >
      {question.text}
    </SystemDialog>
  )
}

/** このゲームのクイズに続けて正解すると、錠前が外れる */
function QuizLock({ onPass, onFail }: StageProps) {
  const [quizzes] = useState(() =>
    shuffled(QUIZZES)
      .slice(0, QUIZ_ROUNDS)
      .map((quiz) => ({ ...quiz, choices: shuffled([quiz.answer, ...quiz.wrong]) })),
  )
  const [step, setStep] = useState(0)
  const quiz = quizzes[step]
  if (!quiz) return <RedButton size={9} onClick={onPass} />
  return (
    <>
      <RedButton at={{ x: 50, y: 15 }} size={4.5} disabled className="nope-chained">
        🔒
      </RedButton>
      <div key={step} role="group" aria-label={`第${step + 1}問`} className="nope-quiz nope-fresh">
        <p className="text-xs">{quizzes.map((_, i) => (i < step ? '🔓' : '🔒')).join(' ')}</p>
        <p className="nope-quiz-text">
          第{step + 1}問　{quiz.text}
        </p>
        <div className="grid w-full grid-cols-2 gap-2">
          {quiz.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => {
                if (choice !== quiz.answer) return onFail(`不正解！ 正解は「${quiz.answer}」でした！`)
                sfx.guard(0)
                setStep(step + 1)
              }}
              className="nope-answer nope-choice"
            >
              {choice}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

const STAMINA = 20
/** 連打で体力を削る。3回押すたびに跳び、休むと回復する */
function Stamina({ onPass }: StageProps) {
  const [hp, setHp] = useState(STAMINA)
  const [at, setAt] = useState<Spot>({ x: 50, y: 52 })
  useEffect(() => {
    const timer = setTimeout(() => setHp((now) => Math.min(STAMINA, now + 1)), 900)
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
      <div role="meter" aria-label="ボタンの体力" aria-valuenow={hp} aria-valuemin={0} aria-valuemax={STAMINA} className="nope-hp">
        <span style={{ width: `${(hp / STAMINA) * 100}%` }} />
        <b>
          {hp} / {STAMINA}
        </b>
      </div>
      <RedButton at={at} size={5 + (hp / STAMINA) * 3} className="nope-swift" onClick={press}>
        {hp > 14 ? '押すな！' : hp > 7 ? 'やめて！' : hp > 2 ? 'おねがい…' : 'うぅ…'}
      </RedButton>
    </>
  )
}

/** 最終決戦。逃走・分身・反転・割り込みを、続けて切り抜ける */
const FINALE: ComponentType<StageProps>[] = [(props) => <Runaway {...props} dodges={5} />, ShellGame, (props) => <UpsideDown {...props} traps={3} />, FinalInterrupt]
function Finale({ onPass, ...rest }: StageProps) {
  const [part, setPart] = useState(0)
  const View = FINALE[part]
  const next = () => {
    if (part + 1 === FINALE.length) return onPass()
    sfx.trick(0)
    setPart(part + 1)
  }
  return (
    <>
      <div key={part} className="nope-part nope-fresh">
        <View {...rest} onPass={next} />
      </div>
      <p className="nope-foot" aria-label={`最終決戦 ${part + 1} / ${FINALE.length}`}>
        {FINALE.map((_, i) => (i < part ? '💥' : '❤')).join(' ')}
      </p>
    </>
  )
}

export const STAGE_VIEWS: Record<StageId, ComponentType<StageProps>> = {
  notice: Notice,
  runaway: Runaway,
  words: WordTrap,
  impostors: Impostors,
  mash: MashStop,
  flip: UpsideDown,
  countdown: CountdownScam,
  interrupt: Interrupt,
  lock: LockPuzzle,
  colors: ColorTrap,
  feint: HoldFeint,
  shutter: Shutter,
  blackout: Blackout,
  hold: HoldDown,
  sonar: Sonar,
  dialogs: Confirmations,
  daruma: Daruma,
  cursors: CursorSwarm,
  stamina: Stamina,
  finale: Finale,
  quiz: QuizLock,
  barrage: Barrage,
}
