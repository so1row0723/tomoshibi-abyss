import { type ReactNode, useState } from 'react'
import { WORLDS } from '../data/worlds'
import { clearedRoles, hasGhostShip, type Records } from '../game/records'
import type { Setup } from '../game/types'
import { LanternArt } from './Art'
import { GameRoom } from './GameRoom'
import { GuideModal } from './GuideModal'
import { BookshelfArt, DeskArt, FireplaceArt, GateArt, WindowArt } from './HomeArt'
import { RecordsModal } from './RecordsModal'
import { SetupModal } from './SetupModal'

interface FurnitureProps {
  name: string
  action: string
  main?: boolean
  onClick: () => void
  className: string
  children: ReactNode
}

/** 絵と名札がひとつのボタンになった家具 */
function Furniture({ name, action, main = false, onClick, className, children }: FurnitureProps) {
  return (
    <button onClick={onClick} className={`furniture flex cursor-pointer flex-col items-center gap-2 rounded-xl p-2 ${className}`}>
      {children}
      <span className={`furniture-plate ${main ? 'furniture-plate-main' : ''}`}>
        <span className="block text-xs">{name}</span>
        <span className={`block font-display font-bold ${main ? 'text-xl' : 'text-base'}`}>{action}</span>
      </span>
    </button>
  )
}

interface Props {
  records: Records
  setup: Setup
  onSetup: (setup: Setup) => void
  onUnlock: (id: string) => void
  onReset: () => void
  onTitle: () => void
  /** 条件を待たずに、窓の幽霊船を呼ぶ */
  onGhostShip: () => void
  onDepart: () => void
}

export function HomeScreen({ records, setup, onSetup, onUnlock, onReset, onTitle, onGhostShip, onDepart }: Props) {
  const [open, setOpen] = useState<'guide' | 'records' | 'setup' | 'games' | null>(null)
  const beaten = Object.keys(records.bossKills).filter((id) => records.bossKills[id] > 0)
  const crowned = clearedRoles(records, 'odyssey').length > 0
  const mythic = clearedRoles(records, 'purgatory').length > 0
  const close = () => setOpen(null)

  return (
    <main className="house flex min-h-dvh flex-col">
      <div aria-hidden className="house-floor" />
      <div aria-hidden className="house-firelight" />
      <div aria-hidden className="house-lantern">
        <LanternArt className="h-16" />
      </div>

      <button type="button" onClick={onTitle} className="house-exit">
        ← タイトルへ
      </button>
      <header className="house-header relative px-4 pt-6 text-center">
        <h1 className="house-sign font-display text-2xl font-bold sm:text-3xl">海辺のわが家</h1>
        <p className="mt-3 text-sm text-[#fbe6c4]">おかえりなさい。薪がはぜる音と、遠い波の音がする。</p>
      </header>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 grid-cols-2 items-end gap-x-3 gap-y-5 px-3 pt-4 pb-14 lg:grid-cols-[1fr_1fr_1.5fr_1fr]">
        <div className="col-span-2 flex flex-col items-center gap-2 lg:order-3 lg:col-span-1">
          <div className="window-stand">
            <WindowArt trophy={crowned} ghost={hasGhostShip(records)} onShip={() => setOpen('games')} onKnock={onGhostShip} className="h-[min(27dvh,15rem)] max-w-full" />
            {crowned && <p className="trophy-plate">🌌 超ロング制覇トロフィー</p>}
          </div>
          <Furniture name="航海図の机" action="出航する" main onClick={() => setOpen('setup')} className="w-full max-w-md">
            <DeskArt className="h-[min(23dvh,12rem)] max-w-full" />
          </Furniture>
        </div>
        <Furniture name="本棚" action="遊び方・図鑑" onClick={() => setOpen('guide')} className="lg:order-2">
          <BookshelfArt className="h-auto max-h-56 w-full lg:max-h-[min(46dvh,24rem)]" />
        </Furniture>
        <Furniture name="暖炉の棚" action="これまでの戦績" onClick={() => setOpen('records')} className={`lg:order-4 ${mythic ? 'mantel-crowned' : ''}`}>
          <FireplaceArt beaten={beaten} crown={mythic} className="h-auto max-h-56 w-full lg:max-h-[min(46dvh,24rem)]" />
          {mythic && (
            <span className="mythic-plate">
              {WORLDS.purgatory.badge!.mark} {WORLDS.purgatory.badge!.name}
            </span>
          )}
        </Furniture>
        <Furniture
          name="異世界ゲート"
          action="別の世界へ"
          onClick={() => {
            // ゲートからなら、はじめから別の世界を選んでおく
            if (setup.worldType === 'ocean') onSetup({ ...setup, worldType: 'dungeon' })
            setOpen('setup')
          }}
          className="col-span-2 lg:order-1 lg:col-span-1"
        >
          <GateArt className="h-auto max-h-56 w-full lg:max-h-[min(46dvh,24rem)]" />
        </Furniture>
      </div>

      {open === 'setup' && <SetupModal records={records} setup={setup} onChange={onSetup} onUnlock={onUnlock} onDepart={onDepart} onClose={close} />}
      {open === 'guide' && <GuideModal onClose={close} />}
      {open === 'games' && <GameRoom onClose={close} />}
      {open === 'records' && <RecordsModal records={records} onReset={onReset} onClose={close} />}
    </main>
  )
}
