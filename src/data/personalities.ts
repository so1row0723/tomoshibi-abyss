import type { PersonalityDef } from '../game/types'
import { addAttacks, addCard, block, damage, draw, inflictAll, power } from './effects'

/**
 * 出航前に選ぶ性格。ここに1つ足すだけで、選択画面・初期デッキ・初期レリック・報酬・図鑑に出る。
 *
 * relic … 最初から持つレリック。戦闘中の出来事に反応する効果は hooks、
 *         それ以外（ダメージの倍率、金貨、値引きなど）は rules に書く。
 * cards … 報酬・宝箱・闇市に並ぶようになる特有カード。いちばん上の1枚だけが、初期デッキにも入る。
 * icon と relic.art は、32×32の枠に描く線（SVG の path）。relic.art は省くと共通の絵になる。
 */
const list: PersonalityDef[] = [
  {
    id: 'passionate',
    name: '熱血',
    style: 'ロマン砲',
    description: '攻撃カードを手札にかき集め、ここぞというターンに魂を解き放つ。',
    color: '#ff7a52',
    icon: 'M17 3c1 6 8 9 8 16a9 9 0 0 1-18 0c0-4 2-6 3-9 1 2 2 3 4 3 2-3 1-6 3-10zM16 28c-3 0-4-2-4-4s2-3 3-5c3 1 5 3 5 5s-1 4-4 4',
    relic: {
      id: 'burning-spirit',
      name: '燃える闘魂',
      rarity: 'common',
      description: '1ターン目から5ターンに1回、手札のランダムな攻撃カード1枚のダメージが、そのターンだけ1.5倍になる。',
      art: 'M16 28C9 23 5 19 5 14a5.500 5.500 0 0 1 11-1 5.500 5.500 0 0 1 11 1c0 5-4 9-11 14zM16 24c-3-2-3-5 0-8 3 3 3 6 0 8M12 6c2-1 2-2 1-4M20 6c2-1 2-2 1-4',
      hooks: {},
      rules: { hotCard: { every: 5, rate: 1.5 } },
    },
    cards: [
      {
        id: 'soul-swing',
        name: '魂のフルスイング',
        type: 'attack',
        rarity: 'uncommon',
        cost: 1,
        effects: [damage(8)],
        upgrade: { effects: [damage(12)] },
      },
      {
        id: 'mad-passion',
        name: 'イカれた情熱',
        type: 'skill',
        rarity: 'uncommon',
        cost: 0,
        exhaust: true,
        effects: [addAttacks(3)],
        upgrade: { effects: [addAttacks(4)] },
      },
      {
        id: 'full-aura',
        name: '全力のオーラ',
        type: 'skill',
        rarity: 'uncommon',
        cost: 0,
        exhaust: true,
        effects: [addCard('soul-swing', 1)],
        upgrade: { effects: [addCard('soul-swing', 2)] },
      },
      {
        id: 'soul-release',
        name: '魂の解放',
        type: 'skill',
        rarity: 'uncommon',
        cost: 0,
        effects: [power('soul-release', 2)],
        upgrade: { effects: [power('soul-release', 3)] },
      },
      {
        id: 'extreme-drive',
        name: '極限のやる気',
        type: 'power',
        rarity: 'rare',
        cost: 1,
        exhaust: true,
        effects: [power('extreme-drive', 2)],
        upgrade: { effects: [power('extreme-drive', 3)] },
      },
    ],
  },
  {
    id: 'mystic',
    name: '神秘',
    style: '弱体の使い手',
    description: '敵の弱みを暴き、流れを引き寄せる。弱体を付けるたびに手が進む。',
    color: '#c79bff',
    icon: 'M25 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 21l-3 7h20l-3-7M16 8l1.500 3.500L21 13l-3.500 1.500L16 18l-1.500-3.500L11 13l3.500-1.500z',
    relic: {
      id: 'stardust-tome',
      name: '星屑の魔導書',
      rarity: 'common',
      description: '各ターン、弱体を与えるカードを最初に使った時、カードを1枚引く。',
      art: 'M5 6h9l2 2 2-2h9v19h-9l-2 2-2-2H5zM16 8v19M22 10l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM8 11h4M8 15h4M8 19h4',
      hooks: { cardPlayed: ({ firstVulnerable }) => (firstVulnerable ? [draw(1)] : []) },
    },
    cards: [
      {
        id: 'twist-of-fate',
        name: '運命の歪曲',
        type: 'skill',
        rarity: 'uncommon',
        cost: 0,
        exhaust: true,
        effects: [inflictAll('vulnerable', 1), inflictAll('weak', 1)],
        upgrade: { effects: [inflictAll('vulnerable', 2), inflictAll('weak', 2)] },
      },
    ],
  },
  {
    id: 'calm',
    name: '冷静',
    style: '完全防御',
    description: '広い手札で先を読み、敵の攻撃を受けきって次の一手の力に変える。',
    color: '#5ff0e0',
    icon: 'M16 3c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16zM10 19q3-3 6 0t6 0M11 24q2.500-2.500 5 0t5 0',
    relic: {
      id: 'clear-crystal',
      name: '澄み渡る水晶',
      rarity: 'common',
      description: '毎ターン引くカードが6枚になる。敵の攻撃をブロックで完全に防ぐと、手札に『深呼吸』を1枚加える。',
      art: 'M16 3l7 7v12l-7 7-7-7V10zM9 10l7 4 7-4M16 14v15M9 22l7-8 7 8M4 7v4M2 9h4M28 22v4M26 24h4',
      hooks: { turnStart: () => [draw(1)], attackGuarded: () => [addCard('calm-breath', 1)] },
    },
    cards: [
      {
        id: 'calm-breath',
        name: '深呼吸',
        type: 'skill',
        rarity: 'uncommon',
        cost: 0,
        exhaust: true,
        effects: [power('calm-breath', 1)],
        upgrade: { effects: [power('calm-breath', 2)] },
      },
    ],
  },
  {
    id: 'careful',
    name: '慎重',
    style: '備えあれば憂いなし',
    description: '余ったブロックをむだにしない。守りながら手札を整える。',
    color: '#6cb8ff',
    icon: 'M16 3 5 7v9c0 7 5 11 11 13 6-2 11-6 11-13V7zM11 16l4 4 7-8',
    relic: {
      id: 'veteran-watch',
      name: '老練の懐中時計',
      rarity: 'common',
      description: '使わずに残ったブロックを、6まで次のターンに持ち越せる。',
      art: 'M26 19a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 9V6M13 3h6v3h-6zM16 13v6l4 2M9 19h.01M23 19h.01M16 26h.01M25 8l2 2',
      hooks: {},
      rules: { keepBlock: 6 },
    },
    cards: [
      {
        id: 'full-formation',
        name: '万全の布陣',
        type: 'skill',
        rarity: 'uncommon',
        cost: 1,
        effects: [block(7), draw(1)],
        upgrade: { effects: [block(10), draw(1)] },
      },
    ],
  },
  {
    id: 'greedy',
    name: '強欲',
    style: '一獲千金',
    description: '金貨を多く集め、闇市で安く買いそろえる。航海が長くなるほど得をする。',
    color: '#ffd04a',
    icon: 'M6 10l10-5 10 5v12l-10 5-10-5zM6 10l10 5 10-5M16 15v12M16 10h.01M10 17h.01M12 21h.01M20 21h.01M23 16h.01',
    relic: {
      id: 'golden-dice',
      name: '黄金のダイス',
      rarity: 'common',
      description: '戦闘で得る金貨が25%増え、店のカードとレリックが15%安くなる。',
      art: 'M9 9l16 3-3 16-16-3zM12 14h.01M20 15.500h.01M15.500 18.500h.01M11 22h.01M19 23.500h.01M6 3v4M4 5h4M27 4v3M25.500 5.500h3',
      hooks: {},
      rules: { goldRate: 1.25, priceRate: 0.85 },
    },
    cards: [
      {
        id: 'golden-strike',
        name: '黄金の一撃',
        type: 'attack',
        rarity: 'uncommon',
        cost: 1,
        goldOnKill: 15,
        effects: [damage(8)],
        upgrade: { effects: [damage(12)], goldOnKill: 20 },
      },
    ],
  },
  {
    id: 'hasty',
    name: 'せっかち',
    style: '0コスト連打',
    description: '考えるより先に手が出る。軽いカードを次々に切って、追い風で敵を削る。',
    color: '#b6f24a',
    icon: 'M18 3 7 18h8l-2 11 12-16h-8z',
    relic: {
      id: 'gale-boots',
      name: '疾風のブーツ',
      rarity: 'common',
      description: '0コストのカードを使うたび、ランダムな敵に2ダメージ。',
      art: 'M12 4h9v13l7 4v6H10l2-6zM10 27h18M12 8h9M3 10h5M2 15h7M4 20h4',
      hooks: { cardPlayed: ({ card }) => (card.cost === 0 ? [{ kind: 'damage', amount: 2, fixed: true, random: true }] : []) },
    },
    cards: [
      {
        id: 'lightning-dash',
        name: '電光石火',
        type: 'attack',
        rarity: 'uncommon',
        cost: 0,
        exhaust: true,
        effects: [damage(4), draw(1)],
        upgrade: { effects: [damage(7), draw(1)] },
      },
    ],
  },
]

export const PERSONALITIES: Record<string, PersonalityDef> = Object.fromEntries(list.map((p) => [p.id, p]))
export const PERSONALITY_LIST = list
