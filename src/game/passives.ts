/** 敵の特性の処理。戦闘の決まった場面で battle.ts と effects.ts がここを呼ぶ。 */

import { ENEMIES } from '../data/enemies'
import { PASSIVES } from '../data/passives'
import type { BattleState, EnemyState, PassiveDef } from './types'

export const passiveOf = ({ enemyId, robbed }: Pick<EnemyState, 'enemyId' | 'robbed'>): PassiveDef | undefined =>
  robbed ? undefined : PASSIVES[ENEMIES[enemyId].passive ?? '']

/** 自分のターンの初めに、割れた殻が元に戻る */
export function closeShells({ enemies }: BattleState) {
  for (const enemy of enemies) if (passiveOf(enemy)?.shell) enemy.shell = true
}

/** 殻が閉じていれば割り、抑えたあとのダメージを返す。働かなければ null */
export function crackShell(enemy: EnemyState, damage: number): number | null {
  if (!enemy.shell || damage <= 0) return null
  enemy.shell = false
  return Math.min(damage, passiveOf(enemy)!.shell!)
}

/** この枚数の手札を残して終えると、天秤から受けるダメージ */
export function scaleDamage(enemy: EnemyState, cards: number): number {
  const scales = passiveOf(enemy)?.scales
  return scales && cards >= scales.from ? cards * scales.damage : 0
}
