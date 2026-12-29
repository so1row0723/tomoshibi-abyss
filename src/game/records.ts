/** これまでの戦績。航海をまたいで残る唯一のデータで、保存は useRecords.ts が受け持つ。 */

import { CARDS } from '../data/cards'
import { RELICS } from '../data/relics'
import { ROLE_LIST, ROLES } from '../data/roles'
import { WORLD_LIST, WORLDS } from '../data/worlds'
import { currentNode } from './map'
import type { GameState, RoleId, WorldType } from './types'

export interface Records {
  /** 冒険回数（出航した回数） */
  voyages: number
  /** 勝った戦闘の数。ボスも含む */
  battlesWon: number
  /** 最も深く進んだ海域。1始まりで、0は未出航 */
  deepest: number
  /** 倒したボスの encounterId ごとの回数 */
  bossKills: Record<string, number>
  /** 役職と世界の組み合わせ（clearKey）ごとの、制覇した回数 */
  clears: Record<string, number>
  /** 手に入れたことのあるカードとレリックの id */
  cards: string[]
  relics: string[]
  /** 解放した隠し役職と、隠された世界の id */
  unlocked: string[]
  /** 「空間の道化師」で続けて制覇した回数。タイトルの月の絵柄が変わる。ほかの役職で制覇すると0に戻る */
  jesterClearCount: number
}

export const EMPTY_RECORDS: Records = { voyages: 0, battlesWon: 0, deepest: 0, bossKills: {}, clears: {}, cards: [], relics: [], unlocked: [], jesterClearCount: 0 }

export const totalBossKills = ({ bossKills }: Records) => Object.values(bossKills).reduce((sum, n) => sum + n, 0)

const JESTER: RoleId = 'trickster'

export const clearKey = (role: RoleId, world: string) => `${role}/${world}`

/** まだ解放していない隠し役職か */
export const isLocked = ({ unlocked }: Records, role: RoleId) => !!ROLES[role].secret && !unlocked.includes(role)

/** いま選べる役職 */
export const openRoles = (records: Records) => ROLE_LIST.filter(({ id }) => !isLocked(records, id))

/** まだゲートの開いていない、隠された世界か */
export const isWorldLocked = ({ unlocked }: Records, world: WorldType) => !!WORLDS[world].secret && !unlocked.includes(world)

/** いま旅立てる世界 */
export const openWorlds = (records: Records) => WORLD_LIST.filter(({ id }) => !isWorldLocked(records, id))

/** 選べる役職と世界の組み合わせのうち、制覇した数と全体の数 */
export const clearProgress = (records: Records) => {
  const roles = openRoles(records)
  const worlds = openWorlds(records)
  return {
    done: roles.flatMap(({ id }) => worlds.filter((world) => records.clears[clearKey(id, world.id)] > 0)).length,
    total: roles.length * worlds.length,
  }
}

/** その世界を制覇した役職。特別なバッジは、1つでもあれば付く */
export const clearedRoles = ({ clears }: Records, world: string) => ROLE_LIST.filter(({ id }) => clears[clearKey(id, world)] > 0)

/** 図鑑のうち、手に入れたことのある数と全体の数。なくなったカードの記録は数えない */
export const collection = ({ cards, relics }: Records) => {
  const have = (known: string[], all: object) => ({ have: known.filter((id) => id in all).length, total: Object.keys(all).length })
  const found = { cards: have(cards, CARDS), relics: have(relics, RELICS) }
  // 1つでも欠けていれば100%と出さないよう、切り捨てる
  const percent = Math.floor(((found.cards.have + found.relics.have) * 100) / (found.cards.total + found.relics.total))
  return { ...found, percent }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) > 0 ? (value as number) : 0)

const counts = (value: unknown) => Object.fromEntries(Object.entries(isObject(value) ? value : {}).map(([id, n]) => [id, count(n)]))
const ids = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((id) => typeof id === 'string'))] : [])

/** 保存されていた文字列を読む。壊れた項目だけを0に戻し、残りは生かす。 */
export function parseRecords(json: string | null): Records {
  let data: unknown
  try {
    data = JSON.parse(json ?? '')
  } catch {
    return EMPTY_RECORDS
  }
  if (!isObject(data)) return EMPTY_RECORDS
  const clears = counts(data.clears)
  return {
    voyages: count(data.voyages),
    battlesWon: count(data.battlesWon),
    deepest: count(data.deepest),
    bossKills: counts(data.bossKills),
    clears,
    cards: ids(data.cards),
    relics: ids(data.relics),
    unlocked: ids(data.unlocked),
    // 回数を数え始める前の記録は、世界ごとの制覇の数から引き継ぐ
    jesterClearCount:
      data.jesterClearCount === undefined
        ? WORLD_LIST.reduce((sum, { id }) => sum + (clears[clearKey(JESTER, id)] ?? 0), 0)
        : count(data.jesterClearCount),
  }
}

