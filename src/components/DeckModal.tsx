import { CARD_KINDS, type CardKind, cardKind } from '../data/cardKinds'
import { cardOf } from '../game/deck'
import type { RunState } from '../game/types'
import { Card } from './Card'
import { Modal } from './Modal'

const KIND_ORDER = Object.keys(CARD_KINDS) as CardKind[]

/** 持っているカードの一覧。種類ごとに並べる */
export function DeckModal({ deck, onClose }: { deck: RunState['deck']; onClose: () => void }) {
  const cards = deck
    .map((card) => ({ uid: card.uid, def: cardOf(card) }))
    .sort((a, b) => KIND_ORDER.indexOf(cardKind(a.def)) - KIND_ORDER.indexOf(cardKind(b.def)) || a.def.id.localeCompare(b.def.id))
  return (
    <Modal title={`デッキ一覧（${deck.length}枚）`} className="modal-book w-[min(58rem,94vw)] text-left" onClose={onClose}>
      <div className="flex max-h-[74dvh] flex-wrap justify-center gap-x-2 gap-y-5 overflow-y-auto overscroll-contain px-3 py-5 text-foam sm:gap-4">
        {cards.map(({ uid, def }) => (
          <Card large key={uid} card={def} />
        ))}
      </div>
    </Modal>
  )
}
