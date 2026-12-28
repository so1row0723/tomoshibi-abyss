import { type Dispatch, useEffect, useState } from 'react'
import { CHEST_OPEN_MS } from '../fx/timing'
import { themeHere } from '../game/map'
import type { Action, ChestState, RunState } from '../game/types'
import { Gains } from './Gains'
import { TopBar } from './TopBar'
import { ChestButton } from './TreasureScreen'

/** 道中の宝箱。ふたが開ききってから中身を受け取るので、上の金貨やレリックが先に増えることはない */
export function ChestScreen({ run, chest, dispatch }: { run: RunState; chest: ChestState; dispatch: Dispatch<Action> }) {
  const [opening, setOpening] = useState(false)
  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(() => dispatch({ type: 'OPEN_CHEST' }), CHEST_OPEN_MS)
    return () => clearTimeout(timer)
  }, [opening, dispatch])

  const theme = themeHere(run)
  return (
    <main className="sea flex min-h-dvh flex-col overflow-x-clip">
      <TopBar run={run} />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-3 text-center">
        <div className="scene-caption space-y-2">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{theme.nodes.chest.name}</h1>
          <p className="text-mist">{chest.opened ? theme.relicFound : theme.chest}</p>
        </div>
        {/* 開ける前から場所を取っておき、宝箱が動かないようにする */}
        <div className="relative z-10 flex min-h-76 flex-col items-center justify-end gap-3">
          <Gains gains={chest.gains} />
        </div>
        <ChestButton width="w-44" opened={opening} onOpen={() => setOpening(true)} />
        {chest.opened ? (
          <button
            onClick={() => dispatch({ type: 'LEAVE_CHEST' })}
            className="relative z-10 cursor-pointer rounded-md bg-lamp px-8 py-3 font-bold text-abyss transition hover:bg-foam active:scale-95"
          >
            カードを選ぶ
          </button>
        ) : (
          <p className={`scene-caption text-sm font-bold text-lamp ${opening ? 'invisible' : 'animate-pulse'}`}>宝箱をクリックして開ける</p>
        )}
      </div>
    </main>
  )
}
