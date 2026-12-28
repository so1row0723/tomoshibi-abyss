import type { BaseWorld, Bestiary, EncounterDef, EncounterTier, EnemyDef } from '../../game/types'
import { DUNGEON } from './dungeon'
import { FANTASY } from './fantasy'
import { OCEAN } from './ocean'
import { ABYSS_OVERLORD } from './odyssey'
import { WASTELAND } from './wasteland'

/**
 * 世界ごとの敵をまとめて引けるようにする。敵の数値はこのフォルダの ocean.ts などに、
 * 絵は components/ の oceanEnemyArt.tsx などに、同じ id で書く。
 */
const BESTIARIES: Record<BaseWorld, Bestiary> = {
  ocean: OCEAN,
  dungeon: DUNGEON,
  fantasy: FANTASY,
  wasteland: WASTELAND,
}

const all = Object.values(BESTIARIES)

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(
  [...all.flatMap(({ enemies }) => enemies), ABYSS_OVERLORD].map((enemy) => [enemy.id, enemy]),
)

/** 敵の id だけなら、その1体だけが出る戦闘とみなす */
const encounterOf = (entry: string | EncounterDef): EncounterDef =>
  typeof entry === 'string' ? { id: entry, name: ENEMIES[entry].name, enemies: [{ id: entry }] } : entry

export const ENCOUNTERS: Record<string, EncounterDef> = Object.fromEntries(
  [...all.flatMap(({ encounters }) => Object.values(encounters).flat()), ABYSS_OVERLORD.id]
    .map(encounterOf)
    .map((encounter) => [encounter.id, encounter]),
)

const idsOf = ({ encounters }: Bestiary) =>
  Object.fromEntries(
    Object.entries(encounters).map(([tier, entries]) => [tier, entries.map((entry) => encounterOf(entry).id)]),
  ) as Record<EncounterTier, string[]>

/** 戦績に並べるボス。最後は、超ロングモードの50階層目で待つ */
export const BOSS_IDS = [...all.flatMap(({ encounters: { gate, boss } }) => [...gate, ...boss]).map((entry) => encounterOf(entry).id), ABYSS_OVERLORD.id]

/** 世界と深さごとの出現候補。値は encounterId */
export const ENCOUNTER_POOLS: Record<BaseWorld, Record<EncounterTier, string[]>> = {
  ocean: idsOf(BESTIARIES.ocean),
  dungeon: idsOf(BESTIARIES.dungeon),
  fantasy: idsOf(BESTIARIES.fantasy),
  wasteland: idsOf(BESTIARIES.wasteland),
}
