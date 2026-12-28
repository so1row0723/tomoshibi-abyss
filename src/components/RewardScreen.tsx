import type { Dispatch } from 'react'
import { CARDS } from '../data/cards'
import { ENCOUNTERS } from '../data/enemies'
import { summarizeDeck } from '../game/deck'
import { themeHere } from '../game/map'
import type { Action, RewardState, RunState } from '../game/types'
import { Icon } from './Art'
import { Card } from './Card'
import { Crown } from './Crown'
import { RelicChoice } from './RelicChoice'
import { TouchTerms } from './Terms'
import { TopBar } from './TopBar'

interface Props {
  run: RunState
  reward: RewardState
  /** 倒した相手。宝箱から出たカードのときは無い */
  encounterId?: string
  dispatch: Dispatch<Action>
}

const revealDelay = (index: number) => ({ animationDelay: `${200 + index * 160}ms` })

function CardChoice({ run, reward, dispatch }: Pick<Props, 'run' | 'reward' | 'dispatch'>) {
  return (
    <>
      <p className="text-mist">デッキに加えるカードを1枚選ぶと、{themeHere(run).map.name}に戻ります。</p>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-6 sm:gap-8">
        {reward.cards.map((id, i) => (
          <div
            key={id}
            className={`relative animate-reveal hover:z-10 ${CARDS[id].rarity === 'rare' ? 'rare-rays' : ''}`}
            style={revealDelay(i)}
          >
            <Card large card={CARDS[id]} onClick={() => dispatch({ type: 'PICK_REWARD', cardId: id })} />
          </div>
        ))}
      </div>
      <TouchTerms cards={reward.cards.map((id) => CARDS[id])} />
      <button
        onClick={() => dispatch({ type: 'PICK_REWARD', cardId: null })}
        className="relative cursor-pointer rounded-md border border-mist/50 px-5 py-2 text-mist transition-colors hover:border-foam hover:text-foam"
      >
        受け取らずに進む
      </button>
    </>
  )
}

export function RewardScreen({ run, reward, encounterId, dispatch }: Props) {
  return (
    <main className="sea flex min-h-dvh flex-col">
      <TopBar run={run} />
      <div className="scene-panel flex flex-1 flex-col items-center justify-center gap-7 px-4 py-10 text-center">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {encounterId ? `${ENCOUNTERS[encounterId].name}を退けた` : '宝箱の底に、カードが眠っていた'}
        </h1>
        {reward.gold > 0 && (
          <p className="flex animate-reveal items-center gap-2 text-2xl font-bold text-lamp">
            <Icon name="coin" className="size-7" />
            金貨 +{reward.gold} G
          </p>
        )}
        {reward.boss && (
          <p className="-mt-3 text-mist">
            第{reward.boss.act + 1}幕「{themeHere(run).acts[reward.boss.act].name}」を突破した。
            {reward.boss.healed > 0 && <b className="text-kelp">HPが{reward.boss.healed}回復した。</b>}
          </p>
        )}
        {reward.relics.length > 0 ? (
          <>
            {reward.boss ? (
              <div>
                <h2 className="flex items-center justify-center gap-2 font-display text-2xl font-bold text-[#ffd34d]">
                  <Crown className="shrink-0" />
                  ボスレリックを1つ選ぶ
                </h2>
                <p className="mt-2 text-sm text-mist">この先の戦いを一変させる力。代償の付くものもあります。</p>
              </div>
            ) : (
              <p className="text-mist">{themeHere(run).relicFound}持っていくレリックを1つ選んでください。</p>
            )}
            <RelicChoice relics={reward.relics} dispatch={dispatch} />
            {reward.boss && (
              <button
                onClick={() => dispatch({ type: 'PICK_RELIC', relicId: null })}
                className="relative cursor-pointer rounded-md border border-mist/50 px-5 py-2 text-mist transition-colors hover:border-foam hover:text-foam"
              >
                どれも受け取らない
              </button>
            )}
          </>
        ) : (
          <CardChoice run={run} reward={reward} dispatch={dispatch} />
        )}
        <p className="max-w-xl text-sm leading-7 text-mist">
          今のデッキ（{run.deck.length}枚）：{summarizeDeck(run.deck)}
        </p>
      </div>
    </main>
  )
}
