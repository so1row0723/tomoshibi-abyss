/**
 * 画面の移り変わりと操作の受付。
 *   航海図 map.ts ／ 戦闘 battle.ts ／ 戦利品・宝箱・店 rewards.ts ／ 未知の遭遇 events.ts
 *   海の守護神の祝福 blessings.ts
 *   効果 effects.ts ／ 状態異常 statuses.ts ／ レリック relics.ts ／ 戦績 records.ts
 *   役職・性格・世界の組み合わせ setup.ts ／ レリックの決まり relicRules.ts ／ 世界ごとのルール worldRules.ts
 *
 * 航海中ずっと残るものは state.run だけにあり、battle・reward・shop・event・chest は
 * そのマスを離れるとき(returnToMap)にまとめて捨てる。
 */

import { ENCOUNTER_POOLS } from '../data/enemies'
import { actOf, SHALLOW_LAYERS, STARTING_GOLD } from '../data/voyage'
import { canPlay, canRetrieve, endPlayerTurn, pickCandidates, playCard, resolveScry, retrieveCard, runEnemyTurn, startBattle, unleashSoul } from './battle'
import { chooseBlessing, offerBlessings } from './blessings'
import { isCurse, removable, upgradeCard } from './deck'
import { blockedReason, chooseEvent, openEvent, visibleChoices } from './events'
import { createMap, currentNode, reachableNodes, realmHere } from './map'
import { offerChestCards, openChest, openShop, RELIC_CHOICES, removalPrice, rollRelics } from './rewards'
import { hasRule } from './relicRules'
import { pick } from './rng'
import { DEFAULT_SETUP, startingKit } from './setup'
import { canUnleash } from './soul'
import { sameSpot, stampChoices } from './stamps'
import type { Action, GameState, MapNode, RunState, ShopItem } from './types'
import { repairRatio, upgradable } from './worldRules'

export const initialState: GameState = {
  phase: 'title',
  rng: 1,
  nextId: 1,
  run: {
    ...DEFAULT_SETUP,
    hp: startingKit(DEFAULT_SETUP).maxHp,
    maxHp: startingKit(DEFAULT_SETUP).maxHp,
    gold: STARTING_GOLD,
    deck: [],
    relics: [],
    map: { nodes: [], bosses: [] },
    path: [],
    metEncounters: [],
    metEvents: [],
    removals: 0,
    soul: 0,
    stars: 0,
  },
  battle: null,
  reward: null,
  shop: null,
  event: null,
  chest: null,
  blessing: null,
}

/** 修理で実際に回復する量 */
export const repairAmount = (run: RunState) =>
  hasRule(run.relics, 'noRepair') ? 0 : Math.min(run.maxHp - run.hp, Math.ceil(run.maxHp * repairRatio(run)))

function chooseEncounter(state: GameState, node: MapNode): string {
  const { run } = state
  const act = actOf(node.layer)
  if (node.type === 'boss') return run.map.bosses[act]
  // 世界を巡る旅では、その幕の世界の、決められた顔ぶれが出る
  const { world, stage } = realmHere(run)
  const pools = ENCOUNTER_POOLS[world]
  // 第2幕からの強敵は、その世界の特別な1体を先に出す
  const champions = act === 0 ? [] : pools.champion
  const met = champions.every((id) => run.metEncounters.includes(id))
  const pool = node.type === 'elite' ? (met ? [...pools.elite, ...champions] : champions) : pools[stage === 2 ? 'abyss' : stage === 1 ? 'outer' : node.layer < SHALLOW_LAYERS ? 'shallow' : 'deep']
  // まだ会っていない相手を優先する
  const fresh = pool.filter((id) => !run.metEncounters.includes(id))
  const id = pick(state, fresh.length > 0 ? fresh : pool)
  run.metEncounters.push(id)
  return id
}

function enterNode(state: GameState) {
  const node = currentNode(state.run)!
  if (node.type === 'rest') state.phase = 'rest'
  else if (node.type === 'shop') openShop(state)
  else if (node.type === 'event') openEvent(state)
  else if (node.type === 'chest') {
    state.phase = 'chest'
    state.chest = { opened: false, gains: [] }
  } else startBattle(state, chooseEncounter(state, node))
}

