import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react'
import { isMuted, sfx } from '../fx/sound'
import { AngryFace } from './AngryFace'
import { place, RedButton, shuffled, type Spot, type StageProps, SystemDialog, useHold } from './ForbiddenParts'

/** 「絶対押すなボタン」の、引っかけとフェイントのステージ */

const WORD_ROUNDS: { paint?: string; trapPaint?: string; size: number; trapSize: number }[] = [
  { size: 7, trapSize: 7 },
  // だんだん「押せ」のほうが、本物らしくなる
  { size: 6, trapSize: 8, paint: '#2f6fd0' },
  { size: 4.5, trapSize: 8.5, paint: '#5b6675' },
]
/** 「押すな」と「押せ」が並ぶ */
export function WordTrap({ onPass, onFail }: StageProps) {
  const [round, setRound] = useState(0)
  const [flipped, setFlipped] = useState(() => Math.random() < 0.5)
  const { size, trapSize, paint } = WORD_ROUNDS[round]
  const next = () => {
    if (round === WORD_ROUNDS.length - 1) return onPass()
    sfx.click()
    setRound(round + 1)
    setFlipped(Math.random() < 0.5)
  }
  return (
    <div key={round} className="nope-fresh">
      <RedButton at={{ x: flipped ? 75 : 25, y: 50 }} size={size} paint={paint} onClick={next} />
      <RedButton at={{ x: flipped ? 25 : 75, y: 50 }} size={trapSize} onClick={() => onFail('「押せ」と言われて、素直に押すとはね！')}>
        押せ
      </RedButton>
    </div>
  )
}

const MASH = 10
/** この回数を押した瞬間に、横から「押せ！！」が飛んできて、本物にかぶさる */
const AMBUSH_AT = 7
/** 割り込みの段階ごとの長さ（ミリ秒）。飛んでくる → かぶさる → 引っこむ */
const AMBUSH_MS = { flying: 130, covering: 1500, leaving: 800 }
/** ちょうど10回で止まる。途中で休むと数え直し、11回目で爆発する */
export function MashStop({ onPass, onFail }: StageProps) {
  const [count, setCount] = useState(0)
  const [slow, setSlow] = useState(false)
  const [ambush, setAmbush] = useState<keyof typeof AMBUSH_MS | null>(null)
  const [side, setSide] = useState(1)
  useEffect(() => {
    if (!ambush) return
    const timer = setTimeout(() => setAmbush(ambush === 'flying' ? 'covering' : ambush === 'covering' ? 'leaving' : null), AMBUSH_MS[ambush])
    return () => clearTimeout(timer)
  }, [ambush])
  useEffect(() => {
    // 割り込まれている間は、休んだことにしない
    if (count === 0 || ambush) return
    const timer = setTimeout(
      () => {
        if (count === MASH) return onPass()
        setCount(0)
        setSlow(true)
      },
      count === MASH ? 1400 : count === AMBUSH_AT ? 2500 : 1100,
    )
    return () => clearTimeout(timer)
  }, [count, ambush])
  const press = () => {
    // かぶさっている間は、キーで本物を押しても同じ。飛んでくる途中と、引っこむ途中は数えない
    if (ambush === 'covering') return onFail('連打に夢中で『押せ』を押したな！ 即アウト！')
    if (ambush) return
    if (count === MASH) {
      sfx.hurt(0, 20)
      return onFail(`${MASH}回と言ったのに、${MASH + 1}回目！ ドカーン！`)
    }
    sfx.hit(0, 5)
    setCount(count + 1)
    if (count + 1 === AMBUSH_AT) {
      sfx.snap(0)
      setSide(Math.random() < 0.5 ? 1 : -1)
      setAmbush('flying')
    }
  }
  return (
    <>
      <p className="nope-sign">{slow && count === 0 ? '遅い！ 休んだので、0回から！' : '10回連打しろ！'}</p>
      {/* 後半は、自分で数えるしかない */}
      <RedButton size={9} onClick={press}>
        {count === 0 ? '連打しろ' : count <= 5 ? `${count}回` : 'もっと！！'}
      </RedButton>
      {ambush && (
        <RedButton size={9.6} className="nope-ambush" data-leaving={ambush === 'leaving' || undefined} style={{ '--from': `${side * 48}rem` } as CSSProperties} onClick={press}>
          {ambush === 'leaving' ? <span className="text-base">ちっ、気づかれたか…</span> : '押せ！！'}
        </RedButton>
      )}
    </>
  )
}

