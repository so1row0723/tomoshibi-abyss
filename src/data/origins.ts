/**
 * 専用のレリックとカードを持つもの（役職と性格）の一覧。
 * cards.ts と relics.ts がここから集めるので、役職や性格を足しても、ほかのデータを直す必要はない。
 */

import type { OwnCard, OwnRelic } from '../game/types'
import { PERSONALITY_LIST } from './personalities'
import { ROLE_LIST } from './roles'

interface Origin {
  id: string
  name: string
  /** 役職と性格を区別した呼び名 */
  label: string
  color: string
  relic: OwnRelic
  cards: OwnCard[]
}

export const ORIGIN_LIST: Origin[] = [
  ...ROLE_LIST.map(({ id, name, color, relic, cards }) => ({ id, name, label: name, color, relic, cards })),
  ...PERSONALITY_LIST.map(({ id, name, color, relic, cards }) => ({ id, name, label: `性格「${name}」`, color, relic, cards })),
]

export const ORIGINS: Record<string, Origin> = Object.fromEntries(ORIGIN_LIST.map((origin) => [origin.id, origin]))
