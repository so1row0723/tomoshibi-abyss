import { useEffect, useRef, useState } from 'react'
import { drawDive, type Spark } from '../fx/drawDive'
import { sfx } from '../fx/sound'
import { advance, type Cargo, CARGOS, COURSE, deliveryScore, type Dive, type DiveEvent, HULL, pearlCount, startDive, STEP, VIEW } from '../minigames/delivery'
import type { Scores } from '../minigames/scores'

const ENDINGS: Record<Exclude<Dive['status'], 'diving'>, { title: string; text: string }> = {
  delivered: { title: '配達完了！', text: '海底基地のみんなが、手を振っている。' },
  exploded: { title: 'ドカーン！', text: '揺らしすぎて、爆弾が爆発してしまった……。' },
  spilled: { title: 'からっぽ……', text: '宝箱の中身を、ぜんぶ海にこぼしてしまった。' },
  sunk: { title: '沈没！', text: '潜水艇が穴だらけになってしまった。' },
}

const SOUNDS: Record<DiveEvent, () => void> = {
  hit: () => sfx.hit(0, 12),
  pearl: () => sfx.coin(0),
  delivered: () => sfx.fanfare(false),
  exploded: () => {
    sfx.hurt(0, 20)
    sfx.sink(0.1)
  },
  spilled: () => sfx.defeat(),
  sunk: () => sfx.sink(0),
}

/** 1回分の潜航。終わったら onEnd に結果を渡す */
function DiveView({ cargo, onEnd }: { cargo: Cargo; onEnd: (dive: Dive) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const end = useRef(onEnd)
  end.current = onEnd

  useEffect(() => {
    const element = canvas.current!
    const ctx = element.getContext('2d')!
    const ratio = Math.min(3, Math.max(1, (element.clientWidth / VIEW.width) * window.devicePixelRatio))
    element.width = VIEW.width * ratio
    element.height = VIEW.height * ratio
    ctx.scale(ratio, ratio)
    const dive = startDive(cargo, Math.floor(Math.random() * 2 ** 31))
    const sparks: Spark[] = []
    let rising = false
    let last: number | null = null
    let rest = 0
    /** 終わってから、結果を出すまでの残り時間 */
    let outro = 1.1
    let shake = 0
    let frame = 0

    const burst = (event: DiveEvent) => {
      if (event === 'hit') shake = 0.3
      if (event === 'exploded') shake = 0.8
      const colors = { hit: '#ffd07a', pearl: '#ffffff', delivered: '#ffe27a', exploded: '#ff7a3a', spilled: '#ffd34d', sunk: '#bfe8ff' }
      const count = event === 'hit' || event === 'pearl' ? 10 : 34
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 30 + Math.random() * (event === 'exploded' ? 190 : 90)
        sparks.push({ x: dive.x, y: dive.y + (event === 'spilled' || event === 'exploded' ? 26 : 0), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.5 + Math.random() * 0.6, color: colors[event] })
      }
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      // 別のタブから戻ったときなどに、一気に進めない
      const passed = last === null ? 0 : Math.min(0.05, (now - last) / 1000)
      last = now
      rest += passed
      while (rest >= STEP) {
        rest -= STEP
        for (const event of advance(dive, rising)) {
          SOUNDS[event]()
          burst(event)
        }
      }
      shake = Math.max(0, shake - passed)
      for (const spark of sparks) {
        spark.life -= passed
        spark.x += spark.vx * passed
        spark.y += spark.vy * passed
      }
      sparks.splice(0, sparks.length, ...sparks.filter(({ life }) => life > 0))
      drawDive(ctx, dive, { rising, shake, sparks })
      if (dive.status !== 'diving') outro -= passed
      if (outro <= 0) {
        cancelAnimationFrame(frame)
        end.current(dive)
      }
    }
    frame = requestAnimationFrame(tick)

    const press = (event: PointerEvent) => {
      if (event.button !== 0) return
      event.preventDefault()
      // 窓の外で指を離しても、窓が閉じないようにする
      element.setPointerCapture(event.pointerId)
      rising = true
    }
    const release = () => (rising = false)
    const key = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      event.preventDefault()
      rising = event.type === 'keydown'
    }
    const menu = (event: Event) => event.preventDefault()
    element.addEventListener('pointerdown', press)
    element.addEventListener('pointerup', release)
    element.addEventListener('pointercancel', release)
    element.addEventListener('contextmenu', menu)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', release)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', release)
    }
  }, [cargo])

  return <canvas ref={canvas} className="dive-canvas" role="img" aria-label="潜水艇を操縦中。長押しで浮上、離すと沈む" />
}

