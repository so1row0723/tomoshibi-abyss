import type { BaseWorld, Realm, WorldDef, WorldType } from '../game/types'
import { CURSES, SHACKLE } from './curses'
import { ODYSSEY_ROUTE, ODYSSEY_TIERS } from './odyssey'
import { PURGATORY_ROUTE } from './purgatory'
import { SNARES } from './snares'
import { ACT_LAYERS, ACTS, REPAIR_RATIO } from './voyage'

/**
 * 旅立てる世界。rules の数値を変えると、説明文と実際の効果の両方に反映される。
 * ルールの処理は game/worldRules.ts にある。
 */
const ENERGY_TURNS = 3
const HP_CHANGE = -10
const FOE_RATE = 1.25
const WASTE_REPAIR = 0.15

/** 超ハードモードの数値 */
const HELL_FOE_RATE = 1.4
const HELL_REPAIR = 0.1
const HELL_PRICE_RATE = 1.25
const HELL_CURSE = CURSES.find(({ id }) => id === 'deep-weight')!
const HELL_SNARE = SNARES.find(({ id }) => id === 'crushing-despair')!

const list: WorldDef[] = [
  {
    id: 'ocean',
    name: '大海原',
    short: '大海原',
    description: 'いつもの海。初めての航海は、まずここから。',
    merit: null,
    demerit: null,
    rules: {},
  },
  {
    id: 'dungeon',
    name: '深淵のダンジョン',
    short: 'ダンジョン',
    description: '光の届かない石の迷宮。力は湧くが、呪いが体にまとわりつく。',
    merit: `戦闘中、${ENERGY_TURNS}ターンごと（${[1, 2, 3].map((n) => n * ENERGY_TURNS).join('・')}ターン目…）に、エナジーが1多くなる。`,
    demerit: '戦闘中ずっと「呪い」がかかり、得るブロックが0.75倍になる。この呪いは解けない。',
    rules: { bonusEnergyEvery: ENERGY_TURNS, lastingStatus: 'curse' },
  },
  {
    id: 'fantasy',
    name: '魔法のファンタジー世界',
    short: 'ファンタジー',
    description: '星の魔力が満ちる国。力を蓄えられるが、体は少しもろくなる。',
    merit: '戦闘中、ターンを終えても余ったエナジーが消えず、次のターンに持ち越せる。',
    demerit: `最大HPが${-HP_CHANGE}低い状態で冒険を始める。`,
    rules: { carryEnergy: true, maxHpChange: HP_CHANGE },
  },
  {
    id: 'wasteland',
    name: '世紀末（ハードモード）',
    short: '世紀末',
    description: '赤茶けた空の下、力だけがものを言う荒野。腕に覚えのある人のための、過酷な世界。',
    merit: '有利なルールはない。そのかわり、制覇すると戦績に特別な「☢️ 世紀末制覇バッジ」が付く。',
    demerit: `すべての敵の最大HPと攻撃のダメージが${FOE_RATE}倍になる。休憩所で回復する量も、最大HPの${REPAIR_RATIO * 100}%から${WASTE_REPAIR * 100}%に減る。`,
    badge: { mark: '☢️', name: '世紀末制覇バッジ' },
    rules: { foeRate: FOE_RATE, repairRatio: WASTE_REPAIR, lastBoss: 'juggernaut' },
  },
  {
    id: 'odyssey',
    name: '天空から地下ダンジョン（超ロングモード）',
    short: '超ロング',
    description: `世界の頂点から地の底まで、全${ODYSSEY_ROUTE.length}幕・${ODYSSEY_ROUTE.length * ACT_LAYERS}階層を一気に降りる、究極の長旅。`,
    merit: `休憩所などで、同じカードを何度でも強化できる。ボスレリックは最大${ODYSSEY_ROUTE.length - 1}個。制覇すると、家に「🌌 超ロング制覇トロフィー」が飾られる。`,
    demerit: '第4幕と第5幕の敵は、HPと攻撃が段階的に大きく上がる。50階層目には、全世界の創造主が待つ。',
    badge: { mark: '🌌', name: '超ロング制覇トロフィー' },
    rules: { endlessUpgrade: true },
    route: ODYSSEY_ROUTE,
    tiers: ODYSSEY_TIERS,
  },
  {
    id: 'purgatory',
    name: '深淵の煉獄（超ハードモード）',
    short: '煉獄',
    description: '世紀末と超ロングを制した者にだけ開く、禁断のゲート。ここから帰ってきた者は、ほとんどいない。',
    merit: '有利なルールはない。そのかわり、制覇すると家に「💀 煉獄制覇・神話の王冠」が飾られ、タイトルの空にオーラが宿る。',
    demerit: [
      `『${HELL_CURSE.name}』と、取り除けない特級呪い『${SHACKLE.name}』がデッキに混ざった状態で始まる`,
      `すべての戦闘の1ターン目の手札に『${HELL_SNARE.name}』が加わる`,
      `すべての敵の最大HPと攻撃のダメージが${HELL_FOE_RATE}倍`,
      '最後のボスを倒した直後に、回復なしで、もう1体の大ボスと戦う',
      `休憩所の回復は最大HPの${HELL_REPAIR * 100}%だけ`,
      `店の値段はすべて${HELL_PRICE_RATE}倍。`,
    ].join('。'),
    badge: { mark: '💀', name: '煉獄制覇・神話の王冠' },
    secret: { requires: ['wasteland', 'odyssey'], lock: '世紀末＆超ロングの両方を制覇で解放' },
    rules: {
      foeRate: HELL_FOE_RATE,
      repairRatio: HELL_REPAIR,
      priceRate: HELL_PRICE_RATE,
      startingCards: [HELL_CURSE.id, SHACKLE.id],
      openingCard: HELL_SNARE.id,
      doubleBoss: true,
    },
    route: PURGATORY_ROUTE,
  },
]

export const WORLDS = Object.fromEntries(list.map((world) => [world.id, world])) as Record<WorldType, WorldDef>
export const WORLD_LIST = list

/** その世界の幕の数と、全部の層の数 */
export const actsOf = (world: WorldType) => WORLDS[world].route?.length ?? ACTS
export const layersOf = (world: WorldType) => actsOf(world) * ACT_LAYERS

/** その幕の、景色・言葉・敵・音のもとになる世界 */
export const realmOf = (world: WorldType, act: number): Realm => WORLDS[world].route?.[act] ?? { world: world as BaseWorld, look: act, stage: act }
