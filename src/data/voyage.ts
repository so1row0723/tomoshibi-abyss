import type { NodeType, Rarity } from '../game/types'

/** 航海図・金貨・店の数値。航海の長さや稼ぎやすさはここで調整する。マスの名前は themes.ts にある。 */

/** 航海は3幕。各幕の最後の層にボスがいる */
export const ACTS = 3
/** 1つの幕の層の数。ボスを含む */
export const ACT_LAYERS = 10
export const LAYERS = ACTS * ACT_LAYERS
/** その層がある幕（どちらも0始まり） */
export const actOf = (layer: number) => Math.floor(layer / ACT_LAYERS)
/** 1海域ごとの深さ（m） */
export const LAYER_METERS = 350
export const LANES = 4
/** 1つの層のマスが4つになる割合。残りは3つ */
export const FULL_LAYER_RATE = 0.55
/** マス同士を、枝分かれさせずにまっすぐ結ぶ割合。小さいほど分かれ道が増える */
export const STRAIGHT_RATE = 0.2
/** 1つの幕で、道が2つ以上に分かれるマスの数の下限。足りない地図は作り直す */
export const MIN_FORKS = 9
/** 第1幕で、遭遇戦が浅い海の顔ぶれになる海域の数 */
export const SHALLOW_LAYERS = 3

/** 各幕で、すべてのマスが同じ種類になる層（幕の中で0始まり）。出発は戦闘、中盤に宝箱、ボスの手前に休憩所 */
export const FIXED_LAYERS: Record<number, NodeType> = { 0: 'battle', 4: 'chest', [ACT_LAYERS - 2]: 'rest' }

/** ほかの層での、マスの出やすさと、出始める層（幕の中で0始まり） */
export const NODE_WEIGHTS: { type: NodeType; weight: number; fromLayer: number }[] = [
  { type: 'battle', weight: 8, fromLayer: 0 },
  { type: 'event', weight: 6, fromLayer: 1 },
  { type: 'shop', weight: 3, fromLayer: 1 },
  { type: 'rest', weight: 4, fromLayer: 2 },
  { type: 'elite', weight: 3.5, fromLayer: 3 },
]

/** 敵の強さの段階。from の層（0始まり）から先の敵は、HPと攻撃のダメージがこの倍率になる */
export interface EnemyTier {
  from: number
  hp: number
  attack: number
}
export const ENEMY_TIERS: EnemyTier[] = [
  { from: 0, hp: 1, attack: 1 },
  { from: 5, hp: 1.05, attack: 1 },
  { from: 10, hp: 1.15, attack: 1.05 },
  { from: 15, hp: 1.25, attack: 1.1 },
  { from: 20, hp: 1.65, attack: 1.3 },
  { from: 25, hp: 1.85, attack: 1.4 },
]
/** 各幕のボスの倍率 */
export const BOSS_TIERS: Omit<EnemyTier, 'from'>[] = [
  { hp: 1, attack: 1 },
  { hp: 1.4, attack: 1.1 },
  { hp: 2.7, attack: 1.5 },
]
/** 幕のボスを倒したとき、最大HPのうち回復する割合 */
export const ACT_HEAL = 0.5

/** 戦闘で得る金貨の範囲 [最小, 最大] */
export const GOLD_REWARD: Record<'battle' | 'elite' | 'boss', [number, number]> = {
  battle: [22, 32],
  elite: [42, 56],
  boss: [80, 100],
}

/** 道中の宝箱に入っている金貨 */
export const CHEST_GOLD: [number, number] = [35, 50]
/** 出せるレリックが残っていないとき、かわりに得る金貨 */
export const RELIC_SUBSTITUTE_GOLD = 80

export const STARTING_GOLD = 50
/** 無人島の修理で回復する割合 */
export const REPAIR_RATIO = 0.3

export const SHOP_CARDS = 4
export const SHOP_RELICS = 2
export const CARD_PRICE: Record<Rarity, number> = { common: 35, uncommon: 55, rare: 90 }
export const RELIC_PRICE = 95
/** 値段の上下の幅 */
export const PRICE_SPREAD = 0.12
export const REMOVAL_PRICE = 45
export const REMOVAL_PRICE_STEP = 20
