/** 状態異常のルール。個々の数値は data/statuses.ts にある。 */

import { STATUSES } from '../data/statuses'
import { stampAll } from './stampMath'
import type { Combatant, DamageEffect, Effect, StatusDef } from './types'

export function activeStatuses(unit: Combatant): { def: StatusDef; stacks: number }[] {
  return Object.values(STATUSES)
    .map((def) => ({ def, stacks: unit.statuses[def.id] ?? 0 }))
    .filter(({ stacks }) => stacks > 0)
}

/** 攻撃1回分のダメージ。攻撃側→防御側の順に補正し、最後に1回だけ切り捨てる。 */
export function attackDamage(base: number, attacker: Combatant, defender: Combatant): number {
  let damage = base
  for (const { def, stacks } of activeStatuses(attacker)) damage = def.modifyDealt?.(damage, stacks) ?? damage
  for (const { def, stacks } of activeStatuses(defender)) damage = def.modifyTaken?.(damage, stacks) ?? damage
  return Math.max(0, Math.floor(damage))
}

export function effectDamage(effect: DamageEffect, self: Combatant, foe: Combatant): number {
  const bonus = (effect.plusFoeStatus ? (foe.statuses[effect.plusFoeStatus] ?? 0) : 0) + ((effect.plusPerDevice ?? 0) + (effect.plusPerCard ?? 0) + (effect.plusPerStar ?? 0)) * (effect.count ?? 0)
  const base = effect.amount * (effect.per ? (effect.count ?? 0) : 1) + bonus + (effect.plusBlock ? self.block : 0)
  return stampAll(Math.floor((effect.fixed ? base : attackDamage(base, self, foe)) * (effect.rate ?? 1)), effect.stamps)
}

/** ブロックの効果の、状態異常を反映する前の値 */
export const baseBlock = ({ amount, plusPerCard = 0, plusPerStar = 0, count = 0 }: Extract<Effect, { kind: 'block' }>) => amount + (plusPerCard + plusPerStar) * count

/** 状態異常を反映した、実際に得るブロック */
export function blockGain(base: number, unit: Combatant): number {
  let amount = base
  for (const { def, stacks } of activeStatuses(unit)) amount = def.modifyBlock?.(amount, stacks) ?? amount
  return Math.max(0, Math.floor(amount))
}

/**
 * 持ち主のターン開始・終了時の処理。unit を直接書き換え、HPを失わせた状態異常を返す。
 */
export function tickStatuses(unit: Combatant, timing: 'turnStart' | 'turnEnd'): { def: StatusDef; loss: number }[] {
  const losses: { def: StatusDef; loss: number }[] = []
  for (const { def, stacks } of activeStatuses(unit)) {
    const loss = timing === 'turnStart' ? (def.turnStartHpLoss?.(stacks) ?? 0) : 0
    if (loss > 0) {
      unit.hp = Math.max(0, unit.hp - loss)
      losses.push({ def, loss })
    }
    if (def.decaysAt === timing) unit.statuses[def.id] = stacks - 1
  }
  return losses
}
