import { useState } from 'react'
import { formatTime, loadScores, recordScore, type Scores } from '../minigames/scores'
import { DeliveryGame } from './DeliveryGame'
import { ForbiddenGame } from './ForbiddenGame'
import { Modal } from './Modal'

const GAMES = [
  { id: 'delivery', name: '⚓ 深海の宅配便', best: ({ delivery }: Scores) => (delivery ? `最高 ${delivery}点` : 'まだ配達していない') },
  {
    id: 'forbidden',
    name: '🚨 絶対押すなボタン',
    best: ({ forbidden, reached }: Scores) => (forbidden ? `最速 ${formatTime(forbidden)}` : reached ? `最高 ステージ${reached}突破` : 'まだ押していない'),
  },
] as const

/** 幽霊船の中の遊戯室。2つのミニゲームを切り替えて遊ぶ */
export function GameRoom({ onClose }: { onClose: () => void }) {
  const [game, setGame] = useState<(typeof GAMES)[number]['id']>('delivery')
  const [scores, setScores] = useState(loadScores)
  /** 記録して、更新した記録があれば画面にも映す */
  const record = (now: Partial<Scores>) => setScores(recordScore(now))
  return (
    <Modal title="👻 幽霊船の遊戯室" className="modal-ghost w-[min(46rem,96vw)]" onClose={onClose}>
      <div className="overflow-y-auto px-3 pb-4 sm:px-5">
        <div role="group" aria-label="ミニゲームを選ぶ" className="grid grid-cols-2 gap-2">
          {GAMES.map(({ id, name, best }) => (
            <button key={id} type="button" aria-pressed={game === id} onClick={() => setGame(id)} className="game-tab">
              <b className="block text-sm sm:text-base">{name}</b>
              <span className="text-xs">{best(scores)}</span>
            </button>
          ))}
        </div>
        <div className="mt-3">
          {game === 'delivery' ? <DeliveryGame best={scores.delivery} onRecord={record} /> : <ForbiddenGame best={scores.forbidden} onRecord={record} />}
        </div>
      </div>
    </Modal>
  )
}
