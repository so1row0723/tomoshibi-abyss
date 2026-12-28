/** デッキのカードを、研磨の有無も含めて実際の内容に変換する。 */

import { CARDS, UPGRADED_CARDS } from '../data/cards'
import { stampNumber } from './stampMath'
import type { CardDef, CardInstance, Effect, Stamp } from './types'

/** 2段階目からの強化で、1段階ごとに増える割合。増える数値がないカードには、かわりにブロックが付く */
const EXTRA_RATE = 0.25
const EXTRA_BLOCK = 3

/** ほかの効果を中に持つ効果の、中身だけを書き換える */
const mapInner = (effect: Effect, change: (effect: Effect) => Effect): Effect =>
  effect.kind === 'exhaustPick'
    ? { ...effect, attack: effect.attack.map(change), other: effect.other.map(change) }
    : effect.kind === 'trap'
      ? { ...effect, effects: effect.effects.map(change) }
      : effect

/** ダメージとブロックの数字にスタンプを押す。「1枚につき+2」のような増え方は、掛けるときと割るときだけ変わる。stolen は、奪ったアイコンのカード */
function stampEffect(effect: Effect, stamp: Stamp, stolen = false): Effect {
  const scaled = (value: number) => (stamp.op === 'plus' ? value : stampNumber(value, stamp))
  if (stolen && (effect.kind === 'status' || effect.kind === 'power')) return { ...effect, amount: stampNumber(effect.amount, stamp) }
  if (effect.kind === 'damage') {
    const { plusPerCard, plusPerDevice, plusPerStar } = effect
    return {
      ...effect,
      amount: stampNumber(effect.amount, stamp),
      ...(plusPerCard && { plusPerCard: scaled(plusPerCard) }),
      ...(plusPerDevice && { plusPerDevice: scaled(plusPerDevice) }),
      ...(plusPerStar && { plusPerStar: scaled(plusPerStar) }),
    }
  }
  if (effect.kind === 'block') return { ...effect, amount: stampNumber(effect.amount, stamp), ...(effect.plusPerCard && { plusPerCard: scaled(effect.plusPerCard) }), ...(effect.plusPerStar && { plusPerStar: scaled(effect.plusPerStar) }) }
  return mapInner(effect, (e) => stampEffect(e, stamp))
}

/** スタンプで書き換わる数字のうち、最初に書いてあるもの。書き換わる数字がなければ null */
export function numberOf({ effects, stolen }: Pick<CardDef, 'effects' | 'stolen'>, stamp: Stamp): number | null {
  const inner = (effect: Effect): Effect[] => (effect.kind === 'exhaustPick' ? [...effect.attack, ...effect.other] : effect.kind === 'trap' ? effect.effects : [effect])
  for (const effect of effects.flatMap(inner)) {
    const changed = JSON.stringify(stampEffect(effect, stamp, stolen)) !== JSON.stringify(effect)
    if (changed) return (effect as { amount: number }).amount
  }
  return null
}

/** 強化を重ねるほど増える数値。手数・枚数・エナジーは、際限なく続くと戦いが終わらなくなるので増やさない */
function growEffect(effect: Effect, extra: number): Effect {
  if (effect.kind === 'exhaustPick' || effect.kind === 'trap') return mapInner(effect, (e) => growEffect(e, extra))
  const grows =
    ['damage', 'block', 'forge', 'hone', 'trade', 'summon', 'armMaxHp', 'sacrifice'].includes(effect.kind) ||
    (effect.kind === 'status' && effect.target === 'foe' && (effect.status === 'poison' || effect.status === 'ruin'))
  if (!grows) return effect
  const { amount } = effect as { amount: number }
  const step = amount === 0 ? EXTRA_BLOCK : Math.max(1, Math.round(amount * EXTRA_RATE))
  return { ...effect, amount: amount + step * extra } as Effect
}

const grownCards = new Map<string, CardDef>()

/** 強化済みのカードを、さらに extra 回強化したもの */
function grownCard(cardId: string, extra: number): CardDef {
  const key = `${cardId}/${extra}`
  const known = grownCards.get(key)
  if (known) return known
  const def = UPGRADED_CARDS[cardId]
  const { synergy } = def
  let effects = def.effects.map((e) => growEffect(e, extra))
  let more = synergy?.effects?.map((e) => growEffect(e, extra))
  if (JSON.stringify([effects, more]) === JSON.stringify([def.effects, synergy?.effects])) {
    const guard: Effect = { kind: 'block', amount: EXTRA_BLOCK * extra }
    effects = [...effects, guard]
    if (synergy?.instead && more) more = [...more, guard]
  }
  const grown = { ...def, name: `${def.name}${extra + 1}`, effects, ...(synergy && { synergy: { ...synergy, ...(more && { effects: more }) } }) }
  grownCards.set(key, grown)
  return grown
}

type CardLook = Pick<CardInstance, 'cardId' | 'upgraded' | 'extra' | 'bonus' | 'honed' | 'loot' | 'stamps'>

export function cardOf(card: CardLook): CardDef {
  const { stamps } = card
  const def = plainCard(card)
  if (!stamps) return def
  const press = (effects: Effect[]) => effects.map((e) => stamps.reduce((now, stamp) => stampEffect(now, stamp, def.stolen), e))
  const { synergy } = def
  return { ...def, stamps, effects: press(def.effects), ...(synergy?.effects && { synergy: { ...synergy, effects: press(synergy.effects) } }) }
}

/** スタンプを押す前の内容 */
function plainCard({ cardId, upgraded, extra, bonus, honed, loot }: CardLook): CardDef {
  const def = extra ? grownCard(cardId, extra) : (upgraded ? UPGRADED_CARDS : CARDS)[cardId]
  if (loot) return { ...def, name: `奪った${loot.name}`, stolen: true, effects: [loot.effect], note: undefined }
  if (!bonus) return def
  const name = honed ? `${def.name}+${honed}` : def.name
  return { ...def, name, honed, effects: def.effects.map((e) => (e.kind === 'damage' ? { ...e, amount: e.amount + bonus } : e)) }
}

/** 呪いカードか */
export const isCurse = ({ cardId }: Pick<CardInstance, 'cardId'>) => CARDS[cardId].type === 'curse'

/** デッキから取り除けるカード。最後の1枚は残る */
export const removable = (deck: CardInstance[]) => (deck.length > 1 ? deck.filter(({ cardId }) => !CARDS[cardId].bound) : [])

/** まだ強化でき、強化する意味があるか。呪いカードと邪魔カードは強化できない。endless なら、何度でも強化できる */
export const canUpgrade = (card: CardInstance, endless = false) =>
  (endless || !card.upgraded) && !isCurse(card) && cardOf(card).type !== 'snare'

/** 1段階強化した姿。確認の画面と、実際の強化の両方で使う */
export const upgradedCopy = (card: CardInstance): CardInstance =>
  card.upgraded ? { ...card, extra: (card.extra ?? 0) + 1 } : { ...card, upgraded: true }
export const upgradeCard = (card: CardInstance) => Object.assign(card, upgradedCopy(card))

/** 手放すカードを選ぶ画面での並び。呪いカードを先に見せる */
export const cursesFirst = (deck: CardInstance[]) => [...deck.filter(isCurse), ...deck.filter((card) => !isCurse(card))]

/** 「銛突き×5、身構え×4」のような一覧 */
export function summarizeDeck(deck: CardInstance[]): string {
  const counts = new Map<string, number>()
  for (const card of deck) {
    const { name } = cardOf(card)
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return [...counts].map(([name, count]) => `${name}×${count}`).join('、')
}
