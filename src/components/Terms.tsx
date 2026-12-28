import { CARDS } from '../data/cards'
import { KEYWORD, type KeywordId } from '../data/keywords'
import { cardTerms, madeCards } from '../game/cardStatus'
import { describeCard } from '../game/describe'
import type { CardDef } from '../game/types'

/** 手札に加わるカードの中身と、用語の短い補足 */
export function TermNotes({ terms, made, flavor }: { terms: KeywordId[]; made: string[]; flavor?: string }) {
  return (
    <>
      {flavor && <div className="term-note term-flavor">{flavor}</div>}
      {made.map((id) => (
        <div key={id} className="term-note" style={{ borderColor: KEYWORD.made.color }}>
          <b style={{ color: KEYWORD.made.color }}>
            {CARDS[id].name}（{CARDS[id].cost}コスト）
          </b>
          <span className="block">{describeCard(CARDS[id]).join('、')}</span>
        </div>
      ))}
      {terms.map((id) => (
        <div key={id} className="term-note" style={{ borderColor: KEYWORD[id].color }}>
          <b style={{ color: KEYWORD[id].color }}>{KEYWORD[id].name}</b>
          <span className="block">{KEYWORD[id].help}</span>
        </div>
      ))}
    </>
  )
}

/** タッチ画面ではカードにカーソルを乗せられないので、並んでいるカードの用語をまとめて下に出す */
export function TouchTerms({ cards }: { cards: CardDef[] }) {
  const terms = cardTerms(...cards)
  const made = madeCards(...cards)
  if (terms.length + made.length === 0) return null
  return (
    <section aria-label="用語の補足" className="touch-terms">
      <TermNotes terms={terms} made={made} />
    </section>
  )
}
