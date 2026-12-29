import { useState } from 'react'
import { formatTime, loadScores, recordScore, type Scores } from '../minigames/scores'
import { ChickenGame } from './ChickenGame'
import { DeliveryGame } from './DeliveryGame'
import { type CloseTrap, ForbiddenGame } from './ForbiddenGame'
import { MerchantGame } from './MerchantGame'
import { Modal } from './Modal'
import { RunawayClose } from './RunawayClose'

const GAMES = [
  { id: 'delivery', name: '⚓ 深海の宅配便', best: ({ delivery }: Scores) => (delivery ? `最高 ${delivery}点` : 'まだ配達していない') },
  {
    id: 'forbidden',
    name: '🚨 絶対押すなボタン',
    best: ({ conquest, stage }: Scores) => (conquest ? `🏆 完全制覇 ${formatTime(conquest)}` : stage ? `最高到達 ステージ${stage}` : 'まだ押していない'),
  },
  {
    id: 'chicken',
    name: '⏱️ 0.00秒のチキンレース',
    best: ({ closest, chickenStreak }: Scores) => (closest === null ? 'まだ計っていない' : `誤差${(closest / 100).toFixed(2)}秒・${chickenStreak}連勝`),
  },
  { id: 'merchants', name: '🕵️ 嘘つき海賊商人', best: ({ sleuth }: Scores) => (sleuth ? `最高 ${sleuth}連勝` : 'まだ見抜いていない') },
] as const

/** 幽霊船の中の遊戯室。4つのミニゲームを切り替えて遊ぶ */
export function GameRoom({ onClose }: { onClose: () => void }) {
  const [game, setGame] = useState<(typeof GAMES)[number]['id']>('delivery')
  const [scores, setScores] = useState(loadScores)
  /** 「絶対押すなボタン」で遊んでいる間、右上の「閉じる」に仕掛ける罠 */
  const [trap, setTrap] = useState<CloseTrap | null>(null)
  /** 記録して、更新した記録があれば画面にも映す */
  const record = (now: Partial<Scores>) => setScores(recordScore(now))
  return (
    <Modal
      title="👻 幽霊船の遊戯室"
      className="modal-ghost w-[min(46rem,96vw)]"
      onClose={onClose}
      closer={
        trap
          ? (close) =>
              trap.bait ? (
                <button type="button" onClick={trap.onBait} className="bait-close">
                  おせ！！！
                </button>
              ) : (
                <RunawayClose onClose={close} />
              )
          : undefined
      }
    >
      <div className="overflow-y-auto px-3 pb-4 sm:px-5">
        <div role="group" aria-label="ミニゲームを選ぶ" className="grid grid-cols-2 gap-2 lg:gap-x-3">
          {GAMES.map(({ id, name, best }) => (
            <button key={id} type="button" aria-pressed={game === id} onClick={() => setGame(id)} className="game-tab">
              <b className="block text-xs sm:text-base">{name}</b>
              <span className="text-xs">{best(scores)}</span>
            </button>
          ))}
        </div>
        <div className="mt-3">
          {game === 'delivery' && <DeliveryGame best={scores.delivery} onRecord={record} />}
          {game === 'forbidden' && <ForbiddenGame best={scores.conquest} onRecord={record} onCloseTrap={setTrap} />}
          {game === 'chicken' && <ChickenGame best={scores.closest} bestStreak={scores.chickenStreak} onRecord={record} />}
          {game === 'merchants' && <MerchantGame best={scores.sleuth} onRecord={record} />}
        </div>
      </div>
    </Modal>
  )
}
