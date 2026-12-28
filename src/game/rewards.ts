/** 戦利品と闇市の品揃え。 */

import { CARDS, rewardPool } from '../data/cards'
import { OWN_CARD_WEIGHT, RARITIES } from '../data/rarities'
import { BOSS_RELICS, relicPool, RELICS } from '../data/relics'
import {
  ACT_HEAL,
  actOf,
  CARD_PRICE,
  CHEST_GOLD,
  GOLD_REWARD,
  PRICE_SPREAD,
  RELIC_PRICE,
  RELIC_SUBSTITUTE_GOLD,
  REMOVAL_PRICE,
  REMOVAL_PRICE_STEP,
  SHOP_CARDS,
  SHOP_RELICS,
} from '../data/voyage'
import { actsOf } from '../data/worlds'
import { currentNode } from './map'
import { ruleRate } from './relicRules'
import { pick, pickWeighted, random, randomInt, shuffle } from './rng'
import type { EventGain, GameState, Rarity, RunState, ShopItem } from './types'
import { worldPriceRate } from './worldRules'

export const REWARD_CHOICES = 3
export const RELIC_CHOICES = 2
export const BOSS_RELIC_CHOICES = 3

/** まだ持っていないレリックから重複なしに選ぶ。 */
export function rollRelics(state: GameState, count: number): string[] {
  const unowned = relicPool(state.run.role).filter((id) => !state.run.relics.includes(id))
  return shuffle(state, unowned).slice(0, count)
}

/**
 * まだ持っていないレリックを1つ得る。rarities のものが残っていなければほかのレアリティから、
 * 1つも残っていなければ、かわりに金貨を得る。
 */
export function gainRelic(state: GameState, rarities: Rarity[] = []): EventGain {
  const { run } = state
  const unowned = relicPool(run.role).filter((id) => !run.relics.includes(id))
  const wanted = unowned.filter((id) => rarities.includes(RELICS[id].rarity))
  if (unowned.length === 0) {
    run.gold += RELIC_SUBSTITUTE_GOLD
    return { kind: 'gold', amount: RELIC_SUBSTITUTE_GOLD }
  }
  const id = pick(state, wanted.length > 0 ? wanted : unowned)
  run.relics.push(id)
  return { kind: 'relic', id }
}

/** 道中の宝箱を開ける */
export function openChest(state: GameState) {
  const amount = randomInt(state, ...CHEST_GOLD)
  state.run.gold += amount
  state.chest = { opened: true, gains: [{ kind: 'gold', amount }, gainRelic(state)] }
}

/** 幕が進むほど、レアリティの高いカードが出やすくなる。第3幕から先は同じ */
const cardWeight = (id: string, act: number) =>
  RARITIES[CARDS[id].rarity].weights[Math.min(act, 2)] * (CARDS[id].owner === 'common' ? 1 : OWN_CARD_WEIGHT)

/** 共通カードと今の役職・性格の専用カードから、レアリティの重みで、重複なしに選ぶ。 */
export function rollCards(state: GameState, count: number, rarities?: Rarity[]): string[] {
  const pool = rewardPool(state.run.role, state.run.personality).filter((id) => !rarities || rarities.includes(CARDS[id].rarity))
  const act = actOf(currentNode(state.run)?.layer ?? 0)
  const picked: string[] = []
  while (picked.length < count) {
    const rest = pool.filter((id) => !picked.includes(id))
    picked.push(pickWeighted(state, rest, (id) => cardWeight(id, act)))
  }
  return picked
}

const rollBossRelics = (state: GameState) =>
  shuffle(state, BOSS_RELICS.filter((id) => !state.run.relics.includes(id))).slice(0, BOSS_RELIC_CHOICES)

/** 幕の変わり目に傷を癒やし、回復した量を返す */
function restBetweenActs(run: RunState): number {
  const healed = Math.min(run.maxHp - run.hp, Math.ceil(run.maxHp * ACT_HEAL))
  run.hp += healed
  return healed
}

/** 宝箱の底のカード。アンコモン以上だけから選べる */
export function offerChestCards(state: GameState) {
  state.phase = 'reward'
  state.chest = null
  state.reward = { gold: 0, cards: rollCards(state, REWARD_CHOICES, ['uncommon', 'rare']), relics: [] }
}

/** 勝利後の処理。最後の幕のボスなら航海の終わり。その前の幕のボスならボスレリック、エリートならレリックが付く。 */
export function grantReward(state: GameState) {
  const node = currentNode(state.run)
  const boss = node?.type === 'boss'
  const act = actOf(node?.layer ?? 0)
  if (boss && act === actsOf(state.run.worldType) - 1) {
    state.phase = 'victory'
    return
  }
  const elite = node?.type === 'elite'
  const { relics } = state.run
  const gold = Math.round(randomInt(state, ...GOLD_REWARD[boss ? 'boss' : elite ? 'elite' : 'battle']) * ruleRate(relics, 'goldRate'))
  state.run.gold += gold
  state.phase = 'reward'
  state.reward = {
    gold,
    cards: rollCards(state, REWARD_CHOICES, boss ? ['uncommon', 'rare'] : undefined),
    relics: boss ? rollBossRelics(state) : elite ? rollRelics(state, RELIC_CHOICES) : [],
    ...(boss && { boss: { act, healed: restBetweenActs(state.run) } }),
  }
}

function priced(state: GameState, id: string, base: number): ShopItem {
  const factor = 1 + (random(state) * 2 - 1) * PRICE_SPREAD
  return { id, price: Math.round(base * factor * ruleRate(state.run.relics, 'priceRate') * worldPriceRate(state.run)), sold: false }
}

export function openShop(state: GameState) {
  state.phase = 'shop'
  state.shop = {
    cards: rollCards(state, SHOP_CARDS).map((id) => priced(state, id, CARD_PRICE[CARDS[id].rarity])),
    relics: rollRelics(state, SHOP_RELICS).map((id) => priced(state, id, RELIC_PRICE)),
    removalUsed: false,
  }
}

/** カードを破棄する料金。使うたびに上がる。 */
export const removalPrice = (run: RunState) => Math.round((REMOVAL_PRICE + run.removals * REMOVAL_PRICE_STEP) * worldPriceRate(run))
