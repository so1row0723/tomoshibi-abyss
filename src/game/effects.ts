/**
 * 効果(Effect)の実行と、出来事(BattleEvent)の通知。
 * reducer が複製した state を直接書き換える。
 */

import { CARDS, rewardPool } from '../data/cards'
import { AWAKEN_STRENGTH, AWAKENING, POWERS } from '../data/powers'
import { STATUSES } from '../data/statuses'
import { WORLDS } from '../data/worlds'
import { awakenRule, flashRule, handCard, rollCost } from './relicRules'
import { takeLoot } from './loot'
import { crackShell, passiveOf } from './passives'
import { deviceCount, isDevice, powerReactions, relicReactions } from './relics'
import { pick, randomInt, shuffle } from './rng'
import { chargeByHurt } from './soul'
import { cutStray, HALVING, pressStamp } from './stamps'
import { baseBlock, blockGain, effectDamage, tickStatuses } from './statuses'
import type { BattleEvent, BattleState, CardInstance, Effect, GameState, Loot, Popup, StatusId, UnitRef } from './types'
import { cardOf } from './deck'

export const HAND_LIMIT = 10
export const STAR_LIMIT = 99
/** 同時に仕掛けておける罠の数 */
export const TRAP_LIMIT = 3

/** 写すなら、よく育ったカードのほうを選ぶ */
const copyValue = ({ stamps = [], extra = 0, upgraded }: CardInstance) => stamps.length * 100 + extra * 2 + Number(!!upgraded)

const unitOf = (battle: BattleState, ref: UnitRef) => (typeof ref === 'number' ? battle.enemies[ref] : battle.player)

export const allEnemiesDown = (battle: BattleState) => battle.enemies.every((enemy) => enemy.hp <= 0)

/** 狙っていた敵が倒れていたら、残っている敵に狙いを移す。 */
export function retarget(battle: BattleState) {
  if (battle.enemies[battle.target].hp > 0) return
  const next = battle.enemies.findIndex((enemy) => enemy.hp > 0)
  if (next >= 0) battle.target = next
}

export function popup(
  state: GameState,
  unit: UnitRef,
  text: string,
  tone: Popup['tone'],
  amount: number,
  cause: Pick<Popup, 'by' | 'joined' | 'wide' | 'exposed'> = {},
) {
  state.battle!.popups.push({ id: state.nextId++, unit, text, tone, amount, ...cause })
}

/** 山札が空なら、捨て札を切り直して山札にする */
function refill(state: GameState) {
  const battle = state.battle!
  if (battle.drawPile.length > 0) return
  battle.drawPile = shuffle(state, battle.discardPile)
  battle.discardPile = []
}

/** 山札の一番上のカードを取る。捨て札を切り直しても山札がなければ undefined */
function takeTop(state: GameState): CardInstance | undefined {
  refill(state)
  return state.battle!.drawPile.pop()
}

/** ランダムに1枚取る。なければ undefined */
function takeRandom(state: GameState, pile: CardInstance[]): CardInstance | undefined {
  return pile.length > 0 ? pile.splice(pile.indexOf(pick(state, pile)), 1)[0] : undefined
}

/** 手札に加える */
export function intoHand(state: GameState, card: CardInstance) {
  state.battle!.hand.push(card)
  rollCost(state, card)
}

/** 手札にある、効果で引くのを妨げているカード */
export const drawBlocker = ({ hand }: BattleState) => hand.find((card) => cardOf(card).blocksDraw)

/** カードを引く。dealing は、ターンの初めの手札。それ以外は、粘着の糸が手札にあると引けない */
export function drawCards(state: GameState, count: number, dealing = false) {
  const battle = state.battle!
  for (let i = 0; i < count && battle.hand.length < HAND_LIMIT; i++) {
    if (!dealing && drawBlocker(battle)) {
      popup(state, 'player', 'ドロー無効', 'debuff', count - i)
      return
    }
    const card = takeTop(state)
    if (!card) return
    intoHand(state, card)
  }
}

/** ランダムに count 枚を、このターンだけ0コストにする。もともと0コストのカードは選ばない */
function makeFree(state: GameState, cards: CardInstance[], count: number) {
  const battle = state.battle!
  const costly = cards.filter((card) => handCard(battle, card).cost > 0)
  for (let i = 0; i < count; i++) {
    const card = takeRandom(state, costly)
    if (!card) return
    battle.freeCards.push(card.uid)
    popup(state, 'player', `${cardOf(card).name}が0コスト`, 'buff', 1)
  }
}

