import type { PowerDef } from '../game/types'

/** 「ヒーロー覚醒」の id と、覚醒した瞬間に得る筋力。覚醒の処理は game/effects.ts */
export const AWAKENING = 'hero-awakening'
export const AWAKEN_STRENGTH = 4

/**
 * パワー。カードで得て、その戦闘の間ずっと（once なら次のターンの初めまで）効き続ける効果。
 * 重ねると数値が足される。hooks の書き方はレリックと同じで、n は今の数値。
 * カードからは、effects.ts の power('id', 数値) で得る。
 */
const list: PowerDef[] = [
  {
    id: AWAKENING,
    name: '🔥 ヒーロー覚醒',
    color: '#6dff8e',
    icon: 'M17 3c1 6 8 9 8 16a9 9 0 0 1-18 0c0-4 2-6 3-9 1 2 2 3 4 3 2-3 1-6 3-10zM12 18l4 6 4-6',
    single: true,
    describe: () => `この戦闘の間、筋力+${AWAKEN_STRENGTH}、毎ターン終了時に5ブロック`,
    hooks: () => ({ turnEnd: () => [{ kind: 'block', amount: 5 }] }),
  },
  {
    id: 'red-envy',
    name: 'レッドへの嫉妬',
    color: '#ff7d6e',
    icon: 'M16 27C8 21 4 16 5 10c2-6 9-6 11 0 2-6 9-6 11 0 1 6-3 11-11 17zM17 9l-4 6h6l-4 6',
    status: 'strength',
    describe: (n) => `自分がデバフを受けるたび筋力${n}`,
    hooks: (n) => ({ debuffSuffered: () => [{ kind: 'status', target: 'self', status: 'strength', amount: n }] }),
  },
  {
    id: 'stolen-thorns',
    name: '奪ったトゲ',
    color: '#ff9f6a',
    icon: 'M16 2l3 8 8-4-4 8 7 3-7 3 4 8-8-4-3 8-3-8-8 4 4-8-7-3 7-3-4-8 8 4z',
    thorns: true,
    describe: (n) => `敵の攻撃が当たるたび${n}ダメージを返す`,
    hooks: () => ({}),
  },
  {
    id: 'poison-brew',
    name: '毒の調合',
    color: '#9be34a',
    icon: 'M12 4h8M14 4v8L7 24c-1 3 0 4 3 4h12c3 0 4-1 3-4l-7-12V4M10 20h12M14 24h.01M18 23h.01',
    status: 'poison',
    describe: (n) => `攻撃カードを使うたび敵に毒${n}`,
    hooks: (n) => ({
      cardPlayed: ({ card }) => (card.type === 'attack' ? [{ kind: 'status', target: 'foe', status: 'poison', amount: n }] : []),
    }),
  },
  {
    id: 'afterimage',
    name: '残像の構え',
    color: '#7db8ff',
    icon: 'M20 4 11 7v8c0 6 4 10 9 12 5-2 9-6 9-12V7zM11 5 4 8v7c0 5 3 9 7 11',
    describe: (n) => `攻撃カードを使うたび${n}ブロック`,
    hooks: (n) => ({ cardPlayed: ({ card }) => (card.type === 'attack' ? [{ kind: 'block', amount: n }] : []) }),
  },
  {
    id: 'pursuit-sigil',
    name: '追撃の呪印',
    color: '#ff8296',
    icon: 'M27 16a11 11 0 1 1-22 0 11 11 0 0 1 22 0M16 5l6 17-15-10h18L10 22z',
    status: 'vulnerable',
    describe: (n) => `敵に弱体を与えるたびその敵に${n}ダメージ`,
    hooks: (n) => ({
      debuffApplied: ({ status }) => (status === 'vulnerable' ? [{ kind: 'damage', amount: n, fixed: true }] : []),
    }),
  },
  {
    id: 'grudge-vortex',
    name: '怨念の渦',
    color: '#5cf5d8',
    icon: 'M16 16c0-3 5-3 5 1 0 5-9 6-11 0C8 9 16 5 22 8c7 4 7 15-1 19M10 27C5 25 2 20 3 14',
    describe: (n) => `毎ターン、山札の上の${n}枚を使い切りにしてエナジー+${n}`,
    hooks: (n) => ({
      turnStart: () => [
        { kind: 'exhaust', amount: n, from: 'draw' },
        { kind: 'energy', amount: n },
      ],
    }),
  },
  {
    // 数値1につき、スター2と鍛造3
    id: 'stargazing',
    name: '天体観測',
    color: '#c3b0ff',
    icon: 'M6 20 22 8l4 6-17 11zM22 8l3-2 5 8-4 2M14 22l-4 8M16 21l6 9M6 5v6M3 8h6',
    stars: true,
    forges: true,
    describe: (n) => `毎ターンの初めにスター+${2 * n}、鍛造+${3 * n}`,
    hooks: (n) => ({
      turnStart: () => [
        { kind: 'stars', amount: 2 * n },
        { kind: 'forge', cardId: 'holy-sword', amount: 3 * n },
      ],
    }),
  },
  {
    id: 'star-resonance',
    name: '星々の共鳴',
    color: '#ffd9f4',
    icon: 'M11 5l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM23 14l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500zM20 5q5 1 6 6M6 22q2 5 7 6',
    stars: true,
    describe: (n) => `スターを得るたび${n}ブロック`,
    hooks: (n) => ({ starsGained: () => [{ kind: 'block', amount: n }] }),
  },
  {
    id: 'conquerors-haki',
    name: '海賊王の覇気',
    color: '#ff9a5c',
    icon: 'M5 25h22M6 21 4 9l7 6 5-10 5 10 7-6-2 12zM16 15v.01',
    status: 'strength',
    describe: (n) => `毎ターンの初めに筋力${n}`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'status', target: 'self', status: 'strength', amount: n }] }),
  },
  {
    id: 'endless-blades',
    name: '無限の刃',
    color: '#ffa0c4',
    icon: 'M4 20 14 10l3 3-10 10H4zM18 22 28 12l1 4-8 8h-3zM14 10l3-5M20 6h.01M25 7h.01',
    makes: 'light-knife',
    describe: (n) => `毎ターン、手札に『軽量ナイフ』を${n}枚`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'addCard', cardId: 'light-knife', amount: n }] }),
  },
  {
    // 処理は、game/battle.ts の playCard
    id: 'shadow-clone',
    name: '影分身',
    color: '#b79bff',
    icon: 'M12 9a4 4 0 1 1 0 .01M5 27c0-9 3-13 7-13s7 4 7 13zM21 6a4 4 0 0 1 0 7M22 15c4 1 6 5 6 12h-5',
    echoes: true,
    describe: (n) => `毎ターン、最初の攻撃カード${n > 1 ? `${n}枚` : ''}が2回発動`,
    hooks: () => ({}),
  },
  {
    id: 'perpetual-engine',
    name: '永久機関',
    color: '#8ff0c8',
    icon: 'M25 11a10 10 0 0 0-18 2M7 7v6h6M7 21a10 10 0 0 0 18-2M25 25v-6h-6M17 10l-4 7h6l-4 6',
    describe: (n) => `毎ターンの初めにエナジー+${n}、${n}枚引く`,
    hooks: (n) => ({
      turnStart: () => [
        { kind: 'energy', amount: n },
        { kind: 'draw', amount: n },
      ],
    }),
  },
  {
    id: 'chain-reactor',
    name: '連鎖反応モジュール',
    color: '#ffd166',
    icon: 'M4 16h6M22 16h6M16 4v6M16 22v6M10 10h12v12H10zM17 12l-3 5h4l-3 4',
    usesDevices: true,
    boosts: ({ effects }) => effects.some((e) => e.kind === 'damage' && e.per === 'devices' && !!e.count),
    describe: (n) => `設置を外すたびエナジー+${n}、${n}枚引く`,
    hooks: (n) => ({
      devicesReleased: ({ amount }) => [
        { kind: 'energy', amount: n * amount },
        { kind: 'draw', amount: n * amount },
      ],
    }),
  },
  {
    id: 'stardust-forge',
    name: '星屑の鍛冶場',
    color: '#8fd8ff',
    icon: 'M6 18h20l-4 5h-3v4h-6v-4h-3zM16 3l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z',
    stars: true,
    forges: true,
    boosts: ({ starCost }) => !!starCost,
    describe: (n) => `スターを使うカードを使うたび鍛造+${n}`,
    hooks: (n) => ({ cardPlayed: ({ card }) => (card.starCost ? [{ kind: 'forge', cardId: 'holy-sword', amount: n }] : []) }),
  },
  {
    id: 'deathly-pact',
    name: '死霊の契約',
    color: '#7fe8c8',
    icon: 'M7 4h15l4 4v20H7zM22 4v4h4M12 21v-3a5 5 0 1 1 8 0v3zM14 15h.01M18 15h.01M12 25h8',
    describe: (n) => `カードが使い切りになるたび${n}枚引く`,
    hooks: (n) => ({ cardExhausted: () => [{ kind: 'draw', amount: n }] }),
  },
  {
    id: 'galaxy-torrent',
    name: '銀河の奔流',
    color: '#ffe27a',
    icon: 'M16 16c0-3 5-3 5 1 0 5-9 6-11 0C8 9 16 5 22 8c7 4 7 15-1 19M10 27C5 25 2 20 3 14M27 3v4M25 5h4M6 5v4M4 7h4',
    stars: true,
    describe: (n) => `毎ターンの初めにスター+${n}`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'stars', amount: n }] }),
  },
  {
    id: 'stardust-interest',
    name: '星屑の複利',
    color: '#ffe9a0',
    icon: 'M5 26h22M7 26v-5h4v5M14 26V16h4v10M21 26V10h4v16M16 3l1.500 3.500 3.500.5-2.500 2.500.5 3.500-3-2-3 2 .5-3.500-2.500-2.500 3.500-.5z',
    stars: true,
    describe: (n) => `ターン終了時、スター2個につきスター+${n}`,
    hooks: (n) => ({ turnEnd: () => [{ kind: 'starGrowth', per: 2, amount: n }] }),
  },
  {
    id: 'constellation-link',
    name: '星座の連結',
    color: '#a9c8ff',
    icon: 'M6 24 12 10 21 14 27 6M21 14l2 12M6 24h.01M12 10h.01M21 14h.01M27 6h.01M23 26h.01M4 24a2 2 0 1 0 4 0 2 2 0 0 0-4 0M10 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M19 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
    stars: true,
    boosts: ({ starCost }) => !!starCost,
    describe: (n) => `スターを使うカードを使うたび${2 * n}枚引き、全体に${5 * n}ダメージ`,
    hooks: (n) => ({
      cardPlayed: ({ card }) =>
        card.starCost
          ? [
              { kind: 'draw', amount: 2 * n },
              { kind: 'damage', amount: 5 * n, all: true, fixed: true },
            ]
          : [],
    }),
  },
  {
    id: 'orion-verdict',
    name: 'オリオンの裁き',
    color: '#9fd0ff',
    icon: 'M9 4 13 14M23 4 19 14M13 14l3 2 3-2M13 14 8 28M19 14l5 14M12.500 15h.01M16 16h.01M19.500 15h.01',
    once: true,
    describe: (n) => `次のターンにエナジー+${n}`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'energy', amount: n }] }),
  },
  {
    // 重ねるたびに、さらに2倍になる
    id: 'astral-doubling',
    name: '星界の倍光',
    color: '#ffd9f4',
    icon: 'M11 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM22 13l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500zM7 27h18',
    stars: true,
    thisTurn: true,
    single: true,
    describe: (n) => `ターン終了時スター${2 ** n}倍`,
    hooks: (n) => ({ turnEnd: () => [{ kind: 'starGrowth', per: 1, amount: 2 ** n - 1 }] }),
  },
  {
    // 数値は%。処理は、game/battle.ts の勝ったとき
    id: 'astral-legacy',
    name: '星界の継承',
    color: '#c9b4ff',
    icon: 'M16 3l2.500 6 6.500.5-5 4 1.500 6.500-5.500-3.500L10.500 20l1.500-6.500-5-4 6.500-.5zM6 27h16M18 23l5 4-5 4',
    stars: true,
    single: true,
    bequeaths: true,
    describe: (n) => `勝つと残りの${n >= 100 ? '全部' : '半分'}を次の戦闘へ`,
    hooks: () => ({}),
  },
  {
    // 数値は、game/relicRules.ts の armBonus が読む
    id: 'giant-arm',
    name: '巨人化',
    color: '#8fe0ff',
    icon: 'M9 29V18l-3-5 3-2 3 4V6a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v8-6a2 2 0 0 1 4 0v13c0 3-2 5-3 7v3',
    describe: (n) => `巨腕が与えるダメージ+${n}`,
    hooks: () => ({}),
  },
  {
    id: 'auto-turret',
    name: '自動砲台',
    color: '#ffb866',
    icon: 'M4 14c0-6 14-7 15 0v5c0 5-15 5-15 0zM19 12h9v5h-9M10 22 5 29M13 22l5 7M9 15h.01',
    device: '基',
    describe: (n) => `ターン終了時、全体に${4 * n}ダメージ（砲台${n}基）`,
    hooks: (n) => ({ turnEnd: () => [{ kind: 'damage', amount: 4 * n, all: true, fixed: true }] }),
  },
  {
    id: 'defense-drone',
    name: '防衛ドローン',
    color: '#7dcbff',
    icon: 'M3 8h9M20 8h9M7 8l4 5M25 8l-4 5M9 18c0-7 14-7 14 0s-3 8-7 10c-4-2-7-3-7-10M16 17v5',
    device: '機',
    describe: (n) => `ターン終了時、${4 * n}ブロック（ドローン${n}機）`,
    hooks: (n) => ({ turnEnd: () => [{ kind: 'block', amount: 4 * n }] }),
  },
  {
    id: 'overclock',
    name: 'オーバークロック',
    color: '#ff8a6a',
    icon: 'M6 24a12 12 0 1 1 20 0M16 18l6-7M16 18h.01M9 28h14',
    thisTurn: true,
    repeatsDevices: true,
    describe: (n) => `このターンの終わり、砲台とドローンが${n + 1}回働く`,
    hooks: () => ({}),
  },
  {
    id: 'reserve-power',
    name: '予備電源',
    color: '#ffe07a',
    icon: 'M6 9h18v14H6zM24 13h4v6h-4M16 11l-4 6h6l-4 5',
    once: true,
    describe: (n) => `次のターンにエナジー+${n}`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'energy', amount: n }] }),
  },
  {
    id: 'soul-release',
    name: '魂の解放',
    color: '#ffb03a',
    icon: 'M17 3c1 6 8 9 8 16a9 9 0 0 1-18 0c0-4 2-6 3-9 1 2 2 3 4 3 2-3 1-6 3-10zM16 28c-3 0-4-2-4-4s2-3 3-5c3 1 5 3 5 5s-1 4-4 4',
    thisTurn: true,
    chain: { cardId: 'soul-swing', boostedBy: 'extreme-drive' },
    describe: (n) => `このターン、他の攻撃カード1枚につき『魂のフルスイング』+${n}`,
    hooks: () => ({}),
  },
  {
    // 数値は、上の「魂の解放」の chain が読む
    id: 'extreme-drive',
    name: '極限のやる気',
    color: '#ff7a52',
    icon: 'M16 3l9 10h-5v7h-8v-7H7zM12 24h8M12 28h8',
    describe: (n) => `『魂の解放』の上がり幅+${n}`,
    hooks: () => ({}),
  },
  {
    id: 'calm-breath',
    name: '深呼吸',
    color: '#ffe07a',
    icon: 'M18 3 7 18h8l-2 11 12-16h-8z',
    once: true,
    describe: (n) => `次のターンにエナジー+${n}`,
    hooks: (n) => ({ turnStart: () => [{ kind: 'energy', amount: n }] }),
  },
]

export const POWERS: Record<string, PowerDef> = Object.fromEntries(list.map((power) => [power.id, power]))
