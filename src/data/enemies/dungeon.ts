import type { Bestiary } from '../../game/types'
import { block, damage, gain, inflict, snareDraw } from '../effects'

/**
 * 深淵のダンジョンの魔物。
 * この世界では「呪い」が最初から解けないので、敵が呪いを重ねても意味がない。
 * ブロックを弱めたいときは、かわりに「死の呪い」(doom) を使う。
 */
export const DUNGEON: Bestiary = {
  enemies: [
    // --- 通常 ---
    {
      id: 'skeleton-warrior',
      name: 'スケルトン戦士',
      maxHp: 44,
      moves: [
        { name: '袈裟斬り', effects: [damage(9)] },
        { name: '盾の構え', effects: [block(8), damage(5)] },
        { name: '骨身の連撃', effects: [damage(4, 2)] },
      ],
    },
    {
      id: 'venom-slime',
      name: '猛毒スライム',
      maxHp: 45,
      moves: [
        { name: '毒液飛ばし', effects: [damage(4), inflict('poison', 2)] },
        { name: '絡みつく粘液', effects: [block(6), inflict('weak', 1), inflict('vulnerable', 1)] },
        { name: 'のしかかり', effects: [damage(8)] },
      ],
    },
    {
      // 群れで出る。1体は弱いが、手数が多い
      id: 'goblin',
      name: 'ゴブリン',
      maxHp: 18,
      moves: [
        { name: '棍棒', effects: [damage(5)] },
        { name: '乱れ打ち', effects: [damage(2, 3)] },
        { name: '石つぶて', effects: [damage(3), block(3)] },
      ],
    },
    {
      id: 'chest-mimic',
      name: '宝箱ミミック',
      maxHp: 56,
      moves: [
        { name: '宝箱のふり', effects: [block(15)] },
        { name: '丸かじり', effects: [damage(18)] },
        { name: '長い舌', effects: [damage(6), inflict('weak', 1)] },
      ],
    },
    {
      id: 'gargoyle',
      name: 'ガーゴイル',
      maxHp: 50,
      moves: [
        { name: '石化', effects: [block(18)] },
        { name: '石の爪', effects: [damage(10), block(6)] },
        { name: '急降下', effects: [damage(13)] },
      ],
    },
    {
      id: 'cursed-tome',
      name: '呪われた魔導書',
      maxHp: 52,
      moves: [
        { name: '死の頁', effects: [damage(5), inflict('doom', 2)] },
        { name: '詠唱', effects: [gain('strength', 2), block(7)] },
        { name: '火球', effects: [damage(12)] },
      ],
    },
    {
      id: 'curse-weaver',
      name: '呪い織りの大蜘蛛',
      maxHp: 52,
      passive: 'cursed-weave',
      moves: [
        { name: '呪いの糸', effects: [snareDraw('sticky-thread', 2), damage(4)] },
        { name: '毒の牙', effects: [damage(6), inflict('poison', 2)] },
        { name: '八脚の連撃', effects: [damage(3, 3)] },
      ],
    },

    // --- エリート ---
    {
      // 手札を使い切れるかを問う。天秤の一撃が重いぶん、自分の攻撃は軽い
      id: 'soul-warden',
      name: '魂の天秤の番人',
      maxHp: 72,
      passive: 'soul-scales',
      moves: [
        { name: '裁きの剣', effects: [damage(7)] },
        { name: '魂の計量', effects: [block(10), inflict('weak', 1)] },
        { name: '天秤の鎖', effects: [damage(3, 2)] },
      ],
    },
    {
      id: 'dullahan',
      name: 'デュラハン（首なし騎士）',
      maxHp: 88,
      moves: [
        { name: '亡者の誓い', effects: [gain('strength', 2), block(10)] },
        { name: '断頭の大剣', effects: [damage(13)] },
        { name: '首なしの突撃', effects: [damage(5, 2), gain('strength', 1)] },
      ],
    },
    {
      id: 'lich',
      name: 'リッチ（死霊術師）',
      maxHp: 86,
      moves: [
        { name: '死の宣告', effects: [inflict('doom', 3), inflict('weak', 2)] },
        { name: '魂喰らい', effects: [damage(10), block(10)] },
        { name: '疫病の霧', effects: [inflict('poison', 4), inflict('vulnerable', 2)] },
        { name: '死霊の槍', effects: [damage(11)] },
      ],
    },

    // --- 第1幕のボス ---
    {
      id: 'gate-golem',
      name: '門番の巨像ゴーレム',
      maxHp: 110,
      moves: [
        { name: '岩の拳', effects: [damage(11)] },
        { name: '地鳴り', effects: [damage(6), inflict('vulnerable', 1)] },
        { name: '石壁の構え', effects: [block(16), gain('strength', 1)] },
        { name: '天井崩し', ultimate: true, effects: [damage(20)] },
      ],
    },

    // --- 第2幕と第3幕のボス ---
    {
      // ブレスは3ターンごと。この世界でエナジーが増えるターンと重なるので、そこで守れる
      id: 'ancient-dragon',
      name: '紅蓮のエンシェントドラゴン',
      maxHp: 156,
      moves: [
        { name: '竜の爪', effects: [damage(4, 2)] },
        { name: '灼熱の吸気', effects: [block(14)] },
        { name: '業火のブレス', ultimate: true, effects: [damage(28)] },
        { name: '尾の薙ぎ払い', effects: [damage(9)] },
        { name: '紅蓮の吸気', effects: [block(10), gain('strength', 1)] },
        { name: '業火のブレス', ultimate: true, effects: [damage(28)] },
      ],
    },
    {
      // どの行動でも筋力が上がり続ける。長引くほど不利になる
      id: 'minotaur',
      name: '迷宮の支配者ミノタウロス',
      maxHp: 150,
      moves: [
        { name: '荒ぶる鼻息', effects: [damage(6), gain('strength', 1)] },
        { name: '戦斧の一撃', effects: [damage(10), gain('strength', 1)] },
        { name: '角の突進', effects: [damage(4, 2), gain('strength', 1)] },
        { name: '迷宮を揺らす咆哮', effects: [block(12), gain('strength', 2)] },
      ],
    },
  ],

  encounters: {
    shallow: [
      'skeleton-warrior',
      'venom-slime',
      { id: 'goblin-pair', name: 'ゴブリンの二人組', enemies: [{ id: 'goblin' }, { id: 'goblin', startMove: 1 }] },
    ],
    deep: [
      'chest-mimic',
      'gargoyle',
      'cursed-tome',
      {
        id: 'goblin-pack',
        name: 'ゴブリンの群れ',
        enemies: [{ id: 'goblin' }, { id: 'goblin', startMove: 1 }, { id: 'goblin', startMove: 2 }],
      },
    ],
    outer: [
      'curse-weaver',
      'gargoyle',
      'cursed-tome',
      { id: 'rotten-patrol', name: '腐臭の見回り', enemies: [{ id: 'skeleton-warrior' }, { id: 'venom-slime', startMove: 1 }] },
      { id: 'tome-thieves', name: '魔導書泥棒', enemies: [{ id: 'goblin' }, { id: 'cursed-tome', startMove: 1 }] },
    ],
    abyss: [
      { id: 'weaver-nest', name: '大蜘蛛の巣', enemies: [{ id: 'goblin' }, { id: 'curse-weaver' }] },
      { id: 'gargoyle-pair', name: '対の石像', enemies: [{ id: 'gargoyle' }, { id: 'gargoyle', startMove: 1 }] },
      { id: 'cursed-library', name: '呪われた書庫', enemies: [{ id: 'cursed-tome' }, { id: 'cursed-tome', startMove: 1 }] },
      { id: 'false-treasury', name: '偽りの宝物庫', enemies: [{ id: 'chest-mimic' }, { id: 'venom-slime', startMove: 1 }] },
      { id: 'throne-guards', name: '玉座の衛兵', enemies: [{ id: 'skeleton-warrior' }, { id: 'gargoyle', startMove: 1 }] },
    ],
    elite: ['dullahan', 'lich'],
    champion: ['soul-warden'],
    gate: ['gate-golem'],
    boss: ['ancient-dragon', 'minotaur'],
  },
}
