/** 足元のアイコンから、奪えるものを選ぶ。 */

import { passiveOf } from './passives'
import { activeStatuses } from './statuses'
import type { Combatant, EnemyState, Loot, LootMark } from './types'

/** 奪えるものと、その数字 */
export type MarkedLoot = Loot & { mark: LootMark; amount: number }

/** 奪えるもののすべて。筋力などのバフ、トゲ、ブロック、デバフの順に並ぶ */
export function lootsOf(unit: Combatant | EnemyState): MarkedLoot[] {
  const [buffs, debuffs] = [true, false].map((buff) =>
    activeStatuses(unit)
      .filter(({ def }) => (def.kind === 'buff') === buff)
      .map(({ def: { id, name }, stacks }): MarkedLoot => ({
        mark: id,
        name,
        amount: stacks,
        // デバフは、自分から引っこ抜いたものも、敵全体に押し付ける
        effect: buff ? { kind: 'status', target: 'self', status: id, amount: stacks } : { kind: 'status', target: 'foe', status: id, amount: stacks, all: true },
      })),
  )
  const thorns = 'enemyId' in unit && passiveOf(unit)?.thorns
  return [
    ...buffs,
    ...(thorns ? [{ mark: 'thorns' as const, name: 'トゲ', amount: thorns, effect: { kind: 'power' as const, power: 'stolen-thorns', amount: thorns } }] : []),
    ...(unit.block > 0 ? [{ mark: 'block' as const, name: 'ブロック', amount: unit.block, effect: { kind: 'block' as const, amount: unit.block } }] : []),
    ...debuffs,
  ]
}

/** 選ばずに奪うときの1つ。何もなければ null */
export const lootOf = (enemy: EnemyState): MarkedLoot | null => lootsOf(enemy)[0] ?? null

/** 取り上げる。wanted がなければ、いちばん先に並ぶもの */
export function takeLoot(unit: Combatant | EnemyState, wanted?: LootMark): Loot | null {
  const loot = lootsOf(unit).find(({ mark }) => !wanted || mark === wanted)
  if (!loot) return null
  const { mark, name, effect } = loot
  if (mark === 'block') unit.block = 0
  else if (mark !== 'thorns') unit.statuses[mark] = 0
  else if ('enemyId' in unit) unit.robbed = true
  return { name, effect }
}
