/**
 * レリックの rules（出来事への反応ではなく、ゲームの決まりを変えるもの）の計算。
 * 戦闘・報酬・店の処理が、決まった場面でここを呼ぶ。
 */

import { POWERS } from '../data/powers'
import { RELICS } from '../data/relics'
import { cardOf } from './deck'
import { deviceCount, turretCount } from './relics'
import { pick, randomInt } from './rng'
import { synergyMet } from './synergy'
import type { BattleState, CardDef, CardInstance, GameState, RelicRules } from './types'

type NumberRule = { [K in keyof RelicRules]-?: NonNullable<RelicRules[K]> extends number ? K : never }[keyof RelicRules]

const having = (relics: string[], rule: keyof RelicRules) => relics.filter((id) => RELICS[id].rules?.[rule])

export const hasRule = (relics: string[], rule: keyof RelicRules) => having(relics, rule).length > 0

/** 「ヒーロー覚醒」になる条件。レリックを持っていなければ undefined */
export const awakenRule = (relics: string[]) => RELICS[having(relics, 'awaken')[0]]?.rules?.awaken

/** 足し合わせるルールの合計。1つもなければ0 */
export const ruleSum = (relics: string[], rule: NumberRule) =>
  having(relics, rule).reduce((sum, id) => sum + RELICS[id].rules![rule]!, 0)

/** 掛け合わせるルールの倍率。1つもなければ1 */
export const ruleRate = (relics: string[], rule: NumberRule) =>
  having(relics, rule).reduce((rate, id) => rate * RELICS[id].rules![rule]!, 1)

/** そのルールを持つレリックを光らせる */
export function flashRule(state: GameState, rule: keyof RelicRules) {
  const { activations, popups } = state.battle!
  for (const relicId of having(state.run.relics, rule)) activations.push({ id: state.nextId++, relicId, at: popups.length })
}

/** 手札にある他の攻撃カードの枚数に応じて増えるダメージ */
export function chainBonus({ hand, powers }: BattleState, { uid, cardId }: CardInstance): number {
  const others = hand.filter((card) => card.uid !== uid && cardOf(card).type === 'attack').length
  return Object.entries(powers).reduce((sum, [id, amount]) => {
    const { chain } = POWERS[id]
    return chain?.cardId === cardId ? sum + (amount + (powers[chain.boostedBy] ?? 0)) * others : sum
  }, 0)
}

/** 相棒の巨腕が殴るカードに、パワーで足されるダメージ */
export const armBonus = ({ arm, powers }: BattleState, { effects }: CardDef) =>
  arm && effects.some((e) => e.kind === 'damage' && e.arm) ? (powers['giant-arm'] ?? 0) : 0

/** 影分身で、次に使う攻撃カードが2回発動するか */
export const willEcho = ({ powers, attacksThisTurn }: BattleState, { type }: CardDef) =>
  type === 'attack' && attacksThisTurn < Object.entries(powers).reduce((sum, [id, amount]) => (POWERS[id].echoes ? sum + amount : sum), 0)

/** このターンだけ付いている、ダメージの倍率 */
export const hotRate = ({ hotCard }: BattleState, { uid }: CardInstance) => (hotCard?.uid === uid ? hotCard.rate : 1)

/** 決まったターンごとに、手札の攻撃カード1枚に倍率を付ける。攻撃カードがなければ、次のターンに持ち越す */
export function heatCard(state: GameState) {
  const battle = state.battle!
  const [relicId] = having(state.run.relics, 'hotCard')
  const attacks = battle.hand.filter((card) => cardOf(card).type === 'attack')
  if (!relicId || battle.turn < battle.hotCardTurn || attacks.length === 0) return
  const { every, rate } = RELICS[relicId].rules!.hotCard!
  battle.hotCard = { uid: pick(state, attacks).uid, rate }
  battle.hotCardTurn = battle.turn + every
  flashRule(state, 'hotCard')
}

/** 手札に来たカードのコストを変える */
export function rollCost(state: GameState, card: CardInstance) {
  const [relicId] = having(state.run.relics, 'randomCost')
  // 邪魔カードは、いつでも決まったコストで払いのけられる
  if (!relicId || cardOf(card).unplayable || cardOf(card).type === 'snare') return
  // 深淵から呼び出したカードは、0コストのまま
  if (state.battle!.fleeting.includes(card.uid)) return
  const { min, max } = RELICS[relicId].rules!.randomCost!
  state.battle!.costs[card.uid] = randomInt(state, min, max)
}

/** 使うのに必要な星屑スター。すべて使うカードも、1つはいる */
export const starPrice = ({ stars }: BattleState, { starCost = 0 }: CardDef) => (starCost === 'all' ? Math.max(1, stars) : starCost)

/** 条件を満たしていれば、追加効果を加えたカード */
function withSynergy(battle: BattleState, instance: CardInstance): CardDef {
  const card = cardOf(instance)
  const { synergy } = card
  if (!synergy || !synergyMet(battle, synergy.when, instance.uid)) return card
  const { effects = [], instead, cost = card.cost } = synergy
  return { ...card, lit: true, cost, effects: instead ? effects : [...card.effects, ...effects] }
}

/** 手札のカードを、今使ったときの内容。表示と実際の処理の両方がこれを使う */
export function handCard(battle: BattleState, instance: CardInstance): CardDef {
  const card = withSynergy(battle, instance)
  const bonus = chainBonus(battle, instance) + (card.forged ? battle.forge : 0) + armBonus(battle, card)
  const rate = hotRate(battle, instance) * (card.type === 'attack' ? battle.attackRate : 1)
  const cards = battle.cardsThisTurn
  const free = battle.freeCards.includes(instance.uid) || (card.freeAfter !== undefined && cards >= card.freeAfter)
  const counted = card.effects.some((e) => (e.kind === 'damage' && (e.per || e.plusPerDevice || e.plusPerCard || e.plusPerStar)) || (e.kind === 'block' && (e.plusPerCard || e.plusPerStar)) || e.kind === 'trade')
  const cost = free ? 0 : (battle.costs[instance.uid] ?? card.cost)
  const fleeting = battle.fleeting.includes(instance.uid)
  if (cost === card.cost && bonus === 0 && rate === 1 && !counted && !fleeting) return card
  const counts = {
    exhausted: battle.exhaustPile.length,
    hand: battle.hand.filter(({ uid }) => uid !== instance.uid).length,
    devices: deviceCount(battle.powers),
    cards,
    stars: battle.stars,
    turrets: turretCount(battle.powers),
    relics: battle.relicCount,
    tricks: battle.tricks,
  }
  return {
    ...card,
    cost,
    exhaust: card.exhaust || fleeting,
    effects: card.effects.map((e) => {
      if (e.kind === 'block' && (e.plusPerCard || e.plusPerStar)) return { ...e, count: e.plusPerCard ? cards : battle.stars }
      if (e.kind === 'trade') return { ...e, count: battle.hand.filter(({ uid, cardId }) => uid !== instance.uid && cardId === e.cardId).length }
      if (e.kind !== 'damage') return e
      const per = e.per ?? (e.plusPerDevice ? 'devices' : e.plusPerCard ? 'cards' : e.plusPerStar ? 'stars' : undefined)
      return { ...e, amount: e.amount + bonus, rate, ...(per && { count: counts[per] }) }
    }),
  }
}
