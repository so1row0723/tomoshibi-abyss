/** 出航した直後の「海の守護神の祝福」。どんな祝福があるかは data/blessings.ts にある。 */

import { BLESSING_SLOTS, BLESSINGS } from '../data/blessings'
import { removable } from './deck'
import { applyEventEffect } from './events'
import { pick } from './rng'
import type { GameState } from './types'

/** 4つの祝福を並べる。顔ぶれは別の乱数で決めるので、祝福を足しても、同じ seed の海図や宝箱は変わらない */
export function offerBlessings(state: GameState, seed: number) {
  const dice = { rng: seed ^ 0x51ab3c7d }
  state.phase = 'blessing'
  state.blessing = { options: BLESSING_SLOTS.map((slot) => pick(dice, slot).id), chosen: null, gains: [] }
}

/** この祝福で、自分で選べるカードの枚数。選ばない祝福なら0 */
export const blessingPicks = (id: string) => {
  const effect = BLESSINGS[id].effects.find((e) => e.kind === 'pick')
  return effect ? (effect.count ?? 1) : 0
}

/** 祝福を1つ受ける。uids は、自分でカードを選ぶ祝福のときだけ要る。受け付けられなければ false */
export function chooseBlessing(state: GameState, id: string, uids: number[] = []): boolean {
  const { run, blessing } = state
  if (state.phase !== 'blessing' || !blessing || blessing.chosen || !blessing.options.includes(id)) return false
  if (uids.length > blessingPicks(id) || new Set(uids).size !== uids.length) return false
  if (!uids.every((uid) => removable(run.deck).some((card) => card.uid === uid))) return false
  blessing.chosen = id
  blessing.gains = BLESSINGS[id].effects.flatMap((effect) => applyEventEffect(state, effect, uids))
  return true
}
