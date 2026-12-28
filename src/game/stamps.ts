/** 画面の数字を書き換えるスタンプとハサミ、アイコンを選んで奪うマジックハンド。選べる場所を挙げ、選ばれた場所の数字を書き換える。 */

import { FAKE, FAKES } from '../data/fakes'
import { STATUSES } from '../data/statuses'
import { cardOf, numberOf } from './deck'
import { lootsOf } from './loot'
import { nextEnemyMove } from './moves'
import { handCard } from './relicRules'
import { pick, pickWeighted, random, randomInt } from './rng'
import { stampLabel, stampNumber } from './stampMath'
import { activeStatuses, effectDamage } from './statuses'
import type { BattleState, CardDef, CardInstance, Combatant, Effect, GameState, Stamp, StampTarget, UnitRef } from './types'

/** 書き換えで増やせる上限 */
const LIMIT = 999
export const EXHAUST_LIMIT = 99
const ENERGY_LIMIT = 99

export interface StampChoice {
  target: StampTarget
  from: number
  to: number
}

/** 数字の書き換え方と、書き換えられる範囲 */
interface Ink {
  stamp: Stamp
  /** エナジーとHPも選べる */
  forbidden?: boolean
  /** ブロックも選べる */
  blocks?: boolean
}

/** ハサミ。どの数字も、真っ二つにする */
export const HALVING: Ink = { stamp: { op: 'divide', amount: 2 }, forbidden: true, blocks: true }

/** 画面の数字を書き換えるカードなら、その書き換え方 */
export function stampOf({ effects }: Pick<CardDef, 'effects'>): Ink | undefined {
  for (const effect of effects) {
    if (effect.kind === 'stamp') return effect
    if (effect.kind === 'split' && effect.halve) return HALVING
  }
}

/** 奪うアイコンを選べるカードか */
export const picksIcon = ({ effects }: Pick<CardDef, 'effects'>) => effects.some((e) => e.kind === 'steal' && e.any)

const unitOf = ({ player, enemies }: BattleState, unit: 'player' | number) => (unit === 'player' ? player : enemies[unit])

/** 同じ場所か */
export const sameSpot = (a: StampTarget, b: StampTarget) => spotKey(a) === spotKey(b)
export const spotKey = (target: StampTarget) => Object.values(target).join('/')

/** 予告に数字の出る行動 */
const SHOWN: Effect['kind'][] = ['damage', 'block', 'status', 'heal', 'snare']

/** HPは、最大HPより増えない。自分のHPは、1より減らない */
const cappedHp = (unit: 'player' | number, { maxHp }: Combatant, value: number) => Math.min(maxHp, Math.max(unit === 'player' ? 1 : 0, value))

/** 生きている相手 */
const livingUnits = ({ enemies }: BattleState): ('player' | number)[] => ['player', ...enemies.flatMap(({ hp }, i) => (hp > 0 ? [i] : []))]

/** 引っこ抜けるアイコン。1つもなければ null（選ばずに使える） */
function iconChoices(battle: BattleState): StampChoice[] | null {
  const choices = livingUnits(battle).flatMap((unit) => lootsOf(unitOf(battle, unit)).map(({ mark, amount }): StampChoice => ({ target: { kind: 'icon', unit, mark }, from: amount, to: 0 })))
  return choices.length > 0 ? choices : null
}

