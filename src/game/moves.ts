/** 敵の次の行動。予告も実際の攻撃も、ここの内容を使う。 */

import { ENEMIES } from '../data/enemies'
import { stampAll } from './stampMath'
import type { Effect, EnemyMove, EnemyState, Stamp } from './types'

/** 予告の数字に押されたスタンプを、効果に写す */
function stamped(effect: Effect, stamps?: Stamp[]): Effect {
  if (!stamps) return effect
  // 攻撃は、筋力や弱体まで含めた、見えている数字を書き換える
  if (effect.kind === 'damage') return { ...effect, stamps }
  return 'amount' in effect && typeof effect.amount === 'number' ? ({ ...effect, amount: stampAll(effect.amount, stamps) } as Effect) : effect
}

/** 次の行動。攻撃のダメージには、層ごとの倍率と、スタンプの書き換えが反映してある */
export function nextEnemyMove({ enemyId, moveIndex, power, stamps }: EnemyState): EnemyMove {
  const { moves } = ENEMIES[enemyId]
  const move = moves[moveIndex % moves.length]
  if (power === 1 && !stamps) return move
  return {
    ...move,
    effects: move.effects.map((e, at) => stamped(e.kind === 'damage' ? { ...e, amount: Math.round(e.amount * power) } : e, stamps?.[at])),
  }
}

/** 次の必殺技と、それが来るまでのターン数（0なら今回）。必殺技がなければ null */
export function upcomingUltimate(enemy: EnemyState): { name: string; turns: number } | null {
  const { moves } = ENEMIES[enemy.enemyId]
  for (let turns = 0; turns < moves.length; turns++) {
    const move = moves[(enemy.moveIndex + turns) % moves.length]
    if (move.ultimate) return { name: move.name, turns }
  }
  return null
}
