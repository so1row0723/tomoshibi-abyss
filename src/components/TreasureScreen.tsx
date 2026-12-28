import { type CSSProperties, type Dispatch, useState } from 'react'
import type { WorldTheme } from '../data/themes'
import { sfx } from '../fx/sound'
import { CHEST_OPEN_MS } from '../fx/timing'
import type { Action } from '../game/types'
import { ChestArt } from './Art'
import { RelicChoice } from './RelicChoice'

const COINS = Array.from({ length: 12 }, (_, i) => i)

/** クリックで開く宝箱。出航前と、道中の宝箱のマスで共用する */
export function ChestButton({ opened, onOpen, width = 'w-56' }: { opened: boolean; onOpen: () => void; width?: string }) {
  return (
    <button
      disabled={opened}
      onClick={() => {
        sfx.chest(CHEST_OPEN_MS / 1000)
        onOpen()
      }}
      aria-label="宝箱を開ける"
      className={`chest relative ${width} rounded-xl enabled:cursor-pointer ${opened ? 'chest-opened' : ''}`}
      style={{ '--open': `${CHEST_OPEN_MS}ms` } as CSSProperties}
    >
      <span aria-hidden className="chest-rays" />
      <ChestArt className="relative w-full" />
      {opened &&
        COINS.map((i) => (
          <i
            key={i}
            aria-hidden
            className="chest-coin"
            style={{ '--x': `${(i - 5.5) * 24}px`, '--y': `${-110 - ((i * 47) % 90)}px` } as CSSProperties}
          />
        ))}
    </button>
  )
}

interface Props {
  theme: WorldTheme
  relics: string[]
  dispatch: Dispatch<Action>
}

/** 出航前。宝箱を開けると、中からレリックが飛び出す。 */
export function TreasureScreen({ theme, relics, dispatch }: Props) {
  const [opened, setOpened] = useState(false)
  const { title, text } = opened ? theme.treasure.opened : theme.treasure.closed

  return (
    <main className="sea flex min-h-dvh flex-col items-center justify-center gap-5 overflow-x-clip px-4 py-8 text-center">
      <div className="scene-caption space-y-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="text-mist">{text}</p>
      </div>

      {/* 開ける前から場所を取っておき、宝箱が動かないようにする */}
      <div className="relative z-10 flex min-h-72 items-end">
        {opened && (
          <RelicChoice relics={relics} dispatch={dispatch} animation="treasure-emerge" delay={CHEST_OPEN_MS + 150} />
        )}
      </div>

      <ChestButton opened={opened} onOpen={() => setOpened(true)} />
      <p className={`scene-caption text-sm font-bold text-lamp ${opened ? 'invisible' : 'animate-pulse'}`}>宝箱をクリックして開ける</p>
    </main>
  )
}
