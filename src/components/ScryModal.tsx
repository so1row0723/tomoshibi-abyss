import { useState } from 'react'
import { scriedCards } from '../game/battle'
import { cardOf } from '../game/deck'
import type { BattleState } from '../game/types'
import { Card } from './Card'
import { Modal } from './Modal'

interface Props {
  battle: BattleState
  /** 捨てるカードを決めた */
  onDone: (uids: number[]) => void
  /** いったん閉じて、手札や敵を見る */
  onClose: () => void
}

/** 占い。山札の上のカードを見て、捨てるものを好きなだけ選ぶ */
export function ScryModal({ battle, onDone, onClose }: Props) {
  const [thrown, setThrown] = useState<number[]>([])
  const cards = scriedCards(battle)
  const toggle = (uid: number) => setThrown((now) => (now.includes(uid) ? now.filter((id) => id !== uid) : [...now, uid]))
  return (
    <Modal title="星詠みの占術" className="modal-book w-[min(52rem,94vw)] text-left" onClose={onClose} closeLabel="戦いを見る">
      <p className="px-5 text-sm font-bold">いらないカードを押して選んでください。捨てた枚数だけスターを得ます。左から順に引きます。</p>
      <div className="flex max-h-[60dvh] flex-wrap justify-center gap-x-2 gap-y-5 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-5 text-foam sm:gap-4">
        {cards.map((card) => {
          const out = thrown.includes(card.uid)
          return (
            <div key={card.uid} className="scry-card" data-thrown={out || undefined}>
              <Card large card={cardOf(card)} onClick={() => toggle(card.uid)} />
              <span className="scry-mark">{out ? '捨てる' : '残す'}</span>
            </div>
          )
        })}
      </div>
      <div className="px-5 pb-5 text-center">
        <button type="button" onClick={() => onDone(thrown)} className="scry-done">
          {thrown.length > 0 ? `${thrown.length}枚捨てて、スター+${thrown.length}` : '捨てずに、このまま残す'}
        </button>
      </div>
    </Modal>
  )
}