/** uid のカードを使うときに選べる場所と、使う前後の数字。変わらない場所は挙げない。場所を選ばないカードなら null */
export function stampChoices(battle: BattleState, uid: number, paid?: number): StampChoice[] | null {
  const card = battle.hand.find((c) => c.uid === uid)
  if (!card) return null
  if (picksIcon(cardOf(card))) return iconChoices(battle)
  const ink = stampOf(cardOf(card))
  if (!ink) return null
  const { stamp, forbidden, blocks } = ink
  const { player, enemies, hand, exhaustPile } = battle
  const choices: StampChoice[] = []
  const add = (target: StampTarget, from: number, limit = LIMIT) => choices.push({ target, from, to: Math.min(limit, stampNumber(from, stamp)) })

  for (const other of hand) {
    if (other.uid === uid) continue
    const def = handCard(battle, other)
    const from = numberOf(cardOf(other), stamp)
    if (from !== null) add({ kind: 'card', uid: other.uid, part: 'number' }, from)
    if (!def.unplayable) add({ kind: 'card', uid: other.uid, part: 'cost' }, def.cost)
  }
  enemies.forEach((enemy, i) => {
    if (enemy.hp <= 0) return
    nextEnemyMove(enemy).effects.forEach((e, at) => {
      if (!SHOWN.includes(e.kind)) return
      add({ kind: 'intent', enemy: i, at }, e.kind === 'damage' ? effectDamage(e, enemy, player) : (e as { amount: number }).amount)
    })
  })
  const units = livingUnits(battle)
  for (const unit of units) for (const { def, stacks } of activeStatuses(unitOf(battle, unit))) add({ kind: 'status', unit, status: def.id }, stacks)
  add({ kind: 'exhaust' }, exhaustPile.length, EXHAUST_LIMIT)
  if (forbidden) {
    // このカードのコストを払ったあとの、残りを書き換える
    add({ kind: 'energy' }, Math.max(0, battle.energy - (paid ?? handCard(battle, card).cost)), ENERGY_LIMIT)
    for (const unit of units) {
      const { hp } = unitOf(battle, unit)
      choices.push({ target: { kind: 'hp', unit }, from: hp, to: cappedHp(unit, unitOf(battle, unit), stampNumber(hp, stamp)) })
    }
  }
  if (blocks) for (const unit of units) add({ kind: 'block', unit }, unitOf(battle, unit).block)
  return choices.filter(({ from, to }) => from !== to)
}

/** 自分にとって、どれだけ得な書き換えか。損なら負。自動プレイと、『つかう』が勝手に押すときの目安 */
export function stampWorth(battle: BattleState, { target, from, to }: StampChoice): number {
  const gained = to - from
  switch (target.kind) {
    case 'card': {
      if (target.part === 'cost') return -gained * 4
      const { effects } = cardOf(battle.hand.find(({ uid }) => uid === target.uid)!)
      const hits = effects.reduce((sum, e) => (e.kind === 'damage' ? sum + (e.times ?? 1) * (e.per ? 2 : 1) : sum), 0)
      return gained * Math.max(1, hits)
    }
    case 'intent': {
      const enemy = battle.enemies[target.enemy]
      const effect = nextEnemyMove(enemy).effects[target.at]
      return -gained * (effect.kind === 'damage' ? (effect.times ?? 1) : effect.kind === 'status' ? 3 : 1)
    }
    case 'status': {
      const helps = (STATUSES[target.status].kind === 'buff') === (target.unit === 'player')
      return gained * (helps ? 1 : -1) * (target.status === 'strength' ? 5 : 1.5)
    }
    case 'exhaust':
      return gained * (battle.hand.some((card) => cardOf(card).effects.some((e) => e.kind === 'damage' && e.per === 'exhausted')) ? 4 : 0.5)
    case 'energy':
      return gained * 5
    case 'hp':
    case 'block':
      return target.unit === 'player' ? gained : -gained
    case 'icon': {
      const { unit, mark } = target
      const good = mark === 'thorns' || mark === 'block' || STATUSES[mark].kind === 'buff'
      // 自分のデバフは、消したうえで敵に押し付けられる。自分のバフと敵のデバフは、奪っても元に戻すだけ
      if (unit === 'player') return good ? 0 : from * 3
      return !good ? 0 : mark === 'block' ? from : from * 5
    }
  }
}

/** 使い切りの山に、カードと形だけが似たものを1つ紛れ込ませる */
function slipFake(state: GameState) {
  const { exhaustPile } = state.battle!
  const { id, lines } = pickWeighted(state, FAKES, ({ weight }) => weight)
  const card: CardInstance = { uid: state.nextId++, cardId: 'fake', made: true, fake: { id, line: randomInt(state, 0, lines.length - 1) } }
  // 本物に混ざって並ぶ
  exhaustPile.splice(randomInt(state, 0, exhaustPile.length), 0, card)
}

/** 使い切りの中の偽物が、ハサミに巻き込まれる確率 */
const STRAY_CUT_CHANCE = 0.7