function returnToMap(state: GameState) {
  state.phase = 'map'
  state.battle = null
  state.reward = null
  state.shop = null
  state.event = null
  state.chest = null
}

/** 代金を払って品物を売り切れにする。買えなければ false */
function buy(run: RunState, item: ShopItem | undefined): item is ShopItem {
  if (!item || item.sold || item.price > run.gold) return false
  run.gold -= item.price
  item.sold = true
  return true
}

/** できない操作なら current をそのまま返す。 */
export function reducer(current: GameState, action: Action): GameState {
  if (action.type === 'GO_HOME') {
    // 終わった航海はここで捨てる
    const canGoHome = current.phase === 'title' || current.phase === 'victory' || current.phase === 'defeat'
    return canGoHome ? { ...structuredClone(initialState), phase: 'home' } : current
  }

  if (action.type === 'GO_TITLE') return current.phase === 'home' ? initialState : current

  if (action.type === 'START_RUN') {
    if (current.phase !== 'home') return current
    const state = structuredClone(initialState)
    state.rng = action.seed
    const { worldType, role, personality } = action
    const { relics, cards, maxHp } = startingKit(action)
    const deck = cards.map((cardId) => ({ uid: state.nextId++, cardId }))
    Object.assign(state.run, { worldType, role, personality, relics, deck, hp: maxHp, maxHp })
    state.run.map = createMap(state, worldType)
    offerBlessings(state, action.seed)
    return state
  }

  // 狙いを変えるだけなら、再生中の演出を消さない
  if (action.type === 'SET_TARGET') {
    const { battle } = current
    if (current.phase !== 'battle' || !battle || !(battle.enemies[action.target]?.hp > 0)) return current
    return { ...current, battle: { ...battle, target: action.target } }
  }

  // 海図は航海中ずっと変わらず、大きいので、複製せずに使い回す
  const { map } = current.run
  const state = structuredClone({ ...current, run: { ...current.run, map: initialState.run.map } })
  state.run.map = map
  return apply(state, action) ? state : current
}

