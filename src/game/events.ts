/** 「未知の遭遇」の進行。どんなイベントがあるかは data/events/ にある。 */

import { CARDS, rewardPool } from '../data/cards'
import { CURSES } from '../data/curses'
import { EVENT_POOLS, EVENTS } from '../data/events'
import { RARITIES } from '../data/rarities'
import { removable, upgradeCard } from './deck'
import { realmHere } from './map'
import { gainRelic } from './rewards'
import { pick, random, shuffle } from './rng'
import type { CardInstance, EventChoice, EventEffect, EventGain, GameState, RunState } from './types'
import { upgradable } from './worldRules'

/** 最大HPは、これより下がらない */
export const MIN_MAX_HP = 20

type Vitals = Pick<RunState, 'hp' | 'maxHp' | 'gold'>

/** まだ起きていないイベントを優先して選ぶ */
export function openEvent(state: GameState) {
  const { run } = state
  const pool = EVENT_POOLS[realmHere(run).world].map(({ id }) => id)
  const fresh = pool.filter((id) => !run.metEvents.includes(id))
  const eventId = pick(state, fresh.length > 0 ? fresh : pool)
  run.metEvents.push(eventId)
  state.phase = 'event'
  state.event = { eventId, result: null }
}

// ---------------------------------------------------------------- 選べるかどうか

/** HP・最大HP・金貨だけを動かす。ほかの効果では何もしない */
function settle(vitals: Vitals, effect: EventEffect) {
  if (effect.kind === 'hp') vitals.hp = Math.min(vitals.maxHp, vitals.hp + effect.amount)
  if (effect.kind === 'gold') vitals.gold += effect.amount
  if (effect.kind === 'maxHp') {
    vitals.maxHp += effect.amount
    vitals.hp = Math.min(vitals.maxHp, vitals.hp + Math.max(0, effect.amount))
  }
}

/** 自分で選ぶ効果の対象になるカード。そういう効果がなければ null */
export function pickableCards(run: RunState, choice: EventChoice): { change: 'upgrade' | 'remove'; cards: CardInstance[] } | null {
  const effect = choice.effects.find((e) => e.kind === 'pick')
  if (!effect) return null
  return { change: effect.change, cards: effect.change === 'upgrade' ? upgradable(run) : removable(run.deck) }
}

/** 今は選べない理由。選べるなら null。賭けは、外れたときの代償も払えなければ選べない */
export function blockedReason(run: RunState, choice: EventChoice): string | null {
  for (const effects of [choice.effects, choice.risk?.effects ?? []]) {
    const vitals: Vitals = { hp: run.hp, maxHp: run.maxHp, gold: run.gold }
    for (const effect of effects) {
      settle(vitals, effect)
      if (vitals.gold < 0) return '金貨が足りない'
      if (vitals.hp <= 0) return 'HPが足りない'
      if (vitals.maxHp < MIN_MAX_HP) return '最大HPが足りない'
      const upgrades = effect.kind === 'upgrade' || (effect.kind === 'pick' && effect.change === 'upgrade')
      if (upgrades && upgradable(run).length === 0) return '強化できるカードがない'
      if (effect.kind === 'pick' && effect.change === 'remove' && removable(run.deck).length === 0) return '手放せるカードがない'
    }
  }
  return null
}

/** 今の役職で見える選択肢。index は choices の中の番号のまま */
export const visibleChoices = (run: RunState, eventId: string) =>
  EVENTS[eventId].choices
    .map((choice, index) => ({ choice, index }))
    .filter(({ choice }) => !choice.role || choice.role === run.role)

// ---------------------------------------------------------------- 選んだとき

/** 実行し、実際に得たもの・失ったものを返す。uids は、自分で選んだカード。祝福（blessings.ts）でも使う */
export function applyEventEffect(state: GameState, effect: EventEffect, uids: number[] = []): EventGain[] {
  const { run } = state
  switch (effect.kind) {
    case 'hp':
    case 'maxHp':
    case 'gold': {
      const before = run[effect.kind]
      settle(run, effect)
      const amount = run[effect.kind] - before
      return amount === 0 ? [] : [{ kind: effect.kind, amount }]
    }
    case 'relic':
      return [gainRelic(state, effect.rarities)]
    case 'card': {
      const cardId = pick(state, rewardPool(run.role, run.personality).filter((id) => CARDS[id].rarity === effect.rarity))
      const card = { uid: state.nextId++, cardId }
      run.deck.push(card)
      return [{ kind: 'card', card: { ...card } }]
    }
    case 'curse': {
      const card = { uid: state.nextId++, cardId: pick(state, CURSES).id }
      run.deck.push(card)
      return [{ kind: 'curse', card: { ...card } }]
    }
    case 'upgrade':
      return shuffle(state, upgradable(run))
        .slice(0, effect.count)
        .map((card) => {
          upgradeCard(card)
          return { kind: 'upgrade', card: { ...card } }
        })
    case 'pick': {
      const cards = run.deck.filter((card) => uids.includes(card.uid))
      if (effect.change === 'upgrade') for (const card of cards) upgradeCard(card)
      else run.deck = run.deck.filter((card) => !cards.includes(card))
      return cards.map((card) => ({ kind: effect.change, card: { ...card } }))
    }
  }
}

/** 選択肢を選ぶ。uid は、カードを自分で選ぶ効果のときだけ要る。受け付けられなければ false */
export function chooseEvent(state: GameState, index: number, uid?: number): boolean {
  const { run, event } = state
  if (state.phase !== 'event' || !event || event.result) return false
  const choice = visibleChoices(run, event.eventId).find((option) => option.index === index)?.choice
  if (!choice || blockedReason(run, choice)) return false
  const picking = pickableCards(run, choice)
  if (picking && !picking.cards.some((card) => card.uid === uid)) return false

  const { risk } = choice
  const failed = !!risk && random(state) * 100 < risk.percent
  const { effects, result } = failed ? risk : choice
  event.result = { text: result, failed, gains: effects.flatMap((effect) => applyEventEffect(state, effect, uid === undefined ? [] : [uid])) }
  return true
}

// ---------------------------------------------------------------- 表示

export interface EffectNote {
  text: string
  tone: 'good' | 'bad'
}

const VITAL_NAMES = { hp: 'HP', maxHp: '最大HP', gold: '金貨' }

export const vitalText = (kind: keyof typeof VITAL_NAMES, amount: number) =>
  `${VITAL_NAMES[kind]} ${amount > 0 ? '+' : '−'}${Math.abs(amount)}${kind === 'gold' ? ' G' : ''}`

export function describeEventEffect(effect: EventEffect): EffectNote {
  switch (effect.kind) {
    case 'hp':
    case 'maxHp':
    case 'gold':
      return { text: vitalText(effect.kind, effect.amount), tone: effect.amount > 0 ? 'good' : 'bad' }
    case 'relic':
      return { text: `${effect.rarities ? effect.rarities.map((id) => RARITIES[id].name).join('〜') : 'ランダム'}のレリックを1つ`, tone: 'good' }
    case 'card':
      return { text: `${RARITIES[effect.rarity].name}のカードを1枚`, tone: 'good' }
    case 'curse':
      return { text: '呪いカードが1枚混ざる', tone: 'bad' }
    case 'upgrade':
      return { text: `ランダムなカード${effect.count}枚を強化`, tone: 'good' }
    case 'pick':
      return { text: `カードを${effect.count ? `${effect.count}枚まで` : '1枚'}選んで${effect.change === 'upgrade' ? '強化' : '手放す'}`, tone: 'good' }
  }
}
