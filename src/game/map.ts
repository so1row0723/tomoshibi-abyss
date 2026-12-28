/** 航海図の作成と、進める先の判定。 */

import { ENCOUNTER_POOLS } from '../data/enemies'
import { themeOf } from '../data/themes'
import {
  ACT_LAYERS,
  ACTS,
  actOf,
  BOSS_TIERS,
  ENEMY_TIERS,
  type EnemyTier,
  FIXED_LAYERS,
  FULL_LAYER_RATE,
  LANES,
  MIN_FORKS,
  NODE_WEIGHTS,
  STRAIGHT_RATE,
} from '../data/voyage'
import { actsOf, realmOf, WORLDS } from '../data/worlds'
import { pick, pickWeighted, random, randomInt, shuffle } from './rng'
import type { MapNode, NodeType, RouteAct, RunState, VoyageMap, WorldType } from './types'

type Rng = { rng: number }

/** 1つの幕の、ボスより手前の層の数 */
const OPEN_LAYERS = ACT_LAYERS - 1

/** 1つの層で、マスを置くレーン。4つすべてか、どれか1つを空ける */
function chooseLanes(state: Rng): number[] {
  const lanes = Array.from({ length: LANES }, (_, lane) => lane)
  if (random(state) < FULL_LAYER_RATE) return lanes
  const empty = randomInt(state, 0, LANES - 1)
  return lanes.filter((lane) => lane !== empty)
}

/**
 * 隣り合う2つの層を結ぶ。左端同士から始め、どちらか一方か両方を1つずつ右へずらしながら
 * 線を引いていくので、線は交差せず、行き止まりもたどり着けないマスもできない。
 */
function connect(state: Rng, upper: MapNode[], lower: MapNode[]) {
  let [i, j] = [0, 0]
  upper[0].next.push(lower[0].id)
  while (i < upper.length - 1 || j < lower.length - 1) {
    const steps = [
      { di: 1, dj: 1, weight: STRAIGHT_RATE },
      { di: 1, dj: 0, weight: (1 - STRAIGHT_RATE) / 2 },
      { di: 0, dj: 1, weight: (1 - STRAIGHT_RATE) / 2 },
    ].filter(
      ({ di, dj }) =>
        i + di < upper.length &&
        j + dj < lower.length &&
        // 2つ以上離れたレーンへは飛ばない
        Math.abs(upper[i + di].lane - lower[j + dj].lane) <= 1,
    )
    const { di, dj } = pickWeighted(state, steps, (step) => step.weight)
    i += di
    j += dj
    upper[i].next.push(lower[j].id)
  }
}

/** layer は幕の中での層 */
function chooseType(state: Rng, layer: number, parents: NodeType[]): NodeType {
  if (FIXED_LAYERS[layer]) return FIXED_LAYERS[layer]
  const options = NODE_WEIGHTS.filter(
    ({ type, fromLayer }) =>
      layer >= fromLayer &&
      // 戦闘以外が続くことはなく、必ず休める層の直前にも休憩所は置かない
      (type === 'battle' || !parents.includes(type)) &&
      type !== FIXED_LAYERS[layer + 1],
  )
  return pickWeighted(state, options, (option) => option.weight).type
}

/** 1つの幕のマス。firstId は、最初のマスに付ける番号 */
function buildAct(state: Rng, act: number, firstId: number): MapNode[] {
  const nodes: MapNode[] = []
  const top = act * ACT_LAYERS
  const layers = Array.from({ length: OPEN_LAYERS }, (_, layer) =>
    chooseLanes(state).map((lane) => {
      const node: MapNode = { id: firstId + nodes.length, layer: top + layer, lane, type: 'battle', next: [] }
      nodes.push(node)
      return node
    }),
  )
  const boss: MapNode = { id: firstId + nodes.length, layer: top + OPEN_LAYERS, lane: 0, type: 'boss', next: [] }
  layers.forEach((layer, i) => {
    if (i < OPEN_LAYERS - 1) connect(state, layer, layers[i + 1])
    else for (const node of layer) node.next = [boss.id]
  })
  for (const node of nodes) {
    const parents = nodes.filter((n) => n.next.includes(node.id)).map((n) => n.type)
    node.type = chooseType(state, node.layer - top, parents)
  }
  return [...nodes, boss]
}

