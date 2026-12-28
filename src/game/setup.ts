/** 出航の支度。役職・性格・世界の組み合わせから、最初に持つものを決める。 */

import { PERSONALITIES, PERSONALITY_LIST } from '../data/personalities'
import { ROLE_LIST, ROLES } from '../data/roles'
import { WORLDS } from '../data/worlds'
import type { Setup } from './types'

export const DEFAULT_SETUP: Setup = { worldType: 'ocean', role: ROLE_LIST[0].id, personality: PERSONALITY_LIST[0].id }

/** 選択画面の予告も、実際の出航も、これを使う */
export function startingKit({ worldType, role, personality }: Setup) {
  const { relic, deck, maxHp } = ROLES[role]
  const own = PERSONALITIES[personality]
  const { startingCards = [], maxHpChange = 0 } = WORLDS[worldType].rules
  return {
    relics: [relic.id, own.relic.id],
    cards: [...deck, own.cards[0].id, ...startingCards],
    maxHp: maxHp + maxHpChange,
  }
}
