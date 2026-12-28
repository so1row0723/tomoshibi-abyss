import { useState } from 'react'
import { FAKE } from '../data/fakes'
import { retrievable } from '../game/battle'
import { cardOf } from '../game/deck'
import type { BattleState } from '../game/types'
import { Card } from './Card'
import { FakeCard } from './FakeCard'
import { Modal } from './Modal'

interface Props {
  battle: BattleState
  /** 回収の力を持っているか */
  able: boolean
  /** 今、回収できるか */
  ready: boolean
  onPick: (uid: number) => void
  onClose: () => void
}

/** 使い切りの中身の一覧。手札に戻す1枚を選べる。枚数を無理に増やしていると、カードではないものも並ぶ */
export function RetrieveModal({ battle, able, ready, onPick, onClose }: Props) {
  /** 最後に押した偽物の、返事 */
  const [excuse, setExcuse] = useState<string | null>(null)
  const { exhaustPile } = battle
  const cards = retrievable(battle)
  const note = ready
    ? '手札に戻すカードを1枚選んでください。1ターンに1回だけ使えます。'
    : exhaustPile.length === 0
      ? 'まだ、使い切りになったカードがありません。'
      : !able || cards.length === 0
        ? '手札に戻せるカードはありません。'
        : battle.retrieved
          ? 'このターンは、もう回収しました。次のターンにまた使えます。'
          : '今は回収できません。手札が10枚あるか、敵のターンです。'
  return (
    <Modal title={`使い切り ${exhaustPile.length}枚`} className="modal-book w-[min(52rem,94vw)] text-left" onClose={onClose}>
      <p role="status" className={`px-5 text-sm font-bold ${excuse ? 'text-[#a3123f]' : ''}`}>
        {excuse ?? note}
      </p>
      <div className="flex max-h-[70dvh] flex-wrap justify-center gap-x-2 gap-y-5 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-5 text-foam sm:gap-4">
        {exhaustPile.map((card) => {
          if (card.fake) return <FakeCard key={card.uid} {...card.fake} onClick={() => setExcuse(FAKE[card.fake!.id].excuse)} />
          const pickable = ready && cards.includes(card)
          return <Card large key={card.uid} card={cardOf(card)} disabled={!pickable} onClick={pickable ? () => onPick(card.uid) : undefined} />
        })}
      </div>
    </Modal>
  )
}
