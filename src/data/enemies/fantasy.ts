import type { Bestiary } from '../../game/types'
import { block, damage, gain, inflict } from '../effects'

/**
 * 魔法のファンタジー世界の魔獣と、天空の神殿の主。
 * この世界では余ったエナジーを持ち越せるので、「貯める番」と「使う番」がはっきり分かれる敵を多くしている。
 */
export const FANTASY: Bestiary = {
  enemies: [
    // --- 通常 ---
    {
      id: 'horned-rabbit',
      name: '角ウサギ（ホーンラビット）',
      maxHp: 36,
      moves: [
        { name: '角の連続突き', effects: [damage(2, 4)] },
        { name: '跳び蹴り', effects: [damage(8)] },
        { name: '素早い身のこなし', effects: [block(6), damage(2, 2)] },
      ],
    },
    {
      // 群れで出る。溜めている間に数を減らすか、閃光に備えてエナジーを残すか
      id: 'light-wisp',
      name: '光の精霊ウィスプ',
      maxHp: 17,
      moves: [
        { name: '光を溜める', effects: [block(4)] },
        { name: '輝きを増す', effects: [damage(3), gain('strength', 1)] },
        { name: '閃光', ultimate: true, effects: [damage(10)] },
      ],
    },
    {
      id: 'dark-apprentice',
      name: '見習い闇魔導士',
      maxHp: 42,
      moves: [
        { name: '闇の詠唱', effects: [gain('strength', 2), block(5)] },
        { name: '目くらましの呪文', effects: [damage(4), inflict('weak', 1), inflict('vulnerable', 1)] },
        { name: '闇の弾', effects: [damage(8)] },
      ],
    },
    {
      id: 'treant',
      name: 'トレント（森の樹人）',
      maxHp: 70,
      moves: [
        { name: '樹皮の鎧', effects: [block(15)] },
        { name: '大枝の薙ぎ払い', effects: [damage(11)] },
        { name: '根の締めつけ', effects: [damage(6), block(8)] },
      ],
    },
    {
      id: 'griffon',
      name: 'グリフォン',
      maxHp: 56,
      moves: [
        { name: '鉤爪', effects: [damage(5, 2)] },
        { name: '翼の守り', effects: [block(10), damage(5)] },
        { name: '急降下', effects: [damage(13)] },
      ],
    },
    {
      id: 'mandragora',
      name: 'マンドラゴラ',
      maxHp: 48,
      moves: [
        { name: '金切り声', effects: [inflict('vulnerable', 2), inflict('weak', 1), block(6)] },
        { name: '毒の花粉', effects: [damage(4), inflict('poison', 3)] },
        { name: '根っこの鞭', effects: [damage(10)] },
      ],
    },
    {
      // 攻撃カードを使うほど強くなる。大技でまとめて削る
      id: 'mirror-mage',
      name: '鏡の幻影魔導士',
      maxHp: 50,
      passive: 'mirror-image',
      moves: [
        { name: '鏡の破片', effects: [damage(2, 2)] },
        { name: '幻影の帳', effects: [block(9), inflict('vulnerable', 1)] },
        { name: '映し身の魔弾', effects: [damage(8)] },
      ],
    },

    // --- エリート ---
    {
      // 3ターンごとの大技までに、どれだけ削れるか
      id: 'hourglass-golem',
      name: '古代の砂時計ゴーレム',
      maxHp: 92,
      passive: 'time-sand',
      moves: [
        { name: '砂岩の拳', effects: [damage(9)] },
        { name: '砂の鎧', effects: [block(12), damage(5)] },
        {
          name: '刻限の砂嵐',
          ultimate: true,
          effects: [
            { kind: 'damage', amount: 22, all: true },
            { kind: 'heal', amount: 15 },
          ],
        },
      ],
    },
    {
      id: 'ancient-elf',
      name: '森の王・エンシェントエルフ',
      maxHp: 88,
      moves: [
        { name: '精霊の加護', effects: [gain('strength', 1), block(10)] },
        { name: '連なる矢', effects: [damage(3, 4)] },
        { name: '惑わしの風', effects: [inflict('weak', 2), inflict('vulnerable', 2), block(8)] },
        { name: '月光の一矢', effects: [damage(13)] },
      ],
    },
    {
      // どの行動でも必ずブロックを張る
      id: 'silver-paladin',
      name: '白銀の聖騎士（パラディン）',
      maxHp: 72,
      moves: [
        { name: '盾打ち', effects: [block(9), damage(8)] },
        { name: '城壁の構え', effects: [block(16), gain('strength', 1)] },
        { name: '聖剣の一撃', effects: [block(8), damage(17)] },
      ],
    },

    // --- 第1幕のボス ---
    {
      id: 'great-boar',
      name: '大牙のグランドボア',
      maxHp: 104,
      moves: [
        { name: '牙の突き上げ', effects: [damage(10)] },
        { name: '地を蹴る', effects: [block(12), gain('strength', 1)] },
        { name: '暴れ回り', effects: [damage(4, 2), inflict('weak', 1)] },
        { name: '大突進', ultimate: true, effects: [damage(20)] },
      ],
    },

    // --- 第2幕と第3幕のボス ---
    {
      id: 'seraphim',
      name: '天空の熾天使セラフィム',
      maxHp: 160,
      moves: [
        { name: '光の羽', effects: [damage(3, 3)] },
        { name: '浄化の光', effects: [damage(8), inflict('weak', 1)] },
        { name: '六翼の祝福', effects: [block(12), gain('strength', 1)] },
        { name: '天の詠唱', effects: [block(14)] },
        { name: '裁きの雷', ultimate: true, effects: [damage(36)] },
      ],
    },
    {
      // 反動の番にエナジーを貯め、弱体になった次の番に全部使うのが攻略の鍵
      id: 'zeus',
      name: '雷神ゼウス',
      maxHp: 205,
      moves: [
        { name: '雷の槍', effects: [damage(10)] },
        { name: '雷雲の玉座', effects: [block(20)] },
        { name: '神々の轟雷', ultimate: true, effects: [damage(32)] },
        { name: '神威の反動', effects: [damage(4), gain('vulnerable', 2)] },
        { name: '連なる稲妻', effects: [damage(5, 3)] },
      ],
    },
  ],

  encounters: {
    shallow: [
      'horned-rabbit',
      'dark-apprentice',
      {
        id: 'wisp-pair',
        name: '光の精霊の双子',
        enemies: [{ id: 'light-wisp' }, { id: 'light-wisp', startMove: 1 }],
      },
    ],
    deep: [
      'treant',
      'griffon',
      'mandragora',
      {
        id: 'wisp-swarm',
        name: '光の精霊の群れ',
        enemies: [{ id: 'light-wisp' }, { id: 'light-wisp', startMove: 1 }, { id: 'light-wisp', startMove: 2 }],
      },
    ],
    outer: [
      'mirror-mage',
      'griffon',
      'mandragora',
      { id: 'rabbit-pair', name: '角ウサギの兄弟', enemies: [{ id: 'horned-rabbit' }, { id: 'horned-rabbit', startMove: 1 }] },
      { id: 'wisp-caller', name: '精霊を操る闇魔導士', enemies: [{ id: 'light-wisp' }, { id: 'dark-apprentice', startMove: 1 }] },
    ],
    abyss: [
      { id: 'mirror-hall', name: '鏡の回廊', enemies: [{ id: 'light-wisp' }, { id: 'mirror-mage', startMove: 1 }] },
      { id: 'griffon-pair', name: '雲上のつがいグリフォン', enemies: [{ id: 'griffon' }, { id: 'griffon', startMove: 1 }] },
      { id: 'walking-forest', name: '歩き出した森', enemies: [{ id: 'mandragora' }, { id: 'treant', startMove: 1 }] },
      { id: 'dark-coven', name: '闇魔導士の集会', enemies: [{ id: 'light-wisp' }, { id: 'dark-apprentice' }, { id: 'dark-apprentice', startMove: 1 }] },
      { id: 'sky-hunt', name: '天空の狩り', enemies: [{ id: 'horned-rabbit' }, { id: 'light-wisp', startMove: 1 }, { id: 'griffon', startMove: 1 }] },
    ],
    elite: ['ancient-elf', 'silver-paladin'],
    champion: ['hourglass-golem'],
    gate: ['great-boar'],
    boss: ['seraphim', 'zeus'],
  },
}
