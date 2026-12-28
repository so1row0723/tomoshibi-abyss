/** 自動プレイ。難易度と、長い航海で矛盾が起きないことを確かめるテスト専用の部品。 */

import { CARDS } from '../data/cards'
import { AWAKENING } from '../data/powers'
import { canPlay, canRetrieve, nextEnemyMove, pickCandidates, retrievable, scriedCards } from './battle'
import { blessingPicks } from './blessings'
import { cardOf, isCurse, removable } from './deck'
import { initialState, reducer, repairAmount } from './engine'
import { blockedReason, pickableCards, visibleChoices } from './events'
import { lootOf } from './loot'
import { reachableNodes } from './map'
import { scaleDamage } from './passives'
import { deviceCount, deviceRuns } from './relics'
import { chainBonus, handCard, hotRate, willEcho } from './relicRules'
import { removalPrice } from './rewards'
import { DEFAULT_SETUP } from './setup'
import { canUnleash } from './soul'
import { picksIcon, stampChoices, stampOf, stampWorth } from './stamps'
import { effectDamage } from './statuses'
import type { Action, CardDef, CardInstance, GameState, PersonalityId, RoleId, WorldType } from './types'
import { repairRatio, upgradable } from './worldRules'

/** 出航前の宝箱の前。テストごとに条件が変わらないよう、何も手放さない「魂の浄化」で祝福を済ませておく */
export const openChest = (
  seed = 1,
  worldType: WorldType = 'ocean',
  role: RoleId = DEFAULT_SETUP.role,
  personality: PersonalityId = 'careful',
) => {
  const state = depart(seed, worldType, role, personality)
  const calm = { ...state, blessing: { ...state.blessing!, options: ['soul-cleansing'] } }
  return reducer(reducer(calm, { type: 'CHOOSE_BLESSING', id: 'soul-cleansing' }), { type: 'LEAVE_BLESSING' })
}

/** 出航した直後。守護神が4つの祝福を示している */
export const depart = (
  seed = 1,
  worldType: WorldType = 'ocean',
  role: RoleId = DEFAULT_SETUP.role,
  personality: PersonalityId = 'careful',
) => reducer(reducer(initialState, { type: 'GO_HOME' }), { type: 'START_RUN', seed, worldType, role, personality })

/** 宝箱の1つ目のレリックを選んで出航した状態 */
export function setSail(seed?: number, worldType?: WorldType, role?: RoleId, personality?: PersonalityId): GameState {
  const state = openChest(seed, worldType, role, personality)
  return reducer(state, { type: 'PICK_RELIC', relicId: state.reward!.relics[0] })
}

export const winRate = (runs: GameState[]) => runs.filter((s) => s.phase === 'victory').length / runs.length

/** 自動プレイの勝率の上限。グリーンは、指定どおりの「ヒーロー覚醒」がとても強いので、全勝も認める */
export const rateCeiling = (role: RoleId) => (role === 'ranger' ? 1.01 : 0.95)

/** いちばんレアなカード。同じなら先に並んだもの */
const rarest = (ids: string[]) => {
  const rank = (id: string) => ['common', 'uncommon', 'rare'].indexOf(CARDS[id].rarity)
  return ids.reduce((best, id) => (rank(id) > rank(best) ? id : best))
}