const COUNTDOWN = [
  { label: '3', ms: 800 },
  { label: '2', ms: 800 },
  { label: '1', ms: 800 },
  { label: '押せ！', ms: 1000 },
  { label: '押すな', ms: 1800 },
]
/** 「押せ！」の間だけトゲが出る。引っこんでから押す */
export function CountdownScam({ onPass, onFail }: StageProps) {
  const [step, setStep] = useState(0)
  const { label, ms } = COUNTDOWN[step]
  const spiked = label === '押せ！'
  useEffect(() => {
    if (spiked) sfx.snap(0)
    else if (step < 3) sfx.beep(0.3)
    const timer = setTimeout(() => setStep((step + 1) % COUNTDOWN.length), ms)
    return () => clearTimeout(timer)
  }, [step])
  return (
    <>
      <svg viewBox="-50 -50 100 100" className="nope-spikes" data-out={spiked || undefined} aria-hidden>
        <path d={Array.from({ length: 32 }, (_, i) => `${i ? 'L' : 'M'}${[48, 31][i % 2] * Math.cos((i * Math.PI) / 16)} ${[48, 31][i % 2] * Math.sin((i * Math.PI) / 16)}`).join('') + 'z'} fill="#dfe6ee" stroke="#39434f" strokeWidth="1.500" />
      </svg>
      <RedButton size={8} onClick={() => (step === 4 ? onPass() : onFail(spiked ? '「押せ！」を信じて、トゲにグサッ！' : 'まだ数えている途中です！ フライング！'))}>
        {label}
      </RedButton>
    </>
  )
}

const RESTART = { text: '本当に最初からやり直しますか？', safe: 'いいえ' }
const RESTART_TWIST = { text: '最初からやり直すのを、やめますか？', safe: 'はい' }
/** 押すたびに、偽のシステム警告が割り込む */
function Interruption({ asks, onPass, onFail }: StageProps & { asks: (typeof RESTART)[] }) {
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const [answers, setAnswers] = useState<readonly string[]>(['はい', 'いいえ'])
  const press = () => {
    if (step === asks.length) return onPass()
    sfx.honk()
    setAnswers(shuffled(['はい', 'いいえ']))
    setOpen(true)
  }
  return (
    <>
      <RedButton size={8} disabled={open} onClick={press} />
      {open && (
        <SystemDialog
          title="⚠ システム警告"
          at={{ x: 50, y: 64 }}
          answers={answers}
          onAnswer={(answer) => {
            if (answer !== asks[step].safe) return onFail('ご希望どおり、最初からやり直します！')
            sfx.click()
            setStep(step + 1)
            setOpen(false)
          }}
        >
          {asks[step].text}
        </SystemDialog>
      )}
    </>
  )
}
export const Interrupt = (props: StageProps) => <Interruption {...props} asks={[RESTART, RESTART]} />
export const FinalInterrupt = (props: StageProps) => <Interruption {...props} asks={[RESTART, RESTART_TWIST]} />

