import type { RouteAct } from '../game/types'
import type { EnemyTier } from './voyage'

/**
 * 超ロングモードの旅程。世界の頂点から地の底まで、全5幕・50階層を降りていく。
 * 各幕は、もとの世界 (world) の景色・言葉・敵・音をそのまま借りる。長さは、ここに幕を足すだけで変わる。
 *   look  … その世界の何番目の幕の景色を使うか（0始まり）
 *   stage … その世界の何番目の幕の顔ぶれが出るか（0始まり）
 *   bosses … この中から1体が選ばれる。hp と attack は、敵のデータの数値にかける倍率
 */
export const ODYSSEY_ROUTE: RouteAct[] = [
  {
    world: 'fantasy',
    look: 2,
    stage: 0,
    // 終盤に出るはずの神々なので、第1幕に合わせて弱める
    bosses: [
      { id: 'seraphim', hp: 0.65, attack: 0.6 },
      { id: 'zeus', hp: 0.5, attack: 0.6 },
    ],
  },
  { world: 'fantasy', look: 1, stage: 1, bosses: [{ id: 'great-boar', hp: 2, attack: 1.35 }] },
  {
    world: 'ocean',
    look: 1,
    stage: 2,
    bosses: [
      { id: 'kraken', hp: 1.9, attack: 1.3 },
      { id: 'poseidon', hp: 2, attack: 1.3 },
    ],
  },
  {
    world: 'dungeon',
    look: 0,
    stage: 1,
    bosses: [
      { id: 'minotaur', hp: 3.1, attack: 1.6 },
      { id: 'ancient-dragon', hp: 3.2, attack: 1.7 },
    ],
  },
  { world: 'dungeon', look: 2, stage: 2, bosses: [{ id: 'abyss-overlord', hp: 1, attack: 1 }] },
]

/** ボス以外の敵の強さの段階。第4幕から先は、育ちきったデッキに合わせて大きく上がる */
export const ODYSSEY_TIERS: EnemyTier[] = [
  { from: 0, hp: 1, attack: 1 },
  { from: 5, hp: 1.05, attack: 1 },
  { from: 10, hp: 1.15, attack: 1.05 },
  { from: 15, hp: 1.25, attack: 1.1 },
  { from: 20, hp: 1.35, attack: 1.15 },
  { from: 25, hp: 1.5, attack: 1.2 },
  { from: 30, hp: 2.8, attack: 1.8 },
  { from: 35, hp: 3.25, attack: 2 },
  { from: 40, hp: 3.8, attack: 2.2 },
  { from: 45, hp: 4.4, attack: 2.4 },
]
