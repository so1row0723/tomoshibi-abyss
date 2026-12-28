/** カードの追加効果（synergy）の条件と、手札で光らせるかどうか。 */

import { AWAKENING, POWERS } from '../data/powers'
import { cardOf } from './deck'
import { deviceCount } from './relics'
import type { BattleState, CardDef, SynergyCondition } from './types'

/** uid のカードを、今狙っている敵に使うとしたときに、条件を満たしているか */
export function synergyMet(battle: BattleState, when: SynergyCondition, uid: number): boolean {
  const others = battle.hand.filter((card) => card.uid !== uid)
  switch (when.kind) {
    case 'hurt':
      return battle.hurtThisTurn
    case 'block':
      return battle.player.block >= when.atLeast
    case 'foeHas':
      return (battle.enemies[battle.target].statuses[when.status] ?? 0) > 0
    case 'devices':
      return deviceCount(battle.powers) >= when.atLeast
    case 'holding':
      return others.some(({ cardId }) => cardId === when.cardId)
    case 'holdingAttack':
      return others.some((card) => cardOf(card).type === 'attack')
    case 'forged':
      return battle.forge > 0
    case 'awakened':
      return !!battle.powers[AWAKENING]
    case 'loneAttack':
      return !others.some((card) => cardOf(card).type === 'attack')
  }
}

/** 今使うと、追加効果か、得ているパワーが働くカードか。card は handCard の結果を渡す */
export const shines = ({ powers }: BattleState, card: CardDef) =>
  !!card.lit || Object.keys(powers).some((id) => POWERS[id].boosts?.(card))
