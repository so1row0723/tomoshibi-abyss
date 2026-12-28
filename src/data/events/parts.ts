import type { EventEffect, Rarity } from '../../game/types'

/** イベントの選択肢で起きることを短く書くための部品。文は game/events.ts が数値から作る。 */

/** 負の数なら失う。HPを払って倒れることはない（足りなければ選べない） */
export const hp = (amount: number): EventEffect => ({ kind: 'hp', amount })
/** 増えるときは、同じだけHPも増える */
export const maxHp = (amount: number): EventEffect => ({ kind: 'maxHp', amount })
export const gold = (amount: number): EventEffect => ({ kind: 'gold', amount })
/** 書いたレアリティから出る。何も書かなければ、どのレアリティも出る */
export const relic = (...rarities: Rarity[]): EventEffect => ({ kind: 'relic', rarities: rarities.length > 0 ? rarities : undefined })
/** 欲張りの代償。ランダムな呪いカードがデッキに混ざる */
export const curse: EventEffect = { kind: 'curse' }
/** 今の役職で手に入るカードを1枚 */
export const card = (rarity: Rarity): EventEffect => ({ kind: 'card', rarity })
/** ランダムなカードを強化する */
export const upgrade = (count: number): EventEffect => ({ kind: 'upgrade', count })
/** 自分で選んだカードを1枚、強化する・手放す */
export const pickUpgrade: EventEffect = { kind: 'pick', change: 'upgrade' }
export const pickRemove: EventEffect = { kind: 'pick', change: 'remove' }
export const pickRemoveUpTo = (count: number): EventEffect => ({ kind: 'pick', change: 'remove', count })