const COLORS = [
  { word: 'あか', name: '赤', paint: '#e8241f' },
  { word: 'あお', name: '青', paint: '#2563d8' },
  { word: 'きいろ', name: '黄色', paint: '#d9a400' },
  { word: 'みどり', name: '緑', paint: '#1c8a45' },
]
const COLOR_ROUNDS = 4
/** 文字と色が食い違うボタンから、言われたほうを選ぶ */
export function ColorTrap({ onPass, onFail }: StageProps) {
  const deal = () => {
    const paints = shuffled(COLORS)
    // 1つずつずらして、必ず文字と色を食い違わせる
    return { byWord: Math.random() < 0.5, target: shuffled(COLORS)[0], buttons: shuffled(paints.map(({ paint }, i) => ({ paint, word: paints[(i + 1) % paints.length].word }))) }
  }
  const [round, setRound] = useState(0)
  const [{ byWord, target, buttons }, setDeal] = useState(deal)
  return (
    <div key={round} className="nope-fresh">
      <p className="nope-sign">
        {byWord ? '文字' : '色'}が「{byWord ? target.word : target.name}」のボタンを押せ（{round + 1}/{COLOR_ROUNDS}）
      </p>
      {buttons.map(({ word, paint }, i) => (
        <RedButton
          key={word}
          at={{ x: i % 2 ? 72 : 28, y: i < 2 ? 38 : 76 }}
          size={5.5}
          paint={paint}
          onClick={() => {
            if (byWord ? word !== target.word : paint !== target.paint) return onFail(`${byWord ? '文字' : '色'}の話をしていたのに！`)
            if (round + 1 === COLOR_ROUNDS) return onPass()
            sfx.click()
            setRound(round + 1)
            setDeal(deal)
          }}
        >
          {word}
        </RedButton>
      ))}
    </div>
  )
}

/** 長押しの途中で「今すぐ離せ！」に変わる */
export function HoldFeint({ onPass, onFail }: StageProps) {
  const [state, setState] = useState<'idle' | 'holding' | 'release'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer =
      state === 'holding'
        ? setTimeout(() => setState('release'), 1200 + Math.random() * 1600)
        : setTimeout(() => onFail('離せと言ったのに、まだ押している！'), 800)
    if (state === 'release') sfx.snap(0)
    return () => clearTimeout(timer)
  }, [state])
  const hold = useHold(
    () => setState('holding'),
    () => (state === 'release' ? onPass() : onFail('まだ離せと言っていません！')),
  )
  return (
    <RedButton {...hold} size={10} className={state === 'holding' ? 'nope-shiver' : ''} paint={state === 'release' ? '#2563d8' : undefined}>
      {state === 'idle' ? '長押ししろ' : state === 'holding' ? 'そのまま…' : '今すぐ離せ！'}
    </RedButton>
  )
}

/** この時間（ミリ秒）見つからなければ、音の聞こえない人のために光でも知らせる */
const SONAR_HELP = 20_000
/** 指を置いたのがこれより長ければ、押したのではなく探している */
const TAP = 250
/** 見えないボタンを、近いほど速くなる音で探す */
export function Sonar({ onPass, onFail }: StageProps) {
  const [at] = useState(() => ({ x: 14 + Math.random() * 72, y: 20 + Math.random() * 60 }))
  const [blink, setBlink] = useState(0)
  const area = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const touched = useRef<number | null>(null)
  useEffect(() => {
    const since = performance.now()
    let timer = 0
    const tick = () => {
      let wait = 120
      if (pointer.current) {
        const box = area.current!.getBoundingClientRect()
        const far = Math.hypot(pointer.current.x - box.left - (box.width * at.x) / 100, pointer.current.y - box.top - (box.height * at.y) / 100)
        const near = Math.max(0, 1 - far / (box.width * 0.75))
        sfx.beep(near)
        if (isMuted() || performance.now() - since > SONAR_HELP) setBlink((n) => n + 1)
        wait = 80 + (1 - near) * 850
      }
      timer = window.setTimeout(tick, wait)
    }
    tick()
    return () => clearTimeout(timer)
  }, [at])
  const follow = (event: PointerEvent) => {
    pointer.current = { x: event.clientX, y: event.clientY }
    if (event.type === 'pointerdown') touched.current = event.pointerType === 'mouse' ? null : event.timeStamp
  }
  return (
    <div
      ref={area}
      className="nope-dark nope-sonar"
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerLeave={() => (pointer.current = null)}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        // 指でなぞって探すために触れただけなら、押したことにしない
        if (touched.current !== null && event.timeStamp - touched.current > TAP) return
        if (event.target === event.currentTarget) onFail('そこには、何もありませ〜ん！')
        else onPass()
      }}
    >
      <RedButton at={at} size={5} className="nope-invisible" />
      {blink > 0 && (
        <span key={blink} aria-hidden className="nope-blip">
          ピッ
        </span>
      )}
      <p className="nope-foot">スマホは、指でなぞって探し、短くタップ</p>
    </div>
  )
}