/** 予告を見て守るか攻めるかを選ぶ、簡単な自動プレイヤーの次の一手 */
function decide(state: GameState): Action {
  const { run, battle, reward, shop, event, chest, blessing } = state
  switch (state.phase) {
    case 'blessing': {
      if (blessing!.chosen) return { type: 'LEAVE_BLESSING' }
      const id = blessing!.options[(state.rng >>> 3) % blessing!.options.length]
      const worst = [...removable(run.deck)].sort((a, b) => Number(!!cardOf(b).starter) - Number(!!cardOf(a).starter))
      return { type: 'CHOOSE_BLESSING', id, uids: worst.slice(0, blessingPicks(id)).map(({ uid }) => uid) }
    }
    case 'encore':
      return { type: 'FACE_ENCORE' }
    case 'treasure':
      return { type: 'PICK_RELIC', relicId: reward!.relics[0] }
    case 'map': {
      // 行き先は偏らないように決める
      const options = reachableNodes(run)
      return { type: 'TRAVEL', nodeId: options[(state.rng >>> 3) % options.length] }
    }
    case 'reward':
      return reward!.relics.length > 0
        ? { type: 'PICK_RELIC', relicId: reward!.relics[0] }
        : { type: 'PICK_REWARD', cardId: rarest(reward!.cards) }
    case 'rest': {
      // 何度でも強化できるときは、一通り強化してから、いちばん育てたカードを伸ばす
      const cards = upgradable(run).reverse()
      const card = cards.find(({ upgraded }) => !upgraded) ?? cards.sort((a, b) => (b.extra ?? 0) - (a.extra ?? 0))[0]
      const curse = removable(run.deck).find(isCurse)
      // ほとんど回復しない世界では、休むより、呪いを祓うかカードを強くする
      const hurt = run.hp < run.maxHp * 0.7 && repairRatio(run) > 0.1
      if (curse && !hurt) return { type: 'PURGE_CURSE', uid: curse.uid }
      return (hurt && repairAmount(run) > 0) || !card ? { type: 'REPAIR' } : { type: 'UPGRADE_CARD', uid: card.uid }
    }
    case 'event': {
      if (event!.result) return { type: 'LEAVE_EVENT' }
      // 傷ついているときはHPを払わず、そうでなければ偏らないように選ぶ
      const open = visibleChoices(run, event!.eventId).filter(({ choice }) => !blockedReason(run, choice))
      if (open.length === 0) return { type: 'LEAVE_EVENT' }
      const gentle = open.filter(({ choice }) =>
        [...choice.effects, ...(choice.risk?.effects ?? [])].every((e) => e.kind !== 'hp' || e.amount > 0),
      )
      const options = run.hp < run.maxHp * 0.5 && gentle.length > 0 ? gentle : open
      const { choice, index } = options[(state.rng >>> 3) % options.length]
      const picking = pickableCards(run, choice)
      const card =
        picking?.change === 'upgrade' ? picking.cards.at(-1) : (picking?.cards.find(isCurse) ?? picking?.cards.find((c) => cardOf(c).starter) ?? picking?.cards[0])
      return { type: 'CHOOSE_EVENT', index, uid: card?.uid }
    }
    case 'chest':
      return { type: chest!.opened ? 'LEAVE_CHEST' : 'OPEN_CHEST' }
    case 'shop': {
      const affordable = (items: typeof shop extends null ? never : NonNullable<typeof shop>['cards']) =>
        items.findIndex((item) => !item.sold && item.price <= run.gold)
      const relic = affordable(shop!.relics)
      if (relic >= 0) return { type: 'BUY_RELIC', index: relic }
      const spare = removable(run.deck)
      const starter = spare.find(isCurse) ?? spare.find((c) => cardOf(c).starter && cardOf(c).type === 'attack')
      if (starter && !shop!.removalUsed && run.gold >= removalPrice(run)) return { type: 'REMOVE_CARD', uid: starter.uid }
      const card = affordable(shop!.cards)
      return card >= 0 ? { type: 'BUY_CARD', index: card } : { type: 'LEAVE_SHOP' }
    }
  }
  if (battle!.active === 'enemy') return { type: 'ENEMY_ACT' }
  // 占いでは、呪いと邪魔カード、初期カードを捨てる
  if (battle!.scry > 0) return { type: 'SCRY', uids: scriedCards(battle!).filter((c) => isCurse(c) || cardOf(c).type === 'snare' || cardOf(c).starter).map(({ uid }) => uid) }
  if (canUnleash(state)) return { type: 'UNLEASH_SOUL' }
  // 使い切りの回収は、ターンの初めに。筋力やパワー、0コストのカードを先に戻す
  if (canRetrieve(state)) {
    const worth = (card: CardInstance) => {
      const { type, cost, effects } = cardOf(card)
      if (cost > battle!.energy) return 0
      if (effects.some((e) => e.kind === 'status' && e.status === 'strength')) return 5
      return type === 'power' ? 4 : effects.some((e) => e.kind === 'draw' || e.kind === 'energy') ? 3 : 1
    }
    const [best] = retrievable(battle!).sort((a, b) => worth(b) - worth(a))
    if (worth(best) > 0) return { type: 'RETRIEVE_CARD', uid: best.uid }
  }

  const alive = battle!.enemies.filter((enemy) => enemy.hp > 0)
  // 煙玉の罠は、先に攻撃してくる敵から順に、その攻撃を丸ごと避ける
  const dodges = battle!.traps.filter(({ dodge }) => dodge).length
  const strikers = alive.filter((enemy) => nextEnemyMove(enemy).effects.some(({ kind }) => kind === 'damage'))
  const incoming = alive
    .filter((enemy) => !strikers.slice(0, dodges).includes(enemy))
    .flatMap((enemy) => nextEnemyMove(enemy).effects.map((effect) => ({ enemy, effect })))
    .reduce(
      (sum, { enemy, effect: e }) =>
        e.kind === 'damage' ? sum + effectDamage(e, enemy, battle!.player) * (e.times ?? 1) : sum,
      0,
    )
  const droneBlock = (battle!.powers['defense-drone'] ?? 0) * 4 * deviceRuns(battle!.powers)
  const armHp = battle!.arm?.hp ?? 0
  const needsBlock = incoming - armHp - battle!.player.block - droneBlock >= 5
  // 破滅で倒れる敵は放っておき、残りのうち、破滅も含めて一番倒しやすい敵を狙う
  const left = ({ hp, statuses }: (typeof alive)[number]) => hp - (statuses.ruin ?? 0)
  const standing = alive.filter((enemy) => left(enemy) > 0)
  const weakest = (standing.length > 0 ? standing : alive).reduce((a, b) => (left(b) < left(a) ? b : a))
  const { player } = battle!
  /** 今使っても無駄か、危ないカード */
  const wasted = ({ effects }: CardDef) =>
    effects.some(
      (e, i) =>
        (e.kind === 'loseHp' && player.hp <= e.amount + 12) ||
        (e.kind === 'draw' && !!e.perFoeWith && !alive.some(({ statuses }) => statuses[e.perFoeWith!])) ||
        ((e.kind === 'addCard' || e.kind === 'addAttacks') && battle!.hand.length > 9) ||
        (e.kind === 'power' && e.power === 'soul-release' && !battle!.hand.some(({ cardId }) => cardId === 'soul-swing')) ||
        (e.kind === 'damage' && e.per === 'exhausted' && battle!.exhaustPile.length < 2) ||
        (e.kind === 'damage' && e.per === 'stars' && battle!.stars < 3 && battle!.stars * e.amount < weakest.hp) ||
        // スターのために身を削るのは、それを使うカードが手札にあるときだけ
        (e.kind === 'stars' && effects.some(({ kind }) => kind === 'loseHp') && !battle!.hand.some((card) => (cardOf(card).starCost ?? 0) !== 0 && cardOf(card).starCost !== 'all' && Number(cardOf(card).starCost) > battle!.stars)) ||
        // 残す価値の低い手札がなければ、錬金術は使わない
        (e.kind === 'exhaustPick' && !!e.starsPerCost && !battle!.hand.some((card) => isCurse(card) || cardOf(card).type === 'snare' || cardOf(card).starter)) ||
        (e.kind === 'power' && e.power === 'astral-doubling' && (battle!.stars < 4 || needsBlock)) ||
        (e.kind === 'damage' && e.per === 'hand' && battle!.hand.length < 4) ||
        (e.kind === 'power' && e.power === 'overclock' && deviceCount(battle!.powers) < 2) ||
        (e.kind === 'sacrifice' && (armHp < 8 || !needsBlock || !battle!.hand.some(({ cardId }) => cardId === 'spirit-wall'))) ||
        (e.kind === 'status' && e.status === 'ruin' && effects.length === 1 && standing.length === 0) ||
        // 設置を手放すのは、それで決着がつくときだけ
        (e.kind === 'damage' && e.per === 'devices' && alive.some(({ hp, block }) => hp + block > deviceCount(battle!.powers) * e.amount)) ||
        (e.kind === 'purgeBlock' && (player.block < e.per || incoming - armHp >= 5)) ||
        (e.kind === 'conjure' && battle!.hand.length > 9) ||
        (e.kind === 'energy' && effects.some(({ kind }) => kind === 'loseHp') && battle!.hand.every((card) => cardOf(card).cost === 0)) ||
        ((e.kind === 'trade' || e.kind === 'hone') && battle!.hand.filter(({ cardId }) => cardId === e.cardId).length < 2) ||
        (e.kind === 'redraw' && battle!.hand.length < 4) ||
        (e.kind === 'trap' && (incoming === 0 || battle!.traps.length >= alive.length)) ||
        (e.kind === 'steal' && !e.any && !['strength', 'thorns', 'block'].includes(lootOf(weakest)?.mark ?? '')) ||
        (e.kind === 'swapBlock' && weakest.block < player.block + 6) ||
        (e.kind === 'damage' && e.per === 'tricks' && battle!.tricks < 2) ||
        (e.kind === 'split' && !e.halve && !battle!.hand.some((card) => cardOf(card).cost > 0 && !cardOf(card).effects.some(({ kind }) => kind === 'split'))) ||
        (e.kind === 'recover' && battle!.discardPile.length === 0) ||
        (e.kind === 'multiply' && (weakest.statuses[e.status] ?? 0) < 4) ||
        (e.kind === 'damage' && e.plusBlock && i === 0 && player.block < 6) ||
        (e.kind === 'damage' && e.perCard && battle!.cardsThisTurn < 1 && battle!.hand.length > 1 && battle!.energy > 1),
    )
  /** スタンプを押すのに、いちばん得な場所 */
  const bestSpot = (uid: number) =>
    stampChoices(battle!, uid)
      ?.map((choice) => ({ ...choice, worth: stampWorth(battle!, choice) }))
      .sort((a, b) => b.worth - a.worth)[0]
  const score = (c: CardInstance) => {
    const def = cardOf(c)
    // 歌声は何より先に。糸は、引くカードが手元にあるときだけ急いで払う
    if (def.compels) return 9
    if (def.blocksDraw) return battle!.hand.some((card) => cardOf(card).effects.some((e) => e.kind === 'draw')) ? 5.5 : 0.4
    if (wasted(def)) return 0
    // 払いのけられる呪いカードは、エナジーが余ったときに使う
    if (isCurse(c) || def.type === 'snare') return 0.4
    // 条件つきの追加効果が起きる間に使う
    if (def.effects.some((e) => e.kind === 'awaken') && !battle!.powers[AWAKENING]) return 4.2
    if ((def.synergy?.effects || def.synergy?.cost !== undefined) && handCard({ ...battle!, target: battle!.enemies.indexOf(weakest) }, c).lit) return needsBlock && def.type === 'attack' ? 2.2 : 3.6
    // 2回発動する1枚目には、軽い攻撃より重い攻撃を選ぶ
    if (willEcho(battle!, def)) return def.cost === 0 ? 0.9 : 1.5 + def.cost * 0.6
    // 炸裂は、毒がたまってから
    if (def.effects.some((e) => e.kind === 'trigger') && (weakest.statuses.poison ?? 0) >= 8) return 2.7
    // スターで強くなるカードは、ためているほど先に使う
    if (battle!.stars >= 3 && def.effects.some((e) => (e.kind === 'damage' || e.kind === 'block') && e.plusPerStar)) return def.effects.some((e) => e.kind === 'block') === needsBlock ? 2.5 : 1.5
    if (def.effects.some((e) => e.kind === 'scry')) return needsBlock ? 0.8 : 1.8
    // 枚数で強くなるカードは、ほかの0コストのカードの次に使う
    if (def.effects.some((e) => e.kind === 'draw' && e.free)) return 3.4
    if (def.freeAfter && handCard(battle!, c).cost === 0) return 3.3
    if (def.effects.some((e) => e.kind === 'redraw')) return 0.5
    if (def.effects.some((e) => e.kind === 'damage' && e.plusPerCard)) return 2.4
    // 勝手に使うカードは、エナジーを使い終えてから
    if (def.effects.some((e) => e.kind === 'force')) return 0.6
    if (def.effects.some((e) => e.kind === 'copyCard')) return 3.7
    if (def.effects.some((e) => e.kind === 'trap')) return needsBlock ? 2.3 : 1.2
    // 奪うものが何もなければ、1枚引くために使う
    if (picksIcon(def)) return (bestSpot(c.uid)?.worth ?? 3) < 3 ? 0 : 2.6
    if (def.effects.some((e) => e.kind === 'steal' || e.kind === 'swapBlock')) return 2.6
    if (stampOf(def)) {
      // エナジーを増やすのは早いうちに。使い切りの枚数や相手の予告は、攻める前に書き換える
      const spot = bestSpot(c.uid)
      return !spot || spot.worth < 3 ? 0 : spot.target.kind === 'energy' ? 4 : 2.6
    }
    // 手札の枚数で強くなるカードは、手札を増やすカードと、上がり幅を増やすパワーの次に使う
    if (def.cost === 0 && def.type === 'skill') return 5
    if (def.id === 'extreme-drive') return 4.5
    // ナイフを使う前に研ぐ
    if (def.effects.some((e) => e.kind === 'hone')) return 3.7
    if (chainBonus(battle!, c) > 0) return 4
    if (hotRate(battle!, c) > 1) return 3.5
    if (def.effects.some((e) => e.kind === 'damage' && e.per)) return 3.2
    // 鍛えてから斬り、スターをためるカードは、ほかの攻撃より先に使う
    if (def.effects.some((e) => e.kind === 'forge')) return 2.6
    if (def.forged && battle!.forge > 0) return needsBlock ? 1.5 : 2.5
    if (def.effects.some((e) => e.kind === 'multiply' && e.status === 'ruin') && (weakest.statuses.ruin ?? 0) >= 12) return 2.8
    if (def.effects.some((e) => e.kind === 'freePowers') && battle!.hand.some((card) => cardOf(card).type === 'power')) return 3.1
    if (def.type === 'power' || def.cost === 0 || def.goldCost) return 3
    if (def.id === 'overclock') return 2.5
    return def.effects.some((e) => e.kind === 'block') === needsBlock ? 2 : 1
  }
  // 天秤の敵には、残すと危ない枚数を超えている間、安いカードから使って手札を減らす
  const weighed = alive.some((enemy) => scaleDamage(enemy, battle!.hand.length) > 0)
  const haste = (c: CardInstance) => (weighed ? Math.max(0, 3 - handCard(battle!, c).cost) : 0)
  const [best] = battle!.hand.filter((c) => canPlay(battle!, c.uid, run.gold) && score(c) > 0).sort((a, b) => score(b) + haste(b) - score(a) - haste(a))
  if (!best) return { type: 'END_TURN' }
  // 使い切りにするのは、邪魔なカード、初期カード、ほかの順
  const burden = (card: CardInstance) => (isCurse(card) || cardOf(card).type === 'snare' ? 2 : cardOf(card).starter ? 1 : 0)
  const pick = pickCandidates(battle!, best.uid)?.sort((a, b) => burden(b) - burden(a))[0].uid
  const spot = bestSpot(best.uid)
  // ハサミは、大きく減らせる数字がなければ、カードの分解に使う
  const stamp = pick !== undefined && (spot?.worth ?? 0) < 10 ? undefined : spot?.target
  return { type: 'PLAY_CARD', uid: best.uid, target: battle!.enemies.indexOf(weakest), pick, stamp }
}

