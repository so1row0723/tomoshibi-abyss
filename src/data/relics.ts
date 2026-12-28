import type { RelicDef, RoleId } from '../game/types'
import { ORIGIN_LIST } from './origins'

/**
 * 宝箱などで見つかるレリック。hooks に「どの出来事で、どんな効果を起こすか」を書く。
 * 選べる出来事は types.ts の BattleEvent、アイコンは components/Art.tsx の RELIC_ART。
 * 金貨や報酬の数など、出来事では表せない決まりは rules に書く。
 * 役職と性格の初期レリックは、roles.ts と personalities.ts の中にある。
 */
const found: RelicDef[] = [
  {
    id: 'old-lantern',
    name: '古びた灯台のランタン',
    rarity: 'common',
    description: '戦闘開始時、6ブロックを得る。',
    hooks: { battleStart: () => [{ kind: 'block', amount: 6 }] },
  },
  {
    id: 'stargazing-scope',
    name: '星見の望遠鏡',
    rarity: 'rare',
    description: '1ターンにカードを5枚使うたび、エナジー+1、1枚引く。',
    art: 'M4 17 23 7l4 7L8 24zM23 7l3-2 5 9-4 2M4 17l-2 1 3 7 3-1M15 21l-5 9M17 20l5 10M6 4v6M3 7h6',
    everyCards: 5,
    hooks: {
      cardPlayed: ({ cardsThisTurn }) =>
        cardsThisTurn % 5 === 0
          ? [
              { kind: 'energy', amount: 1 },
              { kind: 'draw', amount: 1 },
            ]
          : [],
    },
  },
  {
    id: 'whalebone-flute',
    name: '鯨骨の笛',
    rarity: 'uncommon',
    description: '戦闘開始時、筋力1を得る。',
    hooks: { battleStart: () => [{ kind: 'status', target: 'self', status: 'strength', amount: 1 }] },
  },
  {
    id: 'salted-chart',
    name: '塩まみれの海図',
    rarity: 'common',
    description: '戦闘開始時、カードを2枚多く引く。',
    hooks: { battleStart: () => [{ kind: 'draw', amount: 2 }] },
  },
  {
    id: 'tide-bottle',
    name: '満ち潮の小瓶',
    rarity: 'uncommon',
    description: '3ターンごとに、ターン開始時エナジーを1得る。',
    hooks: { turnStart: ({ turn }) => (turn % 3 === 0 ? [{ kind: 'energy', amount: 1 }] : []) },
  },
  {
    id: 'spiral-shell',
    name: '渦巻き貝',
    rarity: 'uncommon',
    description: '1ターンに3枚目のカードを使うと、カードを1枚引く。',
    hooks: { cardPlayed: ({ cardsThisTurn }) => (cardsThisTurn === 3 ? [{ kind: 'draw', amount: 1 }] : []) },
  },
  {
    id: 'rusty-chain',
    name: '錆びた錨鎖',
    rarity: 'common',
    description: '攻撃カードを3枚使うたび、5ブロックを得る。',
    hooks: {
      cardPlayed: ({ card, attacksThisBattle }) =>
        card.type === 'attack' && attacksThisBattle % 3 === 0 ? [{ kind: 'block', amount: 5 }] : [],
    },
  },
  {
    id: 'urchin-buckle',
    name: 'ウニ棘の留め金',
    rarity: 'uncommon',
    description: 'ブロックを得るたび、敵に2ダメージ。',
    hooks: { blockGained: () => [{ kind: 'damage', amount: 2, fixed: true }] },
  },
  {
    id: 'sea-snake-fang',
    name: '海蛇の牙',
    rarity: 'rare',
    description: '敵に毒を与えるたび、さらに毒1を与える。',
    hooks: {
      debuffApplied: ({ status }) =>
        status === 'poison' ? [{ kind: 'status', target: 'foe', status: 'poison', amount: 1 }] : [],
    },
  },
  {
    id: 'cracked-lens',
    name: 'ひび割れた集光鏡',
    rarity: 'uncommon',
    description: '敵に弱体か脱力を与えるたび、敵に3ダメージ。',
    hooks: {
      debuffApplied: ({ status }) =>
        status === 'vulnerable' || status === 'weak' ? [{ kind: 'damage', amount: 3, fixed: true }] : [],
    },
  },
  {
    id: 'pearl-of-dawn',
    name: '夜明けの真珠',
    rarity: 'rare',
    description: '戦闘に勝つと、HPが8回復する。',
    hooks: { battleWon: () => [{ kind: 'heal', amount: 8 }] },
  },
  {
    id: 'obsidian-ring',
    name: '黒曜石の指輪',
    rarity: 'uncommon',
    description: '戦闘開始時、すべての敵に弱体1を与える。',
    hooks: { battleStart: () => [{ kind: 'status', target: 'foe', status: 'vulnerable', amount: 1, all: true }] },
  },
  {
    id: 'storm-bell',
    name: '嵐呼びの鐘',
    rarity: 'rare',
    description: 'ターン開始時、すべての敵に3ダメージ。',
    hooks: { turnStart: () => [{ kind: 'damage', amount: 3, all: true, fixed: true }] },
  },
  {
    id: 'twin-hourglass',
    name: '双子の砂時計',
    rarity: 'rare',
    description: 'ターン開始時、カードを1枚多く引く。',
    hooks: { turnStart: () => [{ kind: 'draw', amount: 1 }] },
  },
  {
    id: 'star-crown',
    name: '星くずの冠',
    rarity: 'rare',
    description: '戦闘開始時、エナジーを2得る。',
    hooks: { battleStart: () => [{ kind: 'energy', amount: 2 }] },
  },
]