/** state を書き換える。受け付けられない操作なら false を返す。 */
function apply(state: GameState, action: Action): boolean {
  const { phase, run, battle, reward, shop, event, chest } = state

  switch (action.type) {
    case 'CHOOSE_BLESSING':
      return chooseBlessing(state, action.id, action.uids)
    case 'LEAVE_BLESSING':
      if (phase !== 'blessing' || !state.blessing?.chosen) return false
      state.blessing = null
      // 祝福で得たレリックと重ならないよう、宝箱の中身はここで決める
      state.phase = 'treasure'
      state.reward = { gold: 0, cards: [], relics: rollRelics(state, RELIC_CHOICES) }
      return true

    case 'TRAVEL':
      if (phase !== 'map' || !reachableNodes(run).includes(action.nodeId)) return false
      run.path.push(action.nodeId)
      enterNode(state)
      return true

    case 'PLAY_CARD': {
      if (phase !== 'battle' || !battle || !canPlay(battle, action.uid, run.gold)) return false
      const picks = pickCandidates(battle, action.uid)
      const spots = stampChoices(battle, action.uid)
      const { stamp } = action
      const pressed = stamp && spots?.some(({ target }) => sameSpot(target, stamp))
      const picked = !pressed && picks?.some(({ uid }) => uid === action.pick)
      // どちらも選べるカードは、どちらか1つを選べばよい
      if ((picks || spots) && !pressed && !picked) return false
      battle.picked = picked ? action.pick! : null
      battle.stampOn = pressed ? stamp : null
      if (action.target !== undefined && battle.enemies[action.target]?.hp > 0) battle.target = action.target
      battle.popups = []
      battle.activations = []
      playCard(state, action.uid)
      return true
    }
    case 'RETRIEVE_CARD':
      if (phase !== 'battle' || !battle || !canRetrieve(state)) return false
      battle.popups = []
      battle.activations = []
      return retrieveCard(state, action.uid)
    case 'SCRY':
      if (phase !== 'battle' || !battle) return false
      battle.popups = []
      battle.activations = []
      return resolveScry(state, action.uids)
    case 'UNLEASH_SOUL':
      if (!battle || !canUnleash(state)) return false
      battle.popups = []
      battle.activations = []
      unleashSoul(state)
      return true
    case 'END_TURN':
    case 'ENEMY_ACT': {
      const side = action.type === 'END_TURN' ? 'player' : 'enemy'
      if (phase !== 'battle' || battle?.active !== side || battle.scry > 0) return false
      battle.popups = []
      battle.activations = []
      if (side === 'player') endPlayerTurn(state)
      else runEnemyTurn(state)
      return true
    }

    case 'FACE_ENCORE':
      if (phase !== 'encore') return false
      startBattle(state, run.map.encore!)
      return true

    case 'PICK_RELIC':
      if ((phase !== 'reward' && phase !== 'treasure') || !reward) return false
      if (action.relicId === null) {
        // 受け取らずに進めるのは、代償の付くことがあるボスレリックだけ
        if (!reward.boss || reward.relics.length === 0) return false
      } else {
        if (!reward.relics.includes(action.relicId)) return false
        run.relics.push(action.relicId)
      }
      reward.relics = []
      // 宝箱ならこれで出航、戦利品なら続けてカードを選ぶ
      if (phase === 'treasure') returnToMap(state)
      return true
    case 'PICK_REWARD':
      if (phase !== 'reward' || !reward || reward.relics.length > 0) return false
      if (action.cardId !== null) {
        if (!reward.cards.includes(action.cardId)) return false
        run.deck.push({ uid: state.nextId++, cardId: action.cardId })
      }
      returnToMap(state)
      return true

    case 'REPAIR':
      if (phase !== 'rest') return false
      run.hp += repairAmount(run)
      returnToMap(state)
      return true
    case 'UPGRADE_CARD': {
      const card = upgradable(run).find((c) => c.uid === action.uid)
      if (phase !== 'rest' || !card) return false
      upgradeCard(card)
      returnToMap(state)
      return true
    }

    case 'PURGE_CURSE': {
      const card = removable(run.deck).find((c) => c.uid === action.uid)
      if (phase !== 'rest' || !card || !isCurse(card)) return false
      run.deck = run.deck.filter((c) => c !== card)
      returnToMap(state)
      return true
    }

    case 'BUY_CARD': {
      const item = shop?.cards[action.index]
      if (phase !== 'shop' || !buy(run, item)) return false
      run.deck.push({ uid: state.nextId++, cardId: item.id })
      return true
    }
    case 'BUY_RELIC': {
      const item = shop?.relics[action.index]
      if (phase !== 'shop' || !buy(run, item)) return false
      run.relics.push(item.id)
      return true
    }
    case 'REMOVE_CARD': {
      const price = removalPrice(run)
      if (phase !== 'shop' || !shop || shop.removalUsed || run.gold < price) return false
      if (!removable(run.deck).some((c) => c.uid === action.uid)) return false
      run.deck = run.deck.filter((c) => c.uid !== action.uid)
      run.gold -= price
      run.removals++
      shop.removalUsed = true
      return true
    }
    case 'LEAVE_SHOP':
      if (phase !== 'shop') return false
      returnToMap(state)
      return true

    case 'CHOOSE_EVENT':
      return chooseEvent(state, action.index, action.uid)
    case 'LEAVE_EVENT': {
      if (phase !== 'event' || !event) return false
      // 選ぶ前に立ち去れるのは、どの代償も払えないときだけ
      const stuck = visibleChoices(run, event.eventId).every(({ choice }) => blockedReason(run, choice))
      if (!event.result && !stuck) return false
      returnToMap(state)
      return true
    }

    case 'OPEN_CHEST':
      if (phase !== 'chest' || !chest || chest.opened) return false
      openChest(state)
      return true
    case 'LEAVE_CHEST':
      if (phase !== 'chest' || !chest?.opened) return false
      offerChestCards(state)
      return true

    default:
      return false
  }
}
