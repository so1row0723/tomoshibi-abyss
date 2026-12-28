/** カードがどの状態異常や用語に関わるかを、効果の定義と説明文から読み取る。 */

import { type KeywordId, KEYWORDS } from '../data/keywords'
import { POWERS } from '../data/powers'
import type { CardDef, Effect, StatusId } from './types'

/** 条件しだいで起きる効果も含めた、カードのすべての効果 */
const allEffects = ({ effects, synergy }: Pick<CardDef, 'effects' | 'synergy'>): Effect[] =>
  [...effects, ...(synergy?.effects ?? [])].flatMap((e) => (e.kind === 'exhaustPick' ? [e, ...e.attack, ...e.other] : e.kind === 'trap' ? [e, ...e.effects] : [e]))

/** 付与するものと、威力の計算に使うもの（毒脈穿ちの毒など）。効果の順で、重複はまとめる */
export function cardStatuses(card: Pick<CardDef, 'effects' | 'synergy'>): StatusId[] {
  const ids = allEffects(card).flatMap((effect) => {
    if (effect.kind === 'status' || effect.kind === 'multiply' || effect.kind === 'trigger') return [effect.status]
    if (effect.kind === 'damage' && effect.plusFoeStatus) return [effect.plusFoeStatus]
    if (effect.kind === 'draw' && effect.perFoeWith) return [effect.perFoeWith]
    if (effect.kind === 'power') return POWERS[effect.power].status ?? []
    return []
  })
  return [...new Set(ids)]
}

const cardsMadeBy = (effect: Effect): string[] => {
  if (effect.kind === 'addCard' || effect.kind === 'trade' || effect.kind === 'hone') return [effect.cardId]
  if (effect.kind === 'split') return effect.cards
  if (effect.kind === 'copyCard') return [effect.cardId]
  const makes = effect.kind === 'power' && POWERS[effect.power].makes
  return makes ? [makes] : []
}

/** このカードが手札に加えるか、手札から使うカード */
export const madeCards = (...cards: CardDef[]): string[] => [
  ...new Set(cards.flatMap((card) => allEffects(card).flatMap(cardsMadeBy))),
]

/** 初めての人に補足がいる用語。何枚か渡すと、重複をまとめる */
const usesDevices = (card: CardDef) =>
  card.synergy?.when.kind === 'devices' ||
  allEffects(card).some(
    (e) =>
      e.kind === 'deployRandom' ||
      (e.kind === 'damage' && (e.plusPerDevice || e.per === 'devices' || e.per === 'turrets')) || (e.kind === 'power' && (POWERS[e.power].device || POWERS[e.power].usesDevices || POWERS[e.power].repeatsDevices)),
  )

const usesStars = ({ starCost, effects }: CardDef) =>
  starCost !== undefined || effects.some((e) => e.kind === 'stars' || e.kind === 'scry' || (e.kind === 'exhaustPick' && !!e.starsPerCost) || ((e.kind === 'damage' || e.kind === 'block') && !!e.plusPerStar) || (e.kind === 'power' && POWERS[e.power].stars))
const usesForge = ({ forged, effects }: CardDef) => forged || effects.some((e) => e.kind === 'forge' || (e.kind === 'power' && POWERS[e.power].forges))

const uses = (card: CardDef, kind: Effect['kind']) => allEffects(card).some((e) => e.kind === kind)

const usesArm = (card: CardDef) =>
  allEffects(card).some((e) => e.kind === 'summon' || e.kind === 'armMaxHp' || e.kind === 'sacrifice' || (e.kind === 'damage' && e.arm))

export const cardTerms = (...cards: CardDef[]): KeywordId[] => [
  ...new Set(cards.flatMap((card): KeywordId[] => [
      ...cardStatuses(card),
      ...(card.synergy?.when.kind === 'foeHas' ? [card.synergy.when.status] : []),
      ...cardStatuses({ effects: card.held ?? [] }),
      ...(card.compels ? ['compel' as const] : []),
      ...(card.blocksDraw ? ['noDraw' as const] : []),
      ...(card.unplayable ? ['unplayable' as const] : []),
      ...(card.growOnKill ? ['grow' as const] : []),
      ...(usesDevices(card) ? ['device' as const] : []),
      ...(usesArm(card) ? ['arm' as const] : []),
      ...(usesStars(card) ? ['star' as const] : []),
      ...(usesForge(card) ? ['forge' as const] : []),
      ...(uses(card, 'awaken') || card.synergy?.when.kind === 'awakened' ? ['awaken' as const] : []),
      ...(uses(card, 'trap') ? ['trap' as const] : []),
      ...(uses(card, 'stamp') ? ['stamp' as const] : []),
      ...(allEffects(card).some((e) => e.kind === 'split' && e.halve) ? ['halve' as const] : []),
      ...(uses(card, 'steal') ? ['steal' as const] : []),
      ...(allEffects(card).some((e) => e.kind === 'damage' && e.per === 'tricks') ? ['trick' as const] : []),
      ...(card.exhaust || uses(card, 'split') ? ['exhaust' as const] : []),
    ]),
  ),
]

export interface TextPart {
  text: string
  keyword?: KeywordId
}

const PATTERN = new RegExp(`(${KEYWORDS.map(({ pattern }) => pattern).join('|')})`)
const MATCHERS = KEYWORDS.map(({ id, pattern }) => ({ id, whole: new RegExp(`^(?:${pattern})$`) }))

/** 「敵に毒3」を「敵に」と「毒3」に分ける。数値もキーワードに含める */
export const splitKeywords = (line: string): TextPart[] =>
  line
    .split(PATTERN)
    // 分けた結果は、ふつうの文とキーワードが交互に並ぶ
    .map((text, i): TextPart => (i % 2 ? { text, keyword: MATCHERS.find(({ whole }) => whole.test(text))!.id } : { text }))
    .filter(({ text }) => text !== '')