/** 第1幕と第2幕のボスを倒したときにだけ選べる、強力なレリック。代償の付くものもある */
const bossRelics: Omit<RelicDef, 'rarity' | 'boss'>[] = [
  {
    id: 'abyss-heart',
    name: '深淵の心臓',
    description: '毎ターンの最大エナジー+1。かわりに、すべての敵が筋力1を持って現れる。',
    art: 'M16 28C8 22 4 17 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-4 10-12 16zM16 10l-3 5 5 3-3 5M16 10V4M11 6 9 3M21 6l2-3',
    hooks: { battleStart: () => [{ kind: 'status', target: 'foe', status: 'strength', amount: 1, all: true }] },
    rules: { maxEnergy: 1 },
  },
  {
    id: 'dry-grail',
    name: '渇きの聖杯',
    description: '毎ターンの最大エナジー+1。かわりに、休憩所でHPを回復できない。',
    art: 'M7 5h18c0 9-3 13-9 14C10 18 7 14 7 5zM16 19v7M10 28h12M7 8H3c0 5 2 7 5 7M25 8h4c0 5-2 7-5 7M14 8l3 4-3 3',
    hooks: {},
    rules: { maxEnergy: 1, noRepair: true },
  },
  {
    id: 'tempest-helm',
    name: '嵐の舵輪',
    description: 'ターン開始時、カードを2枚多く引く。',
    art: 'M24 16a8 8 0 1 1-16 0 8 8 0 0 1 16 0M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0M16 13V2M16 19v11M13 16H2M19 16h11M10 10 6 6M22 22l4 4M22 10l4-4M10 22l-4 4',
    hooks: { turnStart: () => [{ kind: 'draw', amount: 2 }] },
  },
  {
    id: 'chaos-dice',
    name: '混沌の賽',
    description: 'ターン開始時、カードを1枚多く引く。手札に来たカードのコストが、毎回0〜2のどれかに変わる。',
    art: 'M4 11l9-5 9 5v10l-9 5-9-5zM4 11l9 5 9-5M13 16v10M13 11h.01M8 18h.01M18 17h.01M18 21h.01M26 4v6M23 7h6M27 24v4M25 26h4',
    hooks: { turnStart: () => [{ kind: 'draw', amount: 1 }] },
    rules: { randomCost: { min: 0, max: 2 } },
  },
  {
    id: 'sea-god-trident',
    name: '海神の三叉槍',
    description: '攻撃カードのダメージが、いつも1.5倍になる。',
    art: 'M16 30V8M16 8V2l-2 3M16 2l2 3M7 4v7c0 4 3 6 9 6s9-2 9-6V4M7 4 5 7M7 4l2 3M25 4l-2 3M25 4l2 3M12 22h8',
    hooks: {},
    rules: { attackRate: 1.5 },
  },
  {
    id: 'unsinkable-keel',
    name: '不沈の竜骨',
    description: '戦闘開始時、12ブロックを得る。使わずに残ったブロックを、30まで次のターンに持ち越せる。',
    art: 'M3 14h26c-2 9-7 14-13 14S5 23 3 14zM16 14v14M9 14c0 6 2 10 7 14M23 14c0 6-2 10-7 14M16 14V3l8 6h-8',
    hooks: { battleStart: () => [{ kind: 'block', amount: 12 }] },
    rules: { keepBlock: 30 },
  },
]
export const BOSS_RELICS = bossRelics.map(({ id }) => id)

const list: RelicDef[] = [
  ...ORIGIN_LIST.map(({ id, relic }): RelicDef => ({ ...relic, starterOf: id })),
  ...found,
  ...bossRelics.map((relic): RelicDef => ({ ...relic, rarity: 'rare', boss: true })),
]

export const RELICS: Record<string, RelicDef> = Object.fromEntries(list.map((relic) => [relic.id, relic]))

/** 宝箱・戦利品・闇市に出るレリック */
export const relicPool = (role: RoleId): string[] =>
  list.filter((relic) => !relic.starterOf && !relic.boss && relic.notFor !== role).map((relic) => relic.id)
