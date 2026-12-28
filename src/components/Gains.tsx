import { cardOf } from '../game/deck'
import { vitalText } from '../game/events'
import type { EventGain } from '../game/types'
import { RelicArt } from './Art'
import { Card } from './Card'
import { RelicInfo } from './RelicInfo'

const CARD_NOTES = { card: 'デッキに加わった', curse: 'デッキに混ざった', upgrade: '強化された', remove: '手放した' }

/** イベントや宝箱で、実際に得たもの・失ったもの。数字・レリック・カードの順に並べる */
export function Gains({ gains }: { gains: EventGain[] }) {
  const vitals = gains.filter((gain) => 'amount' in gain)
  const relics = gains.filter((gain) => gain.kind === 'relic')
  const cards = gains.filter((gain) => 'card' in gain)
  return (
    <>
      {vitals.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-3">
          {vitals.map(({ kind, amount }) => (
            <li key={kind} className={`gain-note crisp animate-reveal ${amount > 0 ? 'gain-good' : 'gain-bad'}`}>
              {vitalText(kind, amount)}
            </li>
          ))}
        </ul>
      )}
      {relics.map(({ id }) => (
        <div key={id} className="flex w-72 max-w-full animate-reveal flex-col items-center gap-2 rounded-lg border-2 border-lamp/60 bg-abyss px-5 py-5">
          <RelicArt id={id} className="size-20 text-lamp" />
          <span>
            <RelicInfo id={id} />
          </span>
        </div>
      ))}
      {cards.length > 0 && (
        <div className="flex flex-wrap justify-center gap-5">
          {cards.map(({ kind, card }) => (
            <div key={card.uid} className="flex animate-reveal flex-col items-center gap-2">
              <span className={kind === 'remove' ? 'opacity-50 grayscale' : ''}>
                <Card large card={cardOf(card)} />
              </span>
              <span className={`text-sm font-bold ${kind === 'curse' ? 'text-curse' : 'text-lamp'}`}>{CARD_NOTES[kind]}</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
