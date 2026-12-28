import { useState } from 'react'
import { cardOf, upgradedCopy } from '../game/deck'
import type { CardInstance } from '../game/types'
import { Card } from './Card'
import { TouchTerms } from './Terms'

interface Props {
  title: string
  cards: CardInstance[]
  confirmLabel: string
  /** 選んだカードの横に、研磨後の姿を並べる */
  showUpgrade?: boolean
  onConfirm: (uid: number) => void
  onCancel: () => void
}

/** デッキから1枚選び、内容を確かめてから決める画面。研磨と破棄で共用する。 */
export function CardPicker({ title, cards, confirmLabel, showUpgrade = false, onConfirm, onCancel }: Props) {
  const [selected, setSelected] = useState<CardInstance | null>(null)
  const plainButton =
    'cursor-pointer rounded-md border border-mist/50 px-5 py-2 text-mist transition-colors hover:border-foam hover:text-foam'

  if (selected) {
    return (
      <div className="flex flex-col items-center gap-6">
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <div className="flex items-center gap-1 py-3 sm:gap-5">
          <Card large card={cardOf(selected)} onClick={() => setSelected(null)} />
          {showUpgrade && (
            <>
              <span aria-label="研磨後" className="text-3xl text-lamp">
                →
              </span>
              <div className="rare-rays relative">
                <Card large card={cardOf(upgradedCopy(selected))} onClick={() => onConfirm(selected.uid)} />
              </div>
            </>
          )}
        </div>
        <TouchTerms cards={[cardOf(selected)]} />
        <div className="relative flex gap-4">
          <button onClick={() => setSelected(null)} className={plainButton}>
            選び直す
          </button>
          <button
            onClick={() => onConfirm(selected.uid)}
            className="cursor-pointer rounded-md bg-lamp px-6 py-2 font-bold text-abyss transition hover:bg-foam active:scale-95"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-5 sm:gap-5">
        {cards.map((card) => (
          <Card large key={card.uid} card={cardOf(card)} onClick={() => setSelected(card)} />
        ))}
      </div>
      <button onClick={onCancel} className={plainButton}>
        やめる
      </button>
    </div>
  )
}