/** どの種類も幕の中にあり、固定の層を除いて、どの層にも2種類以上のマスが並ぶ */
function hasVariety(nodes: MapNode[]) {
  const open = nodes.filter((n) => n.type !== 'boss' && !FIXED_LAYERS[n.layer % ACT_LAYERS])
  return (
    nodes.filter((n) => n.next.length >= 2).length >= MIN_FORKS &&
    NODE_WEIGHTS.every(({ type }) => open.some((n) => n.type === type)) &&
    open.every((n) => open.some((other) => other.layer === n.layer && other.type !== n.type))
  )
}

export function createMap(state: Rng, worldType: WorldType): VoyageMap {
  const nodes: MapNode[] = []
  for (let act = 0; act < actsOf(worldType); act++) {
    let built = buildAct(state, act, nodes.length)
    while (!hasVariety(built)) built = buildAct(state, act, nodes.length)
    // 前の幕のボスを倒すと、次の幕の最初の層のどこからでも始められる
    const gate = nodes.at(-1)
    if (gate) gate.next = built.filter((n) => n.layer === act * ACT_LAYERS).map((n) => n.id)
    nodes.push(...built)
  }
  const { route, rules } = WORLDS[worldType]
  if (route) {
    // 同じ航海で、同じボスには二度会わない
    const bosses: string[] = []
    const choose = (act: RouteAct) => pick(state, act.bosses.filter(({ id }) => !bosses.includes(id))).id
    for (const act of route) bosses.push(choose(act))
    return { nodes, bosses, ...(rules.doubleBoss && { encore: choose(route.at(-1)!) }) }
  }
  const { gate, boss } = ENCOUNTER_POOLS[realmOf(worldType, 0).world]
  const { lastBoss } = rules
  const first = pick(state, gate)
  const rest = shuffle(state, boss)
  if (lastBoss) return { nodes, bosses: [first, ...rest.filter((id) => id !== lastBoss).slice(0, ACTS - 2), lastBoss] }
  return { nodes, bosses: [first, ...rest.slice(0, ACTS - 1)] }
}

/** その層の敵の強さ */
export const enemyTier = (layer: number, worldType: WorldType = 'ocean'): EnemyTier =>
  (WORLDS[worldType].tiers ?? ENEMY_TIERS).findLast(({ from }) => layer >= from)!

/** 今いるマスの敵の強さ。ボスだけは、幕ごとに決まった倍率になる */
export function foeTier(run: RunState): Omit<EnemyTier, 'from'> {
  const node = currentNode(run)
  if (node?.type !== 'boss') return enemyTier(node?.layer ?? 0, run.worldType)
  const act = actOf(node.layer)
  return WORLDS[run.worldType].route?.[act].bosses.find(({ id }) => id === run.map.bosses[act]) ?? BOSS_TIERS[act]
}

/** 海図に広げる幕。ボスを倒したあとは、次の幕になる */
export function mapAct(run: RunState): number {
  const here = currentNode(run)
  if (!here) return 0
  return Math.min(actsOf(run.worldType) - 1, actOf(here.layer) + (here.type === 'boss' ? 1 : 0))
}

export function currentNode(run: RunState): MapNode | undefined {
  return run.map.nodes.find((node) => node.id === run.path.at(-1))
}

/** 今いる幕と、その幕のもとになる世界・言葉づかい */
export const actHere = (run: RunState) => actOf(currentNode(run)?.layer ?? 0)
export const realmHere = (run: RunState) => realmOf(run.worldType, actHere(run))
export const themeHere = (run: RunState) => themeOf(run.worldType, actHere(run))

/** 今いる場所から進めるマス。出発前は最初の層のどれでも選べる。 */
export function reachableNodes(run: RunState): number[] {
  const here = currentNode(run)
  return here ? here.next : run.map.nodes.filter((node) => node.layer === 0).map((node) => node.id)
}