/** カードを使い切りの山に置き、レリックやパワーに知らせる */
export function exhaustCard(state: GameState, card: CardInstance, resolving: string[] = []) {
  state.battle!.exhaustPile.push(card)
  emit(state, { type: 'cardExhausted' }, resolving)
}

/** 山札からランダムに1枚を手札に加え、この戦闘の間、0コストの使い切りにする。使えないカードは選ばない */
function conjureCard(state: GameState) {
  const battle = state.battle!
  if (battle.hand.length >= HAND_LIMIT) return
  refill(state)
  const usable = battle.drawPile.filter((card) => !cardOf(card).unplayable)
  if (usable.length === 0) return
  const card = pick(state, usable)
  battle.drawPile.splice(battle.drawPile.indexOf(card), 1)
  battle.fleeting.push(card.uid)
  battle.costs[card.uid] = 0
  intoHand(state, card)
}

/** この戦闘の間だけのカードを手札に加える。手札がいっぱいなら加わらない */
function makeCard(state: GameState, cardId: string, like: Partial<CardInstance> = {}) {
  const { hand } = state.battle!
  if (hand.length < HAND_LIMIT) intoHand(state, { ...like, uid: state.nextId++, cardId, made: true })
}

/** 道化師の仕掛け（回収・分解・罠の発動・強奪）を1回数える */
export const countTrick = (state: GameState) => state.battle!.tricks++

/** 選んだ手札。取り出したあとは、選んでいないことにする */
function takePicked(battle: BattleState): CardInstance | undefined {
  const { picked } = battle
  battle.picked = null
  return battle.hand.find(({ uid }) => uid === picked)
}

/** 奪ったトゲで、攻撃してきた敵を刺し返す */
function prickBack(state: GameState, index: number) {
  const { powers, popups } = state.battle!
  const amount = Object.entries(powers).reduce((sum, [id, n]) => (POWERS[id].thorns ? sum + n : sum), 0)
  if (amount === 0) return
  const before = popups.length
  applyEffects(state, 'player', index, [{ kind: 'damage', amount, fixed: true }], ['stolen-thorns'])
  for (const popup of popups.slice(before)) popup.joined = true
}

/** 相棒の巨腕を回復する。倒れていれば復活する */
function healArm(state: GameState, amount: number, cause: Pick<Popup, 'by'>) {
  const { arm } = state.battle!
  if (!arm) return
  const revived = arm.hp <= 0
  const healed = Math.min(amount, arm.maxHp - arm.hp)
  arm.hp += healed
  if (healed > 0) popup(state, 'arm', revived ? `復活 HP${healed}` : `+${healed} HP`, 'summon', healed, cause)
}

/** 出来事をレリックとパワーに知らせ、反応した効果をプレイヤーの行動として実行する。 */
export function emit(state: GameState, event: BattleEvent, resolving: string[] = []) {
  const battle = state.battle!
  const relics = relicReactions(state.run.relics, event, resolving)
  for (const { id, effects } of [...relics, ...powerReactions(battle.powers, event, resolving)]) {
    if (battle.player.hp <= 0 || (allEnemiesDown(battle) && event.type !== 'battleWon')) return
    if (relics.some((relic) => relic.id === id)) battle.activations.push({ id: state.nextId++, relicId: id, at: battle.popups.length })
    retarget(battle)
    // 全体にかけたときは、かけられた敵それぞれに反応する
    const struck = event.type === 'debuffApplied' && battle.enemies[event.target].hp > 0 ? event.target : battle.target
    applyEffects(state, 'player', struck, effects, [...resolving, id])
  }
}

/** resolving は、この効果を起こしたレリックやパワーの連なり（カードや敵の行動なら空） */
export function applyEffects(
  state: GameState,
  actor: UnitRef,
  foe: UnitRef,
  effects: Effect[],
  resolving: string[] = [],
) {
  const battle = state.battle!
  for (const effect of effects) {
    // 決着後に意味があるのは、勝利時の回復だけ
    if (battle.player.hp <= 0 || (allEnemiesDown(battle) && effect.kind !== 'heal')) return
    // 奪ったトゲで倒れた敵は、行動の続きをしない
    if (typeof actor === 'number' && battle.enemies[actor].hp <= 0) return
    applyEffect(state, actor, foe, effect, resolving)
    wakeIfReady(state)
  }
}

