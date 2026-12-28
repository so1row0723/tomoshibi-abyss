/** 「ヒーロー魂」のゲージ。航海の間ずっと引き継ぐ（run.soul）。仕組みを持つ役職は、data/roles.ts の soul で決まる */

import { CARDS } from '../data/cards'
import { ROLES } from '../data/roles'
import type { GameState } from './types'

export const SOUL_MAX = 100

/** その役職のゲージの決まり。ゲージのない役職なら undefined */
export const soulOf = ({ run }: GameState) => ROLES[run.role].soul

function charge(state: GameState, amount: number) {
  state.run.soul = Math.min(SOUL_MAX, state.run.soul + amount)
}

/** カードを1枚使った */
export function chargeByCard(state: GameState, cardId: string) {
  const soul = soulOf(state)
  if (soul) charge(state, soul.perCard + (CARDS[cardId].owner === state.run.role ? soul.ownCard : 0))
}

/** 敵の攻撃でHPが減った */
export function chargeByHurt(state: GameState, lost: number) {
  const soul = soulOf(state)
  if (soul) charge(state, lost * soul.perHp)
}

/** 今、超必殺技を放てるか */
export const canUnleash = (state: GameState) =>
  !!soulOf(state) && state.run.soul >= SOUL_MAX && state.phase === 'battle' && state.battle?.active === 'player'
