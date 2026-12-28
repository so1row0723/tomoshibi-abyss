import { type CSSProperties, useEffect, useState } from 'react'
import { sfx } from '../fx/sound'
import { DOOR_OPEN_MS } from '../fx/timing'
import { DoorArt, FishArt } from './HomeArt'
import { Embers } from './PurgatoryVeil'
import { TitleMoon } from './TitleMoon'

const BUBBLES = Array.from({ length: 16 }, (_, i) => i)
/** 1周期300。帯を画面の2倍幅にして半分だけ動かすので、つなぎ目が見えない */
const WAVE = `M0 30q75-28 150 0${'t150 0'.repeat(7)}V60H0z`

/** mythic は、煉獄を制した証。空に金と赤のオーラが宿る */
export function TitleScreen({ onEnter, jesterClears, mythic = false }: { onEnter: () => void; jesterClears: number; mythic?: boolean }) {
  const [opening, setOpening] = useState(false)

  // 扉が開ききってから家に入る
  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(onEnter, DOOR_OPEN_MS)
    return () => clearTimeout(timer)
    // onEnter は描画のたびに変わるが、数え直さない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opening])

  return (
    <main
      className={`title-screen ${opening ? 'title-entering' : ''} ${mythic ? 'title-mythic' : ''}`}
      style={{ '--door': `${DOOR_OPEN_MS}ms` } as CSSProperties}
    >
      {mythic && <div aria-hidden className="title-aura" />}
      <TitleMoon clears={jesterClears} />
      <div aria-hidden className="title-sea">
        {['title-wave-back', 'title-wave-mid', 'title-wave-front'].map((layer) => (
          <svg key={layer} viewBox="0 0 1200 60" preserveAspectRatio="none" className={`title-wave ${layer}`}>
            <path d={WAVE} />
          </svg>
        ))}
        <span className="title-light" />
        <FishArt className="title-fish w-20" />
        <FishArt className="title-fish title-fish-far w-11" />
        {BUBBLES.map((i) => (
          <i
            key={i}
            className="title-bubble"
            style={{
              left: `${(i * 37 + 5) % 100}%`,
              width: 5 + ((i * 7) % 11),
              animationDuration: `${8 + ((i * 5) % 9)}s`,
              animationDelay: `${-((i * 13) % 17)}s`,
            }}
          />
        ))}
        {mythic && <Embers />}
      </div>

      {/* 後ろの月を押せるよう、扉のほかは素通しにする */}
      <div className="title-body pointer-events-none relative flex min-h-dvh flex-col items-center justify-center gap-6 px-5 py-8 text-center">
        <h1 className="title-logo font-display font-bold">
          <span className="text-lamp">灯火</span>の<span className="whitespace-nowrap">アビス</span>
        </h1>
        <p className="leading-8 text-foam [text-shadow:0_1px_6px_black]">
          灯台の火が、海の底に沈んだ。
          <br />
          深淵の主から、灯火を取り戻せ。
        </p>
        <button
          disabled={opening}
          onClick={() => {
            setOpening(true)
            sfx.door()
          }}
          className="title-door group pointer-events-auto flex cursor-pointer flex-col items-center gap-3 rounded-2xl px-6 py-3"
        >
          <DoorArt className="h-[min(34dvh,15rem)]" />
          <span className="rounded-md bg-lamp px-7 py-2.5 text-lg font-bold text-abyss transition group-hover:bg-foam">
            扉を開ける
          </span>
          <span className="text-xs text-foam">スタート</span>
        </button>
      </div>
    </main>
  )
}