/** レリックの条件を満たしていれば、「ヒーロー覚醒」にする。cards は、使い終えたカードの、このターンの枚数 */
export function wakeIfReady(state: GameState, cards = 0) {
  const { player, powers, target } = state.battle!
  const rule = awakenRule(state.run.relics)
  if (!rule || powers[AWAKENING] || player.hp <= 0 || allEnemiesDown(state.battle!)) return
  if (player.hp > player.maxHp * rule.hpRate && cards < rule.cards) return
  flashRule(state, 'awaken')
  applyEffects(state, 'player', target, [{ kind: 'awaken' }], [AWAKENING])
}

/** トゲのある敵は、攻撃カードが1回当たるたびに刺し返す。倒れていれば返さない */
function prick(state: GameState, index: number) {
  const { enemies, popups } = state.battle!
  const passive = passiveOf(enemies[index])
  if (enemies[index].hp <= 0 || !passive?.thorns) return
  const before = popups.length
  applyEffects(state, index, 'player', [{ kind: 'damage', amount: passive.thorns, fixed: true }], [passive.id])
  // 当たった瞬間に返ってくる
  for (const popup of popups.slice(before)) popup.joined = true
}

function applyEffect(state: GameState, actor: UnitRef, foeRef: UnitRef, effect: Effect, resolving: string[]) {
  const battle = state.battle!
  const byPlayer = actor === 'player'
  const self = unitOf(battle, actor)
  // レリックの効果では、本人は動かない
  const cause = resolving.length > 0 ? {} : { by: actor }

  switch (effect.kind) {
    case 'damage': {
      const wide = !!effect.all && byPlayer
      // レリックを投げつけるときは、すべてのレリックを光らせる
      if (effect.per === 'relics' && byPlayer) {
        for (const relicId of state.run.relics) battle.activations.push({ id: state.nextId++, relicId, at: battle.popups.length })
      }
      const all = battle.enemies.map((_, i) => i)
      if (effect.arm && battle.arm && battle.arm.hp <= 0) healArm(state, effect.arm, cause)
      const striker = effect.arm && battle.arm ? { by: 'arm' as const } : cause
      const times = effect.perCard ? battle.cardsThisTurn : (effect.times ?? 1)
      for (let i = 0; i < times; i++) {
        if (byPlayer && (allEnemiesDown(battle) || battle.player.hp <= 0)) break
        if (typeof actor === 'number' && battle.enemies[actor].hp <= 0) break
        // ランダムな攻撃は、1回ごとに相手を選び直す
        const refs: UnitRef[] = wide ? all : effect.random && byPlayer ? [pick(state, all.filter((n) => battle.enemies[n].hp > 0))] : [foeRef]
        refs
          .filter((ref) => unitOf(battle, ref).hp > 0)
          .forEach((ref, order) => {
            const struck = unitOf(battle, ref)
            let damage = effectDamage(effect, self, struck)
            let joined = order > 0
            // 硬い殻は、カードによる攻撃の1回目だけを受け止める
            const foe = byPlayer && resolving.length === 0 && typeof ref === 'number' ? battle.enemies[ref] : undefined
            const cracked = foe ? crackShell(foe, damage) : null
            if (cracked !== null) damage = cracked
            // 前に立つ巨腕が、残りHPの分だけ先に引き受ける。超えた分は、いつもどおりブロックとHPで受ける
            if (ref === 'player' && !byPlayer && battle.arm && battle.arm.hp > 0) {
              const taken = Math.min(battle.arm.hp, damage)
              battle.arm.hp -= taken
              // 全体攻撃は、かばいきれずに両方へ当たる
              if (!effect.all) damage -= taken
              popup(state, 'arm', `-${taken}`, 'damage', taken, { ...striker, joined })
              if (damage === 0) return
              joined = true
            }
            const blocked = Math.min(struck.block, damage)
            const lost = damage - blocked
            struck.block -= blocked
            struck.hp = Math.max(0, struck.hp - lost)
            if (ref === 'player' && lost > 0) battle.hurtThisTurn = true
            if (ref === 'player' && !byPlayer) chargeByHurt(state, lost)
            const hit = { ...striker, ...(wide && { wide }), ...(struck.statuses.vulnerable && { exposed: true }) }
            if (blocked > 0) popup(state, ref, 'キンッ', 'guard', blocked, { ...hit, joined })
            if (lost > 0 || blocked === 0) popup(state, ref, `-${lost}`, 'damage', lost, { ...hit, joined: joined || blocked > 0 })
            if (foe && cracked !== null) popup(state, ref, passiveOf(foe)!.name, 'guard', 0, { joined: true })
            if (foe) prick(state, ref as number)
            if (ref === 'player' && typeof actor === 'number' && resolving.length === 0 && battle.player.hp > 0) prickBack(state, actor)
          })
      }
      break
    }
    case 'block': {
      const amount = blockGain(baseBlock(effect), self)
      self.block += amount
      popup(state, actor, `+${amount} ブロック`, 'block', amount, cause)
      if (byPlayer) emit(state, { type: 'blockGained', amount }, resolving)
      break
    }
    case 'status': {
      const refs: UnitRef[] =
        effect.target === 'self' ? [actor] : effect.all && byPlayer ? battle.enemies.map((_, i) => i) : [foeRef]
      for (const ref of refs) addStatus(state, ref, effect.status, effect.amount, cause, byPlayer, resolving)
      break
    }
    case 'multiply': {
      const stacks = unitOf(battle, foeRef).statuses[effect.status] ?? 0
      if (stacks > 0) addStatus(state, foeRef, effect.status, stacks * (effect.factor - 1), cause, byPlayer, resolving)
      break
    }
    case 'trigger': {
      const foe = unitOf(battle, foeRef)
      const def = STATUSES[effect.status]
      const loss = def.turnStartHpLoss?.(foe.statuses[def.id] ?? 0) ?? 0
      if (foe.hp <= 0 || loss <= 0) break
      foe.hp = Math.max(0, foe.hp - loss)
      popup(state, foeRef, `${def.name} -${loss}`, 'poison', loss, cause)
      break
    }
    case 'loseHp': {
      const lost = Math.min(effect.amount, self.hp - 1)
      self.hp -= lost
      if (lost <= 0) break
      if (byPlayer) battle.hurtThisTurn = true
      popup(state, actor, `HP -${lost}`, 'cost', lost, cause)
      break
    }
    case 'addCard':
      if (!byPlayer || (effect.unlessHeld && battle.hand.some(({ cardId }) => cardId === effect.cardId))) break
      for (let i = 0; i < effect.amount; i++) makeCard(state, effect.cardId)
      break
    case 'addAttacks': {
      const pool = rewardPool(state.run.role, state.run.personality).filter((id) => CARDS[id].type === 'attack')
      if (byPlayer) for (let i = 0; i < effect.amount; i++) makeCard(state, pick(state, pool))
      break
    }
    case 'power':
      if (!byPlayer) break
      battle.powers[effect.power] = (battle.powers[effect.power] ?? 0) + effect.amount
      popup(state, actor, POWERS[effect.power].name, 'buff', effect.amount, cause)
      break
    case 'heal': {
      const healed = Math.min(effect.amount, self.maxHp - self.hp)
      self.hp += healed
      if (healed > 0) popup(state, actor, `+${healed} HP`, 'heal', healed, cause)
      break
    }
    case 'draw':
      if (byPlayer) {
        const { perFoeWith } = effect
        const foes = perFoeWith ? battle.enemies.filter(({ hp, statuses }) => hp > 0 && (statuses[perFoeWith] ?? 0) > 0).length : 1
        const before = battle.hand.length
        drawCards(state, effect.amount * foes)
        // 引いて0コストにするカード同士が、互いを0コストにして終わらなくなるのを防ぐ
        const drawn = battle.hand.slice(before).filter((card) => !cardOf(card).effects.some((e) => e.kind === 'draw' && e.free))
        if (effect.free) makeFree(state, drawn, effect.free)
      }
      break
    case 'redraw': {
      if (!byPlayer) break
      const thrown = battle.hand.splice(0)
      battle.discardPile.push(...thrown)
      drawCards(state, thrown.length + effect.extra)
      break
    }
    case 'freeRandom': {
      // 0コストにするカード同士が、互いを0コストにして終わらなくなるのを防ぐ
      const others = battle.hand.filter((card) => !cardOf(card).effects.some((e) => e.kind === 'freeRandom'))
      if (byPlayer) makeFree(state, others, effect.amount)
      break
    }
    case 'discard': {
      if (!byPlayer) break
      const count = effect.amount === 'all' ? battle.hand.length : effect.amount
      for (let i = 0; i < count; i++) {
        const card = takeRandom(state, battle.hand)
        if (card) battle.discardPile.push(card)
      }
      break
    }
    case 'exhaust':
      if (!byPlayer) break
      for (let i = 0; i < effect.amount; i++) {
        const card = effect.from === 'hand' ? takeRandom(state, battle.hand) : takeTop(state)
        if (!card) break
        // 山札からなくなるカードは見えないので、名前を知らせる
        if (effect.from === 'draw') popup(state, actor, `${cardOf(card).name}が使い切りに`, 'buff', 1)
        exhaustCard(state, card, resolving)
      }
      break
    case 'recover':
      for (let i = 0; byPlayer && i < effect.amount && battle.hand.length < HAND_LIMIT; i++) {
        const card = takeRandom(state, battle.discardPile)
        if (card) intoHand(state, card)
      }
      break
    case 'freePowers': {
      if (!byPlayer) break
      const powers = battle.hand.filter((card) => cardOf(card).type === 'power').map(({ uid }) => uid)
      battle.freeCards.push(...powers)
      if (powers.length > 0) popup(state, actor, 'パワーが0コスト', 'buff', powers.length, cause)
      break
    }
    case 'stars': {
      if (!byPlayer) break
      const gained = Math.min(effect.amount, STAR_LIMIT - battle.stars)
      battle.stars += gained
      if (gained <= 0) break
      popup(state, actor, `スター +${gained}`, 'star', gained, cause)
      emit(state, { type: 'starsGained', amount: gained }, resolving)
      break
    }
    case 'starGrowth': {
      const amount = Math.floor(battle.stars / effect.per) * effect.amount
      if (amount > 0) applyEffect(state, actor, foeRef, { kind: 'stars', amount }, resolving)
      break
    }
    case 'scry': {
      if (!byPlayer) break
      // 足りなければ、捨て札を切り直して下に足す
      if (battle.drawPile.length < effect.amount) {
        battle.drawPile.unshift(...shuffle(state, battle.discardPile))
        battle.discardPile = []
      }
      battle.scry = Math.min(effect.amount, battle.drawPile.length)
      break
    }
    case 'forge':
      if (!byPlayer) break
      battle.forge += effect.amount
      popup(state, actor, `${CARDS[effect.cardId].name} +${effect.amount}`, 'forge', effect.amount, cause)
      break
    case 'summon':
      if (byPlayer) healArm(state, effect.amount, cause)
      break
    case 'armMaxHp':
      if (!byPlayer || !battle.arm) break
      battle.arm.maxHp += effect.amount
      popup(state, 'arm', `最大HP +${effect.amount}`, 'summon', effect.amount, cause)
      break
    case 'sacrifice': {
      if (!byPlayer || !battle.arm || battle.arm.hp <= 0) break
      const given = battle.arm.hp
      battle.arm.hp = 0
      popup(state, 'arm', `HP -${given}`, 'cost', given, cause)
      applyEffect(state, actor, foeRef, { kind: 'block', amount: given + effect.amount }, resolving)
      break
    }
    case 'energy':
      if (byPlayer) battle.energy += effect.amount
      break
    case 'deployRandom':
      if (!byPlayer) break
      for (let i = 0; i < effect.amount; i++) {
        applyEffect(state, actor, foeRef, { kind: 'power', power: pick(state, effect.powers), amount: 1 }, resolving)
      }
      break
    case 'scrapDevices': {
      const amount = deviceCount(battle.powers)
      if (!byPlayer || amount === 0) break
      for (const id of Object.keys(battle.powers)) if (isDevice(id)) delete battle.powers[id]
      emit(state, { type: 'devicesReleased', amount }, resolving)
      break
    }
    case 'trade': {
      if (!byPlayer) break
      const sold = battle.hand.filter(({ cardId }) => cardId === effect.cardId)
      if (sold.length === 0) break
      battle.hand = battle.hand.filter((card) => !sold.includes(card))
      battle.discardPile.push(...sold)
      applyEffects(
        state,
        actor,
        foeRef,
        [
          { kind: 'damage', amount: effect.amount * sold.length, all: true },
          { kind: 'draw', amount: sold.length },
        ],
        resolving,
      )
      break
    }
    case 'hone': {
      if (!byPlayer) break
      const blades = battle.hand.filter(({ cardId }) => cardId === effect.cardId)
      for (const blade of blades) {
        blade.honed = (blade.honed ?? 0) + 1
        blade.bonus = (blade.bonus ?? 0) + effect.amount
      }
      if (blades.length > 0) popup(state, actor, `${CARDS[effect.cardId].name}${blades.length}枚 +${effect.amount}`, 'whet', effect.amount, cause)
      break
    }
    case 'exhaustPick': {
      const index = battle.hand.findIndex(({ uid }) => uid === battle.picked)
      battle.picked = null
      if (!byPlayer || index < 0) break
      // 今のコストで数えるので、手札にあるうちに調べる
      const { cost } = handCard(battle, battle.hand[index])
      const [card] = battle.hand.splice(index, 1)
      exhaustCard(state, card, resolving)
      if (effect.starsPerCost && cost > 0) applyEffects(state, actor, foeRef, [{ kind: 'stars', amount: cost * effect.starsPerCost }], resolving)
      applyEffects(state, actor, foeRef, cardOf(card).type === 'attack' ? effect.attack : effect.other, resolving)
      break
    }
    case 'split': {
      const { stampOn } = battle
      battle.stampOn = null
      if (byPlayer && effect.halve && stampOn) {
        const cut = pressStamp(state, HALVING, stampOn)
        if (cut) popup(state, cut.unit, cut.text, 'slice', cut.amount, cause)
        cutStray(state)
        break
      }
      const card = takePicked(battle)
      if (!byPlayer) break
      if (!card) {
        makeCard(state, effect.fallback)
        break
      }
      battle.hand = battle.hand.filter((c) => c !== card)
      countTrick(state)
      popup(state, actor, `${cardOf(card).name}を分解！`, 'snip', 1, cause)
      for (const cardId of effect.cards) makeCard(state, cardId)
      exhaustCard(state, card, resolving)
      if (effect.halve) cutStray(state)
      break
    }
    case 'force':
      // 使い終えてから、battle.ts が次の1枚を使う
      break
    case 'steal': {
      if (!byPlayer || typeof foeRef !== 'number') break
      const { stampOn } = battle
      battle.stampOn = null
      const icon = effect.any && stampOn?.kind === 'icon' ? stampOn : null
      const from = icon?.unit ?? foeRef
      const loot: Loot | null = takeLoot(unitOf(battle, from), icon?.mark)
      if (!loot) {
        drawCards(state, 1)
        break
      }
      countTrick(state)
      popup(state, from, `${loot.name}を${from === 'player' ? '引っこ抜いた' : '強奪'}！`, 'trick', 1, cause)
      makeCard(state, effect.cardId, { loot })
      break
    }
    case 'trap':
      if (!byPlayer || battle.traps.length >= TRAP_LIMIT) break
      battle.traps.push({ id: state.nextId++, trap: effect.trap, effects: effect.effects, dodge: effect.dodge })
      popup(state, actor, '罠を設置', 'trick', 1, cause)
      break
    case 'copyCard': {
      if (!byPlayer) break
      const { name } = CARDS[effect.cardId]
      // 強化やスタンプも、そのまま写す
      const [original] = battle.hand.filter(({ cardId }) => cardId === effect.cardId).sort((a, b) => copyValue(b) - copyValue(a))
      if (original) {
        makeCard(state, effect.cardId, original)
        popup(state, actor, `${name}が分身！`, 'trick', 1, cause)
        break
      }
      const before = battle.hand.length
      drawCards(state, 1)
      const [drawn] = battle.hand.slice(before)
      if (!drawn) break
      popup(state, actor, `${cardOf(drawn).name}が${name}に！`, 'trick', 1, cause)
      drawn.cardId = effect.cardId
      delete drawn.loot
      break
    }
    case 'stamp': {
      const { stampOn } = battle
      battle.stampOn = null
      const pressed = byPlayer && stampOn && pressStamp(state, effect, stampOn)
      if (pressed) popup(state, pressed.unit, pressed.text, stampOn.kind === 'card' ? 'whet' : 'trick', pressed.amount, cause)
      break
    }
    case 'swapBlock': {
      const foe = unitOf(battle, foeRef)
      if (!byPlayer || self.block === foe.block) break
      const mine = self.block
      self.block = foe.block
      foe.block = mine
      popup(state, actor, `ブロック ${mine}⇄${self.block}`, 'trick', self.block, cause)
      break
    }
    case 'purgeBlock': {
      if (!byPlayer || self.block <= 0) break
      const lost = self.block
      const gained = Math.floor(lost / effect.per)
      self.block = 0
      battle.energy += gained
      popup(state, actor, `ブロック -${lost}`, 'cost', lost, cause)
      if (gained > 0) popup(state, actor, `エナジー +${gained}`, 'buff', gained, cause)
      break
    }
    case 'conjure':
      for (let i = 0; byPlayer && i < effect.amount; i++) conjureCard(state)
      break
    case 'energyDebt':
      if (!byPlayer) break
      battle.energyDebt += effect.amount
      popup(state, actor, `次のエナジー -${effect.amount}`, 'debuff', effect.amount, cause)
      break
    case 'drawDebt':
      if (!byPlayer) break
      battle.drawDebt += effect.amount
      popup(state, actor, `次のドロー -${effect.amount}`, 'debuff', effect.amount, cause)
      break
    case 'cleanse': {
      const { lastingStatus } = WORLDS[state.run.worldType].rules
      const cured = Object.values(STATUSES).filter(({ id, kind }) => kind === 'debuff' && (self.statuses[id] ?? 0) > (byPlayer && id === lastingStatus ? 1 : 0))
      for (const { id } of cured) {
        if (byPlayer && id === lastingStatus) self.statuses[id] = 1
        else delete self.statuses[id]
      }
      if (cured.length > 0) popup(state, actor, 'デバフ解除', 'buff', cured.length, cause)
      break
    }
    case 'awaken':
      if (!byPlayer || battle.powers[AWAKENING]) break
      battle.powers[AWAKENING] = 1
      popup(state, actor, '🔥ヒーロー覚醒！', 'awaken', 1, cause)
      addStatus(state, actor, 'strength', AWAKEN_STRENGTH, cause, byPlayer, resolving)
      break
    case 'snare':
      if (byPlayer) break
      for (let i = 0; i < effect.amount; i++) {
        const card = { uid: state.nextId++, cardId: effect.cardId, made: true }
        if (effect.to === 'draw') battle.drawPile.splice(randomInt(state, 0, battle.drawPile.length), 0, card)
        else if (battle.hand.length < HAND_LIMIT) battle.hand.push(card)
      }
      popup(state, 'player', `${effect.to === 'hand' ? '手札' : '山札'}に${CARDS[effect.cardId].name}`, 'debuff', effect.amount, cause)
      break
  }
}

