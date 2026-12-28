import { type Dispatch, useState } from 'react'
import { CARDS } from '../data/cards'
import { themeHere } from '../game/map'
import { cursesFirst, removable } from '../game/deck'
import { removalPrice } from '../game/rewards'
import type { Action, RunState, ShopState } from '../game/types'
import { Icon, RelicArt } from './Art'
import { Card } from './Card'
import { CardPicker } from './CardPicker'
import { RelicInfo } from './RelicInfo'
import { TouchTerms } from './Terms'
import { TopBar } from './TopBar'

function Price({ price, gold, sold }: { price: number; gold: number; sold: boolean }) {
  if (sold) return <span className="text-sm text-mist">売り切れ</span>
  return (
    <span className={`flex items-center justify-center gap-1 text-lg font-bold tabular-nums ${price > gold ? 'text-coral' : 'text-lamp'}`}>
      <Icon name="coin" className="size-5" />
      {price} G
    </span>
  )
}

interface Props {
  run: RunState
  shop: ShopState
  dispatch: Dispatch<Action>
}

export function ShopScreen({ run, shop, dispatch }: Props) {
  const [removing, setRemoving] = useState(false)
  const theme = themeHere(run)
  const price = removalPrice(run)
  const canRemove = !shop.removalUsed && run.gold >= price && removable(run.deck).length > 0

  if (removing) {
    return (
      <main className="sea flex min-h-dvh flex-col text-center">
        <TopBar run={run} />
        <div className="scene-panel flex flex-1 flex-col justify-center px-4 py-10">
          <CardPicker
            title={theme.shop.discardTitle}
            cards={cursesFirst(removable(run.deck))}
            confirmLabel={`${price} G で捨てる`}
            onConfirm={(uid) => {
              dispatch({ type: 'REMOVE_CARD', uid })
              setRemoving(false)
            }}
            onCancel={() => setRemoving(false)}
          />
        </div>
      </main>
    )
  }

  // 買えない品も、説明は読める明るさに残す
  const goods =
    'flex w-72 max-w-full cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-lamp/40 bg-abyss px-5 py-5 transition hover:-translate-y-1 hover:border-lamp active:scale-95 disabled:pointer-events-none disabled:opacity-70'

  return (
    <main className="sea flex min-h-dvh flex-col text-center">
      <TopBar run={run} />
      <div className="scene-panel flex flex-1 flex-col items-center justify-center gap-8 px-4 pt-8 pb-16">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{theme.nodes.shop.name}</h1>
          <p className="mt-2 text-mist">{theme.shop.quote}</p>
        </div>

        <section aria-label="カード" className="flex flex-wrap justify-center gap-x-3 gap-y-6 sm:gap-6">
          {shop.cards.map((item, index) => (
            <div key={item.id} className="relative flex flex-col gap-2 hover:z-10">
              <Card
                large
                card={CARDS[item.id]}
                disabled={item.sold || item.price > run.gold}
                onClick={() => dispatch({ type: 'BUY_CARD', index })}
              />
              <Price {...item} gold={run.gold} />
            </div>
          ))}
        </section>

        <TouchTerms cards={shop.cards.map(({ id }) => CARDS[id])} />

        <section aria-label="レリックと破棄" className="flex flex-wrap items-stretch justify-center gap-6">
          {shop.relics.map((item, index) => (
            <button
              key={item.id}
              disabled={item.sold || item.price > run.gold}
              onClick={() => dispatch({ type: 'BUY_RELIC', index })}
              className={goods}
            >
              <RelicArt id={item.id} className="size-16 text-lamp" />
              <span className="flex-1">
                <RelicInfo id={item.id} />
              </span>
              <Price {...item} gold={run.gold} />
            </button>
          ))}
          <button disabled={!canRemove} onClick={() => setRemoving(true)} className={goods}>
            <Icon name="discard" className="size-16 text-shield" />
            <span className="flex-1">
              <span className="block font-display text-lg leading-7 font-bold">カードの破棄</span>
              <span className="mt-1 block text-base leading-7 text-white">デッキから不要なカードを1枚捨てる。</span>
            </span>
            <Price price={price} gold={run.gold} sold={shop.removalUsed} />
          </button>
        </section>

        <button
          onClick={() => dispatch({ type: 'LEAVE_SHOP' })}
          className="cursor-pointer rounded-md bg-lamp px-8 py-3 font-bold text-abyss transition hover:bg-foam active:scale-95"
        >
          {theme.map.name}に戻る
        </button>
      </div>
    </main>
  )
}
