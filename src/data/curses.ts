import type { CardDef } from '../game/types'

/**
 * 呪いカード。欲張りの代償としてデッキに混ざる、お邪魔カード。
 * 報酬や闇市には並ばず、強化もできない。闇市の破棄、休憩所のお祓い、手放すイベントで取り除ける。
 * 状態異常の「呪い」とは別のもの。ここに足すだけで、混ざる候補と図鑑に加わる。
 * bound を付けたものだけは、何をしても取り除けない。
 */
const curse = (def: Pick<CardDef, 'id' | 'name'> & Partial<CardDef>): CardDef => ({
  owner: 'curse',
  type: 'curse',
  rarity: 'common',
  cost: 0,
  effects: [],
  upgrade: {},
  ...def,
})

export const CURSES: CardDef[] = [
  curse({
    id: 'deep-weight',
    name: '深海の重り',
    unplayable: true,
    held: [{ kind: 'damage', amount: 2, fixed: true }],
  }),
  curse({ id: 'seasickness', name: '船酔い', unplayable: true, note: '手札を1枚ふさぐ' }),
  curse({
    id: 'dead-whisper',
    name: '亡者のささやき',
    unplayable: true,
    held: [{ kind: 'status', target: 'self', status: 'weak', amount: 1 }],
  }),
  curse({ id: 'clinging-kelp', name: '絡みつく海藻', cost: 1, exhaust: true, note: '払いのけるだけで、何も起きない' }),
]

/** 特級呪い。祝福やイベントでは混ざらず、決まった世界のデッキにだけ、はじめから入っている */
export const SHACKLE: CardDef = curse({
  id: 'abyss-shackle',
  name: '深淵の枷',
  rarity: 'rare',
  unplayable: true,
  bound: true,
  held: [{ kind: 'damage', amount: 3, fixed: true }],
  note: 'デッキから取り除けない',
})
