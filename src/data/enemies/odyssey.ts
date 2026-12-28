import type { EnemyDef } from '../../game/types'
import { block, damage, gain, inflict, snareDraw } from '../effects'

/**
 * 超ロングモードの50階層目だけに現れる、全世界の創造主。これまでに通った世界の力を、天から地へと順に使う。
 * 倍率はかからず、ここに書いた数値がそのまま出る。
 */
export const ABYSS_OVERLORD: EnemyDef = {
  id: 'abyss-overlord',
  name: '深淵の創造主・アビスオーバーロード',
  maxHp: 1200,
  passive: 'world-memory',
  moves: [
    { name: '天空の裁き', effects: [damage(20), inflict('weak', 2)] },
    { name: '精霊の呪縛', effects: [block(30), inflict('poison', 5), inflict('vulnerable', 2)] },
    { name: '深海の大渦', effects: [damage(6, 4), inflict('curse', 2)] },
    { name: '奈落の業火', effects: [damage(14), snareDraw('burn', 3)] },
    { name: '創世の鼓動', effects: [block(40), gain('strength', 3), inflict('doom', 2)] },
    { name: '万象終焉', ultimate: true, effects: [damage(55)] },
  ],
}
