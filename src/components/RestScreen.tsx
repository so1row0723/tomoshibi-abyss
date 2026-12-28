import { type Dispatch, type ReactNode, useState } from 'react'
import { isCurse, removable } from '../game/deck'
import { repairAmount } from '../game/engine'
import { realmHere, themeHere } from '../game/map'
import { hasRule } from '../game/relicRules'
import type { Action, RunState } from '../game/types'
import { repairRatio, upgradable as upgradableCards, worldRules } from '../game/worldRules'
import { Icon, NodeArt } from './Art'
import { CardPicker } from './CardPicker'
import { TopBar } from './TopBar'

interface ChoiceProps {
  icon: ReactNode
  title: string
  text: string
  disabled?: boolean
  onClick: () => void
}

function Choice({ icon, title, text, disabled, onClick }: ChoiceProps) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="flex w-64 cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-lamp/50 bg-trench px-5 py-6 transition hover:-translate-y-2 hover:border-lamp hover:shadow-[0_0_22px_#f5b54a99] active:scale-95 disabled:pointer-events-none disabled:opacity-40"
    >
      <span className="text-lamp">{icon}</span>
      <span className="font-display text-xl font-bold">{title}</span>
      <span className="text-sm leading-6 text-mist">{text}</span>
    </button>
  )
}

export function RestScreen({ run, dispatch }: { run: RunState; dispatch: Dispatch<Action> }) {
  const [picking, setPicking] = useState<'upgrade' | 'purge' | null>(null)
  const { nodes, rest } = themeHere(run)
  const { world } = realmHere(run)
  const upgradable = upgradableCards(run)
  const curses = removable(run.deck).filter(isCurse)

  return (
    <main className="sea flex min-h-dvh flex-col">
      <TopBar run={run} />
      <div className="scene-panel flex flex-1 flex-col items-center justify-center gap-7 px-4 py-10 text-center">
        {picking === 'purge' ? (
          <CardPicker
            title="どの呪いを祓いますか"
            cards={curses}
            confirmLabel="祓う"
            onConfirm={(uid) => dispatch({ type: 'PURGE_CURSE', uid })}
            onCancel={() => setPicking(null)}
          />
        ) : picking ? (
          <CardPicker
            title={rest.upgradeTitle}
            cards={upgradable}
            confirmLabel={rest.upgradeConfirm}
            showUpgrade
            onConfirm={(uid) => dispatch({ type: 'UPGRADE_CARD', uid })}
            onCancel={() => setPicking(null)}
          />
        ) : (
          <>
            <NodeArt type="rest" world={world} className={`size-24 ${{ ocean: 'text-kelp', dungeon: 'text-lamp', fantasy: 'text-shield', wasteland: 'text-lamp' }[world]}`} />
            <h1 className="font-display text-3xl font-bold sm:text-4xl">{nodes.rest.name}</h1>
            <p className="text-mist">{rest.text}</p>
            <div className="flex flex-wrap justify-center gap-5">
              <Choice
                icon={<Icon name="repair" className="size-12" />}
                title={rest.heal}
                text={
                  hasRule(run.relics, 'noRepair')
                    ? 'レリックの代償で、回復できない。選ぶと、何もせずに出発する。'
                    : `最大HPの${Math.round(repairRatio(run) * 100)}%を回復する。HP ${run.hp} → ${run.hp + repairAmount(run)}`
                }
                onClick={() => dispatch({ type: 'REPAIR' })}
              />
              <Choice
                icon={<Icon name="hone" className="size-12" />}
                title={rest.upgrade}
                text={`デッキのカードを1枚選び、強化する。${worldRules(run).endlessUpgrade ? '同じカードを何度でも強化できる。' : ''}`}
                disabled={upgradable.length === 0}
                onClick={() => setPicking('upgrade')}
              />
              {curses.length > 0 && (
                <Choice
                  icon={<Icon name="ruin" className="size-12 text-curse" />}
                  title="呪いを祓う"
                  text={`呪いカードを1枚、デッキから取り除く。今は${curses.length}枚ある。`}
                  onClick={() => setPicking('purge')}
                />
              )}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
