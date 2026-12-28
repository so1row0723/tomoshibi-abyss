import type { RouteAct } from '../game/types'
import { BOSS_TIERS } from './voyage'

/**
 * 超ハードモードの旅程。いちばん熱い場所だけを巡る、全3幕・30階層。
 * 景色・敵・音は、もとの世界 (world) から借りる。ルールは worlds.ts、言葉は themes.ts にある。
 */
const atTier = (act: number, ids: string[]) => ids.map((id) => ({ id, ...BOSS_TIERS[act] }))

/** 第2幕と第3幕に出る大ボス。同じ航海で、同じボスには二度会わない */
export const PURGATORY_BOSSES = ['kraken', 'poseidon', 'ancient-dragon', 'minotaur', 'seraphim', 'zeus', 'rad-behemoth', 'juggernaut']

export const PURGATORY_ROUTE: RouteAct[] = [
  { world: 'wasteland', look: 1, stage: 0, bosses: atTier(0, ['reef-hermit', 'gate-golem', 'great-boar', 'junk-baron']) },
  { world: 'dungeon', look: 1, stage: 1, bosses: atTier(1, PURGATORY_BOSSES) },
  { world: 'dungeon', look: 2, stage: 2, bosses: atTier(2, PURGATORY_BOSSES) },
]