function addStatus(
  state: GameState,
  ref: UnitRef,
  status: StatusId,
  amount: number,
  cause: Pick<Popup, 'by'>,
  byPlayer: boolean,
  resolving: string[],
) {
  const target = unitOf(state.battle!, ref)
  // 同じカードの前半の攻撃で倒れた敵には付けない
  if (target.hp <= 0) return
  const def = STATUSES[status]
  target.statuses[status] = (target.statuses[status] ?? 0) + amount
  popup(state, ref, `${def.name} +${amount}`, def.kind, amount, cause)
  if (byPlayer && typeof ref === 'number' && def.kind === 'debuff') {
    emit(state, { type: 'debuffApplied', status, amount, target: ref }, resolving)
  }
  if (ref === 'player' && def.kind === 'debuff') emit(state, { type: 'debuffSuffered', status, amount }, resolving)
}

/** 敵のターンの終わりに、破滅の数値が残りHPに届いていれば即死させる */
export function reapRuined(state: GameState, index: number) {
  const enemy = state.battle!.enemies[index]
  if (enemy.hp <= 0 || (enemy.statuses.ruin ?? 0) < enemy.hp) return
  const lost = enemy.hp
  enemy.hp = 0
  popup(state, index, STATUSES.ruin.name, 'reap', lost)
}

/** ターンの開始・終了で状態異常を進め、毒などのダメージを表示する。 */
export function advanceStatuses(state: GameState, ref: UnitRef, timing: 'turnStart' | 'turnEnd') {
  for (const { def, loss } of tickStatuses(unitOf(state.battle!, ref), timing)) {
    popup(state, ref, `${def.name} -${loss}`, 'poison', loss)
    if (ref === 'player') state.battle!.hurtThisTurn = true
  }
  if (ref === 'player') wakeIfReady(state)
}
