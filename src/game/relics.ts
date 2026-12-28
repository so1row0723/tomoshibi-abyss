/** レリックとパワーのルール。個々の効果は data/relics.ts と data/powers.ts にある。 */

import { POWERS } from '../data/powers'
import { RELICS } from '../data/relics'
import type { BattleEvent, Effect, RelicHooks } from './types'

const react = (hooks: RelicHooks, event: BattleEvent) =>
  (hooks[event.type] as ((event: BattleEvent) => Effect[]) | undefined)?.(event) ?? []

/**
 * 出来事に反応するレリックと、その効果を調べる。
 * resolving は今まさに効果を処理中のレリックで、自分が起こした出来事には反応させない。
 * これにより、レリック同士の連鎖は起きるが無限には続かない。
 */
export function relicReactions(owned: string[], event: BattleEvent, resolving: string[]) {
  return owned
    .filter((id) => !resolving.includes(id))
    .map((id) => ({ id, effects: react(RELICS[id].hooks, event) }))
    .filter(({ effects }) => effects.length > 0)
}

const sumOf = (powers: Record<string, number>, kind: 'device' | 'repeatsDevices') =>
  Object.entries(powers).reduce((sum, [id, amount]) => (POWERS[id][kind] ? sum + amount : sum), 0)

export const isDevice = (power: string) => !!POWERS[power].device
/** 設置している砲台とドローンの合計 */
export const deviceCount = (powers: Record<string, number>) => sumOf(powers, 'device')
/** 設置している砲台の数 */
export const turretCount = (powers: Record<string, number>) => powers['auto-turret'] ?? 0
/** ターンの終わりに、装置が働く回数 */
export const deviceRuns = (powers: Record<string, number>) => 1 + sumOf(powers, 'repeatsDevices')

/** 出来事に反応するパワー。考え方はレリックと同じ */
export function powerReactions(powers: Record<string, number>, event: BattleEvent, resolving: string[]) {
  return Object.entries(powers)
    .map(([power, amount]) => {
      const effects = react(POWERS[power].hooks(amount), event)
      const runs = POWERS[power].device && event.type === 'turnEnd' ? deviceRuns(powers) : 1
      return { id: `power:${power}`, effects: Array<Effect[]>(runs).fill(effects).flat() }
    })
    .filter(({ id, effects }) => effects.length > 0 && !resolving.includes(id))
}
