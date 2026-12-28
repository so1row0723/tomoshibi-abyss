import type { PassiveDef } from '../game/types'

/** 敵の特性。敵のデータの passive に id を書くと、HPの下に印が出て、図鑑にも載る。処理は game/passives.ts */
export const PASSIVE_LIST: PassiveDef[] = [
  {
    id: 'hard-shell',
    name: '硬い殻',
    icon: 'M16 4C8 4 3 11 3 19c0 5 5 8 13 8s13-3 13-8C29 11 24 4 16 4zM16 4v23M9 7c-2 6-2 12 0 18M23 7c2 6 2 12 0 18',
    description: '各ターン、最初に受ける攻撃のダメージが1になる。何度も当たる攻撃なら、2回目からはそのまま通る。毒や砲台には働かない。',
    shell: 1,
  },
  {
    id: 'mirror-image',
    name: '鏡写し',
    icon: 'M16 3c6 0 9 5 9 11s-3 11-9 11-9-5-9-11 3-11 9-11zM16 25v5M11 30h10M12 10l5-3M12 16l8-6',
    description: 'こちらが攻撃カードを使うたびに、筋力1を得る。少ない枚数の大技か、技カードで戦うとよい。',
    mirror: 1,
  },
  {
    id: 'soul-scales',
    name: '魂の天秤',
    icon: 'M16 4v23M10 28h12M5 9h22M5 9 1 18h8zM27 9l-4 9h8zM16 4h.01',
    description: 'こちらのターン終了時に手札が3枚以上残っていると、残った枚数×5ダメージを与えてくる。',
    scales: { from: 3, damage: 5 },
  },
  {
    id: 'time-sand',
    name: '刻限の砂',
    icon: 'M8 3h16M8 29h16M10 3c0 7 5 9 6 13-1 4-6 6-6 13M22 3c0 7-5 9-6 13 1 4 6 6 6 13M13 26l3-4 3 4z',
    description: '3ターンごとに「刻限の砂嵐」を放ち、相棒ごと全体を攻撃して、自分のHPを回復する。長引くほど不利になる。',
  },
  {
    id: 'siren-voice',
    name: '魅惑の歌',
    icon: 'M12 24a4 4 0 1 1-4-4h4V6l14-3v17a4 4 0 1 1-4-4h4M12 11l14-3',
    description: '歌うたびに、こちらの手札へ『魅惑の歌声』を送り込む。',
    snare: 'siren-song',
  },
  {
    id: 'cursed-weave',
    name: '呪い織り',
    icon: 'M16 2v28M2 16h28M6 6l20 20M26 6 6 26M16 8l6 2 2 6-2 6-6 2-6-2-2-6 2-6z',
    description: 'こちらの山札に『粘着の糸』を混ぜ込む。',
    snare: 'sticky-thread',
  },
  {
    id: 'scrap-spikes',
    name: 'トゲ',
    icon: 'M16 2l3 8 8-4-4 8 7 3-7 3 4 8-8-4-3 8-3-8-8 4 4-8-7-3 7-3-4-8 8 4z',
    description: '攻撃カードが1回当たるたびに、2ダメージを返してくる。ブロックで防げる。とどめの一撃と、毒や砲台には返さない。手数より、重い一撃で戦うとよい。',
    thorns: 2,
  },
  {
    id: 'flame-tank',
    name: '燃料タンク',
    icon: 'M10 9c0-4 12-4 12 0v17c0 3-12 3-12 0zM14 6V2h4v4M10 14h12M16 17c3 3 3 7 0 7s-3-3-1-5',
    description: '炎を浴びせるたびに、こちらの山札へ『やけど』を混ぜ込む。',
    snare: 'burn',
  },
  {
    id: 'world-memory',
    name: '全世界の記憶',
    icon: 'M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zM16 3c-6 7-6 19 0 26M16 3c6 7 6 19 0 26M4 12h24M4 20h24',
    description: '天空・森・海・奈落の力を、6ターンかけて順に使う。最後の「万象終焉」に備えて、守りを残しておくとよい。「奈落の業火」は、山札に『やけど』を混ぜ込む。',
    snare: 'burn',
  },
]

export const PASSIVES: Record<string, PassiveDef> = Object.fromEntries(PASSIVE_LIST.map((passive) => [passive.id, passive]))
