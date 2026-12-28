import type { CardDef } from '../game/types'

/**
 * 邪魔カード。敵や世界のルールが戦闘中に、手札や山札へ混ぜてくる。デッキには入らず、戦闘が終わると消える。
 * ここに足して、敵の行動に snareHand か snareDraw を書くと使える。図鑑にも自動で並ぶ。
 */
const snare = (def: Pick<CardDef, 'id' | 'name'> & Partial<CardDef>): CardDef => ({
  owner: 'snare',
  type: 'snare',
  rarity: 'common',
  cost: 0,
  effects: [],
  generated: true,
  exhaust: true,
  upgrade: {},
  ...def,
})

export const SNARES: CardDef[] = [
  snare({
    id: 'siren-song',
    name: '魅惑の歌声',
    compels: true,
    effects: [{ kind: 'discard', amount: 1 }],
    held: [{ kind: 'energyDebt', amount: 1 }],
  }),
  snare({ id: 'sticky-thread', name: '粘着の糸', cost: 1, blocksDraw: true }),
  snare({ id: 'crushing-despair', name: '絶望の重圧', cost: 1, note: '振り払うだけで、何も起きない' }),
  snare({ id: 'burn', name: 'やけど', cost: 1, held: [{ kind: 'damage', amount: 2, fixed: true }] }),
]