const SNEAKS = 8
/** 振り向いた直後は、押すのを止められないので見逃す（ミリ秒） */
const MERCY = 280
/** 後ろを向いている間だけ押せる */
export function Daruma({ onPass, onFail }: StageProps) {
  const [looking, setLooking] = useState(false)
  const [count, setCount] = useState(0)
  const turned = useRef(0)
  useEffect(() => {
    const timer = setTimeout(
      () => {
        turned.current = performance.now()
        if (!looking) sfx.snap(0)
        setLooking(!looking)
      },
      looking ? 1300 : 900 + Math.random() * 1600,
    )
    return () => clearTimeout(timer)
  }, [looking])
  return (
    <>
      <p className="nope-sign">{looking ? 'こ ろ ん だ ！！' : 'だ〜る〜ま〜さ〜ん〜が〜……'}</p>
      <div className="nope-watcher" data-looking={looking || undefined}>
        <AngryFace mood={looking ? 'angry' : 'away'} />
      </div>
      <RedButton
        at={{ x: 50, y: 74 }}
        size={6.5}
        onClick={() => {
          if (looking) {
            if (performance.now() - turned.current > MERCY) onFail('はい、動いた！ 見ていましたよ！')
            return
          }
          if (count + 1 === SNEAKS) return onPass()
          sfx.click()
          setCount(count + 1)
        }}
      >
        あと{SNEAKS - count}回
      </RedButton>
    </>
  )
}

