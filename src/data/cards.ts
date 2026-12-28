import type { CardDef } from '../game/types'
import { block, damage, damageAll, draw, energy, gain, inflict } from './effects'
import { CURSES, SHACKLE } from './curses'
import { SNARES } from './snares'
import { ORIGIN_LIST } from './origins'

/**
 * 共通カード。説明文は effects から自動生成されるので、
 * ここに1件足すだけで報酬と闇市に出るようになる。
 * 役職と性格の専用カードは、roles.ts と personalities.ts の中にある。
 * upgrade には、研磨したときに変わる部分だけを書く。
 */
const common: CardDef[] = [
  // --- 初期カード ---
  {
    id: 'brace',
    name: '身構え',
    owner: 'common',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    starter: true,
    effects: [block(5)],
    upgrade: { effects: [block(8)] },
  },
  {
    id: 'harpoon',
    name: '銛突き',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    starter: true,
    effects: [damage(6)],
    upgrade: { effects: [damage(9)] },
  },

  // --- 報酬と闇市に並ぶカード ---
  {
    id: 'twin-harpoon',
    name: '二連銛',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    effects: [damage(4, 2)],
    upgrade: { effects: [damage(4, 3)] },
  },
  {
    id: 'ripple-thrust',
    name: 'さざ波突き',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    effects: [damage(7), draw(1)],
    upgrade: { effects: [damage(8), draw(2)] },
  },
  {
    id: 'sweep',
    name: 'なぎ払い',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    effects: [damageAll(5)],
    upgrade: { effects: [damageAll(8)] },
  },
  {
    id: 'probe',
    name: '継ぎ目探り',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 0,
    effects: [damage(3), inflict('vulnerable', 1)],
    upgrade: { effects: [damage(5), inflict('vulnerable', 2)] },
  },
  {
    id: 'sea-snake-blade',
    name: '海蛇の毒刃',
    owner: 'common',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    effects: [damage(5), inflict('poison', 3)],
    upgrade: { effects: [damage(6), inflict('poison', 5)] },
  },
  {
    id: 'anchor-drop',
    name: '錨落とし',
    owner: 'common',
    type: 'attack',
    rarity: 'uncommon',
    cost: 2,
    effects: [damage(17)],
    upgrade: { effects: [damage(24)] },
  },
  {
    id: 'aurora-harpoon',
    name: '極光の銛',
    owner: 'common',
    type: 'attack',
    rarity: 'rare',
    cost: 2,
    effects: [damage(5, 5)],
    upgrade: { effects: [damage(6, 6)] },
  },
  {
    id: 'undertow-sweep',
    name: '引き波の足払い',
    owner: 'common',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    effects: [inflict('vulnerable', 2), draw(1)],
    upgrade: { effects: [inflict('vulnerable', 3), draw(2)] },
  },
  {
    id: 'coral-shield',
    name: '珊瑚の盾',
    owner: 'common',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    effects: [block(8)],
    upgrade: { effects: [block(12)] },
  },
  {
    id: 'venom-needle',
    name: '毒針投げ',
    owner: 'common',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    effects: [inflict('poison', 5)],
    upgrade: { effects: [inflict('poison', 7)] },
  },
  {
    id: 'mast-stance',
    name: '帆柱の構え',
    owner: 'common',
    type: 'skill',
    rarity: 'uncommon',
    cost: 2,
    effects: [block(8), gain('strength', 1)],
    upgrade: { effects: [block(13), gain('strength', 1)] },
  },
  {
    id: 'tide-pool',
    name: '潮溜まり',
    owner: 'common',
    type: 'skill',
    rarity: 'uncommon',
    cost: 2,
    effects: [block(12), draw(1)],
    upgrade: { effects: [block(16), draw(1)] },
  },
  {
    id: 'deep-breath',
    name: '大きな息継ぎ',
    owner: 'common',
    type: 'skill',
    rarity: 'uncommon',
    cost: 0,
    exhaust: true,
    effects: [draw(3)],
    upgrade: { effects: [draw(4)] },
  },
  {
    id: 'spare-oil',
    name: '予備の灯油',
    owner: 'common',
    type: 'skill',
    rarity: 'uncommon',
    cost: 0,
    exhaust: true,
    effects: [energy(2)],
    upgrade: { effects: [energy(2), draw(1)] },
  },
  {
    id: 'bonfire',
    name: '篝火',
    owner: 'common',
    type: 'power',
    rarity: 'rare',
    cost: 1,
    exhaust: true,
    effects: [gain('strength', 2)],
    upgrade: { cost: 0 },
  },
]

/** 共通カードに、役職と性格の専用カードと、呪いカードと、邪魔カードを合わせたもの */
const list: CardDef[] = [
  ...common,
  ...ORIGIN_LIST.flatMap(({ id, cards }) => cards.map((card): CardDef => ({ ...card, owner: id }))),
  ...CURSES,
  SHACKLE,
  ...SNARES,
]

export const CARDS: Record<string, CardDef> = Object.fromEntries(list.map((card) => [card.id, card]))

/** 研磨後のカード */
export const UPGRADED_CARDS: Record<string, CardDef> = Object.fromEntries(
  list.map((card) => [card.id, { ...card, ...card.upgrade, name: `${card.name}＋` }]),
)

/** 報酬と闇市に並ぶカード。共通カードと、渡した役職と性格の専用カードだけ */
export const rewardPool = (...owners: string[]): string[] =>
  list.filter((card) => !card.starter && !card.generated && ['common', ...owners].includes(card.owner)).map((card) => card.id)