export function DeliveryGame({ best, onRecord }: { best: number; onRecord: (now: Partial<Scores>) => void }) {
  const [cargo, setCargo] = useState<Cargo>('treasure')
  const [phase, setPhase] = useState<'ready' | 'diving' | 'over'>('ready')
  const [result, setResult] = useState<{ dive: Dive; score: number; record: boolean } | null>(null)

  if (phase === 'diving') {
    return (
      <>
        <DiveView
          cargo={cargo}
          onEnd={(dive) => {
            const score = deliveryScore(dive)
            setResult({ dive, score, record: score > best })
            if (score > 0) onRecord({ delivery: score })
            setPhase('over')
          }}
        />
        <p className="mt-2 text-center text-xs font-bold sm:text-sm">画面かスペースキーを長押しで浮上、離すと沈む</p>
      </>
    )
  }

  const ending = result && result.dive.status !== 'diving' ? ENDINGS[result.dive.status] : null
  return (
    <div className="dive-lobby">
      {phase === 'over' && result && ending ? (
        <div role="status">
          <h3 className="font-display text-2xl font-bold text-lamp">{ending.title}</h3>
          <p className="mt-1 text-sm">{ending.text}</p>
          {result.score > 0 ? (
            <>
              <p className="mt-3 text-4xl font-black text-lamp tabular-nums">{result.score}点</p>
              {result.record && <p className="font-bold text-[#8ff6ff]">🎉 ハイスコア更新！</p>}
              <p className="mt-1 text-xs">
                荷物 {Math.ceil(result.dive.health)}% ／ 船体 {result.dive.hull}/{HULL} ／ 真珠 {pearlCount(result.dive)}個 ／ {result.dive.time.toFixed(1)}秒
              </p>
            </>
          ) : (
            <p className="mt-3 text-lg font-bold">ゴールまで、あと{Math.ceil(100 - (result.dive.x / COURSE) * 100)}%</p>
          )}
        </div>
      ) : (
        <div>
          <h3 className="font-display text-xl font-bold">荷物を、海底基地まで届けよう</h3>
          <p className="mt-2 text-sm leading-6">
            画面かスペースキーを<b className="text-lamp">長押しで浮上</b>、<b className="text-lamp">離すと沈む</b>。
            <br />
            岩礁と巨大ウツボをよけて、約1分。3回ぶつかると沈没します。
            <br />
            大きく上下すると荷物が揺れます。こまめに押すのがコツ。
          </p>
        </div>
      )}
      <div role="radiogroup" aria-label="運ぶ荷物" className="mt-4 flex flex-wrap justify-center gap-2">
        {(Object.keys(CARGOS) as Cargo[]).map((id) => (
          <button key={id} type="button" role="radio" aria-checked={cargo === id} onClick={() => setCargo(id)} className="cargo-choice">
            <b>
              {CARGOS[id].mark} {CARGOS[id].name}
            </b>
            <span className="block text-xs">{CARGOS[id].note}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setPhase('diving')} className="ghost-start mt-4">
        {phase === 'over' ? 'もう一度運ぶ' : '出発する'}
      </button>
    </div>
  )
}