/** 決着まで進める。check は1手ごとに呼ばれる */
export function autoPlay(
  seed: number,
  worldType: WorldType = 'ocean',
  check: (state: GameState) => void = () => {},
  role?: RoleId,
  personality?: PersonalityId,
): GameState {
  let state = depart(seed, worldType, role, personality)
  for (let step = 0; step < 12000; step++) {
    if (state.phase === 'victory' || state.phase === 'defeat') return state
    const next = reducer(state, decide(state))
    if (next === state) throw new Error(`操作が受け付けられなかった: ${state.phase}`)
    // 航海中ずっと、HP・金貨・デッキ・レリックに矛盾がない
    const { run } = next
    if (run.hp > run.maxHp || run.gold < 0) throw new Error('HPか金貨が範囲外')
    if (run.hp <= 0 && next.phase !== 'defeat') throw new Error('戦闘以外で倒れた')
    if (new Set(run.relics).size !== run.relics.length) throw new Error('レリックが重複した')
    if (new Set(run.deck.map((c) => c.uid)).size !== run.deck.length) throw new Error('カードの uid が重複した')
    if (next.battle && next.phase === 'battle') {
      const { hand, drawPile, discardPile, exhaustPile, vanished } = next.battle
      const all = [...hand, ...drawPile, ...discardPile, ...exhaustPile, ...vanished]
      if (new Set(all.map((c) => c.uid)).size !== all.length || hand.length > 10) throw new Error('戦闘中のカードが重複したか、手札が多すぎる')
      const uids = all.filter((c) => !c.made).map((c) => c.uid).sort()
      if (uids.join() !== run.deck.map((c) => c.uid).sort().join()) throw new Error('戦闘中のカードがデッキと合わない')
    }
    check(next)
    state = next
  }
  throw new Error('決着がつかなかった')
}