/** known に、まだない id を足す。足すものがなければ同じ配列を返す */
const learn = (known: string[], found: string[]) => {
  const fresh = [...new Set(found)].filter((id) => !known.includes(id))
  return fresh.length > 0 ? [...known, ...fresh] : known
}

/** 隠し役職の解放まで。はじめから選べる役職のうち、条件の世界を制覇した数と全体の数 */
export const secretProgress = (records: Records, role: RoleId) => {
  const known = ROLE_LIST.filter(({ secret }) => !secret)
  const { world } = ROLES[role].secret!
  return { done: known.filter(({ id }) => records.clears[clearKey(id, world)] > 0).length, total: known.length }
}

/** 隠し役職か、隠された世界を解放する */
export function unlockSecret(records: Records, ...found: string[]): Records {
  const unlocked = learn(records.unlocked, found)
  return unlocked === records.unlocked ? records : { ...records, unlocked }
}

/** 条件の世界を制覇していれば、隠し役職と隠された世界を解放する */
const grantSecrets = (records: Records) => {
  const cleared = (world: WorldType) => clearedRoles(records, world).length > 0
  const roles = ROLE_LIST.filter(({ id, secret }) => {
    if (!secret) return false
    const { done, total } = secretProgress(records, id)
    return done === total
  })
  const worlds = WORLD_LIST.filter(({ secret }) => secret?.requires.every(cleared))
  return unlockSecret(records, ...[...roles, ...worlds].map(({ id }) => id))
}

/** 窓の幽霊船の id。条件を待たずに解放したことを、unlocked に残す */
const GHOST_SHIP = 'ghost-ship'

/** 家の窓に、幽霊船が来ているか。「幽霊船の召喚士」で、どれか1つの世界を制覇すると来る */
export const hasGhostShip = ({ clears, unlocked }: Records) =>
  unlocked.includes(GHOST_SHIP) || WORLD_LIST.some(({ id }) => clears[clearKey('summoner', id)] > 0)
export const unlockGhostShip = (records: Records) => unlockSecret(records, GHOST_SHIP)

/** 持っているカードとレリックを図鑑に記す。戦闘中に作られるカードは、手札に来たときに記す */
function collect(records: Records, { run, battle }: GameState): Records {
  const cards = learn(records.cards, [...run.deck, ...(battle?.hand ?? [])].map(({ cardId }) => cardId))
  const relics = learn(records.relics, run.relics)
  return cards === records.cards && relics === records.relics ? records : { ...records, cards, relics }
}

/** 1つの操作の前後を比べて戦績を進める。変化がなければ同じ records を返す。 */
export const advanceRecords = (records: Records, before: GameState, after: GameState): Records =>
  grantSecrets(collect(advanceVoyage(records, before, after), after))

function advanceVoyage(records: Records, before: GameState, after: GameState): Records {
  if (before.phase === 'home' && after.phase === 'blessing') return { ...records, voyages: records.voyages + 1 }

  if (before.phase === 'map' && after.run.path.length > before.run.path.length) {
    const depth = currentNode(after.run)!.layer + 1
    return depth > records.deepest ? { ...records, deepest: depth } : records
  }

  if (before.phase === 'battle' && (after.phase === 'reward' || after.phase === 'encore' || after.phase === 'victory')) {
    const won = { ...records, battlesWon: records.battlesWon + 1 }
    if (after.phase === 'reward' && !after.reward?.boss) return won
    const boss = after.battle!.encounterId
    const bossKills = { ...records.bossKills, [boss]: (records.bossKills[boss] ?? 0) + 1 }
    // 制覇になるのは、最後の幕のボスを倒したときだけ
    if (after.phase !== 'victory') return { ...won, bossKills }
    const key = clearKey(after.run.role, after.run.worldType)
    return {
      ...won,
      bossKills,
      clears: { ...records.clears, [key]: (records.clears[key] ?? 0) + 1 },
      jesterClearCount: after.run.role === JESTER ? records.jesterClearCount + 1 : 0,
    }
  }
  return records
}
