/** 世界ごとの特殊ルール。battle.ts と engine.ts が、決まった場面でここを呼ぶ。 */

import { CARDS } from '../data/cards'
import { REPAIR_RATIO } from '../data/voyage'
import { WORLDS } from '../data/worlds'
import { canUpgrade } from './deck'
import { applyEffects, popup } from './effects'
import type { GameState, RunState } from './types'

export const worldRules = (run: RunState) => WORLDS[run.worldType].rules

/** 敵の最大HPと攻撃のダメージにかかる倍率 */
export const foeRate = (run: RunState) => worldRules(run).foeRate ?? 1

/** 今、強化できるカード */
export const upgradable = (run: RunState) => run.deck.filter((card) => canUpgrade(card, worldRules(run).endlessUpgrade))

/** 休憩所で回復する、最大HPに対する割合 */
export const repairRatio = (run: RunState) => worldRules(run).repairRatio ?? REPAIR_RATIO

/** 店の値段にかかる倍率 */
export const worldPriceRate = (run: RunState) => worldRules(run).priceRate ?? 1

/** 前のターンから持ち越すエナジー */
export function carriedEnergy(state: GameState): number {
  return worldRules(state.run).carryEnergy ? state.battle!.energy : 0
}

/** エナジーが増えるターンまであと何ターンか。0なら今のターン。そのルールがなければ null */
export function turnsToBonusEnergy(run: RunState, turn: number): number | null {
  const every = worldRules(run).bonusEnergyEvery
  return every ? (every - (turn % every)) % every : null
}

/** 戦闘の初め。解けない状態異常をかけ、邪魔カードを手札に入れる。手札が上限まで増えても必ず入るよう、引く前に入れる */
export function worldBattleStart(state: GameState) {
  const { lastingStatus: status, openingCard: cardId } = worldRules(state.run)
  if (cardId) {
    applyEffects(state, 'player', state.battle!.target, [{ kind: 'addCard', cardId, amount: 1 }])
    popup(state, 'player', CARDS[cardId].name, 'debuff', 1)
  }
  if (status) applyEffects(state, 'player', state.battle!.target, [{ kind: 'status', target: 'self', status, amount: 1 }])
}

/** プレイヤーのターンの初め */
export function worldTurnStart(state: GameState) {
  const battle = state.battle!
  if (turnsToBonusEnergy(state.run, battle.turn) !== 0) return
  battle.energy++
  popup(state, 'player', 'エナジー +1', 'buff', 1)
}

/** プレイヤーのターンの終わり。1減った状態異常を戻し、0にならないようにする */
export function worldTurnEnd(state: GameState) {
  const { lastingStatus: status } = worldRules(state.run)
  const { statuses } = state.battle!.player
  if (status) statuses[status] = Math.max(1, statuses[status] ?? 0)
}
