import type { Rarity } from '../game/types'

/** 役職と性格の専用カードは、共通カードよりこの倍率だけ出やすい */
export const OWN_CARD_WEIGHT = 1.5

/** weights は、第1幕・第2幕・第3幕より先での、カード1枚ごとの出やすさ。枠の色は index.css の .rarity-* にある。 */
export const RARITIES: Record<Rarity, { name: string; weights: [number, number, number] }> = {
  common: { name: 'コモン', weights: [10, 6, 3] },
  uncommon: { name: 'アンコモン', weights: [6, 8, 8] },
  rare: { name: 'レア', weights: [2, 4, 7] },
}