/** 概念のハサミ＋を使うと、使い切りの中の偽物が1つ、空間ごと切られて真っ二つになることがある。何も知らせず、一覧で見つけてもらう */
export function cutStray(state: GameState) {
  const battle = state.battle!
  const whole = battle.exhaustPile.filter(({ fake }) => fake && !fake.halved)
  if (whole.length === 0 || random(state) >= STRAY_CUT_CHANCE) return
  const card = pick(state, whole)
  const { id } = card.fake!
  card.fake = { id, line: randomInt(state, 0, FAKE[id].cutLines.length - 1), halved: true }
  battle.strayCuts++
}

/** 選んだ場所の数字を書き換え、知らせる文と、出す場所を返す */
export function pressStamp(state: GameState, { stamp }: Pick<Ink, 'stamp'>, target: StampTarget): { unit: UnitRef; text: string; amount: number } | null {
  const battle = state.battle!
  switch (target.kind) {
    case 'card': {
      const card = battle.hand.find(({ uid }) => uid === target.uid)
      if (!card) return null
      const { name } = cardOf(card)
      if (target.part === 'number') {
        card.stamps = [...(card.stamps ?? []), stamp]
        return { unit: 'player', text: `${name} ${stampLabel(stamp)}！`, amount: 1 }
      }
      const { cost } = handCard(battle, card)
      const next = stampNumber(cost, stamp)
      battle.costs[card.uid] = next
      // このターンだけの0コストより、書き換えたコストを優先する
      battle.freeCards = battle.freeCards.filter((uid) => uid !== card.uid)
      return { unit: 'player', text: `${name}のコスト ${cost}→${next}`, amount: 1 }
    }
    case 'intent': {
      const enemy = battle.enemies[target.enemy]
      const read = () => {
        const effect = nextEnemyMove(enemy).effects[target.at]
        return effect.kind === 'damage' ? effectDamage(effect, enemy, battle.player) : (effect as { amount: number }).amount
      }
      const from = read()
      enemy.stamps = { ...enemy.stamps, [target.at]: [...(enemy.stamps?.[target.at] ?? []), stamp] }
      return { unit: target.enemy, text: `予告 ${from}→${read()}`, amount: 1 }
    }
    case 'status': {
      const { statuses } = unitOf(battle, target.unit)
      const from = statuses[target.status] ?? 0
      const to = Math.min(LIMIT, stampNumber(from, stamp))
      statuses[target.status] = to
      return { unit: target.unit, text: `${STATUSES[target.status].name} ${from}→${to}`, amount: 1 }
    }
    case 'exhaust': {
      const from = battle.exhaustPile.length
      const to = Math.min(EXHAUST_LIMIT, stampNumber(from, stamp))
      if (to < from) battle.vanished.push(...battle.exhaustPile.splice(to))
      for (let i = from; i < to; i++) slipFake(state)
      return { unit: 'player', text: `使い切り ${from}→${to}${to > from ? '？' : ''}`, amount: 1 }
    }
    case 'energy': {
      const from = battle.energy
      battle.energy = Math.min(ENERGY_LIMIT, stampNumber(from, stamp))
      return { unit: 'player', text: `エナジー ${from}→${battle.energy}`, amount: 1 }
    }
    case 'hp': {
      const unit = unitOf(battle, target.unit)
      const from = unit.hp
      unit.hp = cappedHp(target.unit, unit, stampNumber(from, stamp))
      if (target.unit === 'player' && unit.hp < from) battle.hurtThisTurn = true
      return { unit: target.unit, text: `HP ${from}→${unit.hp}`, amount: Math.max(1, from - unit.hp) }
    }
    case 'block': {
      const unit = unitOf(battle, target.unit)
      const from = unit.block
      unit.block = stampNumber(from, stamp)
      return { unit: target.unit, text: `ブロック ${from}→${unit.block}`, amount: 1 }
    }
    // アイコンは、書き換えずに奪う（game/effects.ts）
    case 'icon':
      return null
  }
}

/** 『つかう』が勝手に選ぶ場所。得になる場所があれば、その中からランダムに選ぶ */
export function randomSpot(state: GameState, uid: number): StampTarget | null {
  const battle = state.battle!
  const choices = stampChoices(battle, uid, Math.min(battle.energy, handCard(battle, battle.hand.find((c) => c.uid === uid)!).cost)) ?? []
  const good = choices.filter((choice) => stampWorth(battle, choice) > 0)
  const pool = good.length > 0 ? good : choices
  return pool.length > 0 ? pick(state, pool).target : null
}
