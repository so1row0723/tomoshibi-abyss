import { reducer } from './engine'
import type { BattleState, GameState, StampTarget } from './types'

/**
 * カードを使ったらどうなるかを、実際には使わずに調べる。使えないカードなら null。
 * 本番と同じ処理を通すので、弱体・ブロック・レリックの分も必ず一致する。
 */
export function previewCard(state: GameState, uid: number, target?: number, pick?: number, stamp?: StampTarget): BattleState | null {
  const next = reducer(state, { type: 'PLAY_CARD', uid, target, pick, stamp })
  return next === state ? null : next.battle
}