const FAKE_CURSORS = 26
/** そっくりの偽カーソルが飛び回る。半分は、本物の動きをまねる */
export function CursorSwarm({ onPass, onFail }: StageProps) {
  const [spots] = useState<Spot[]>(() => shuffled([18, 50, 82].flatMap((x) => [26, 74].map((y) => ({ x, y })))))
  const area = useRef<HTMLDivElement>(null)
  const mouse = useRef<Spot | null>(null)
  useEffect(() => {
    const cursors = [...area.current!.querySelectorAll<SVGElement>('.nope-cursor')]
    const fakes = cursors.slice(1).map((_, i) => ({ x: Math.random(), y: Math.random(), mimic: i % 2 === 0, sx: i % 4 < 2 ? 1 : -1, sy: i % 8 < 4 ? 1 : -1, speed: 0.5 + Math.random(), phase: Math.random() * 9 }))
    const wrap = (value: number) => value - Math.floor(value)
    let frame = requestAnimationFrame(function tick(now) {
      const { clientWidth, clientHeight } = area.current!
      const t = now / 1000
      const put = (cursor: SVGElement, x: number, y: number) => (cursor.style.transform = `translate(${x * clientWidth}px, ${y * clientHeight}px)`)
      const real = mouse.current
      cursors[0].style.visibility = real ? '' : 'hidden'
      if (real) put(cursors[0], real.x, real.y)
      fakes.forEach(({ x, y, mimic, sx, sy, speed, phase }, i) => {
        if (mimic) put(cursors[i + 1], wrap(x + sx * (real?.x ?? Math.sin(t + phase) * 0.3)), wrap(y + sy * (real?.y ?? Math.cos(t + phase) * 0.3)))
        else put(cursors[i + 1], 0.5 + 0.48 * Math.sin(t * speed * 1.7 + phase), 0.5 + 0.48 * Math.sin(t * speed * 1.3 + phase * 2))
      })
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    mouse.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }
  }
  return (
    <div ref={area} className="nope-dark nope-swarm" onPointerMove={follow} onPointerLeave={() => (mouse.current = null)}>
      {spots.map((at, i) => (
        <RedButton key={i} at={at} size={4.7} className="nope-small" onClick={i === 0 ? onPass : () => onFail('それ、あなたのカーソルでしたか？ 「押せ」は罠です！')}>
          {i === 0 ? '押すな' : '押せ'}
        </RedButton>
      ))}
      {Array.from({ length: FAKE_CURSORS + 1 }, (_, i) => (
        <svg key={i} viewBox="0 0 14 21" className="nope-cursor" aria-hidden>
          <path d="M1 1v16l4-3.500 2.500 6 2.500-1-2.500-6H13z" fill="#fff" stroke="#000" strokeWidth="1.200" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  )
}

const SLOTS = [14, 38, 62, 86]
const SWAPS = 7
const SWAP_MS = 260
/** 分身。光った本物を目で追って、混ぜ終わったら当てる */
export function ShellGame({ onPass, onFail }: StageProps) {
  // 1回の入れ替えを、上下にすれ違う途中と、着いた所の2こまで表す。0番が本物
  const [frames] = useState(() => {
    let now: Spot[] = shuffled(SLOTS).map((x) => ({ x, y: 50 }))
    const list = [now]
    for (let i = 0; i < SWAPS; i++) {
      const [a, b] = shuffled([0, 1, 2, 3])
      const middle = (now[a].x + now[b].x) / 2
      list.push(now.map((spot, id) => (id === a ? { x: middle, y: 24 } : id === b ? { x: middle, y: 76 } : spot)))
      now = now.map((spot, id) => (id === a ? now[b] : id === b ? now[a] : spot))
      list.push(now)
    }
    return list
  })
  const [step, setStep] = useState(-1)
  const ready = step === frames.length - 1
  useEffect(() => {
    if (ready) return
    const timer = setTimeout(() => setStep(step + 1), step < 0 ? 1600 : SWAP_MS)
    return () => clearTimeout(timer)
  }, [step, ready])
  return (
    <>
      <p className="nope-sign">{step < 0 ? '光っているのが本物！' : ready ? '本物は、どれだ！' : '分身の術！！'}</p>
      {frames[Math.max(0, step)].map((at, id) => (
        <RedButton key={id} at={at} size={4.7} disabled={!ready} className={`nope-small nope-shuffle ${step < 0 && id === 0 ? 'nope-real' : ''}`} onClick={id === 0 ? onPass : () => onFail('それは分身です！ 目で追えませんでしたね！')} />
      ))}
    </>
  )
}

/** 停電の中に、「押せ」も1つ潜む */
export function Blackout({ onPass, onFail }: StageProps) {
  const [[at, trap]] = useState(() => shuffled([{ x: 16, y: 24 }, { x: 84, y: 24 }, { x: 16, y: 76 }, { x: 84, y: 76 }, { x: 50, y: 82 }]))
  const [light, setLight] = useState<Spot>({ x: 50, y: 45 })
  const shine = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setLight({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 })
  }
  const { left, top } = place(light)
  return (
    <div className="nope-dark" onPointerMove={shine} onPointerDown={shine}>
      <RedButton at={at} size={4.5} className="nope-small" onFocus={() => setLight(at)} onClick={onPass} />
      <RedButton at={trap} size={4.5} className="nope-small" onFocus={() => setLight(trap)} onClick={() => onFail('暗闇の「押せ」に、だまされましたね！')}>
        押せ
      </RedButton>
      <div aria-hidden className="nope-night" style={{ '--x': left, '--y': top } as React.CSSProperties} />
    </div>
  )
}
