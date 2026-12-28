import type { Bestiary } from '../../game/types'
import { block, damage, gain, inflict, snareHand } from '../effects'

/** 海の魔物と海賊 */
export const OCEAN: Bestiary = {
  enemies: [
    // --- 通常 ---
    {
      id: 'lamp-jelly',
      name: 'ランプクラゲ',
      maxHp: 42,
      moves: [
        { name: '刺す触手', effects: [damage(9)] },
        { name: 'ゆらめき', effects: [damage(6), block(5)] },
        { name: '毒触手の束', effects: [damage(3, 3), inflict('poison', 2)] },
      ],
    },
    {
      id: 'numbing-ray',
      name: 'シビレエイ',
      maxHp: 46,
      moves: [
        { name: '放電', effects: [damage(5), inflict('weak', 2)] },
        { name: '尾の一刺し', effects: [damage(10)] },
        { name: '砂もぐり', effects: [block(9), damage(4)] },
      ],
    },
    {
      // 群れで出る。1体は弱いが、手数が多い
      id: 'lure-moray',
      name: '誘灯ウツボ',
      maxHp: 19,
      moves: [
        { name: '噛みつき', effects: [damage(5)] },
        { name: '連なる牙', effects: [damage(2, 3)] },
        { name: '岩陰に潜む', effects: [damage(3), block(4)] },
      ],
    },
    {
      id: 'rust-crab',
      name: '錆甲羅ガニ',
      maxHp: 64,
      moves: [
        { name: '大バサミ', effects: [damage(13)] },
        { name: '甲羅ごもり', effects: [block(12), gain('strength', 2)] },
        { name: '両バサミ', effects: [damage(6, 2)] },
      ],
    },
    {
      id: 'white-shark',
      name: '狂暴なホオジロザメ',
      maxHp: 60,
      moves: [
        { name: '血の匂い', effects: [gain('strength', 2), damage(5)] },
        { name: '食らいつき', effects: [damage(3, 3)] },
        { name: '体当たり', effects: [damage(9)] },
      ],
    },
    {
      id: 'ink-octopus',
      name: 'スミ吐きダコ',
      maxHp: 58,
      moves: [
        { name: '墨の目くらまし', effects: [inflict('vulnerable', 2), block(7)] },
        { name: '八腕の渾身打ち', effects: [damage(13)] },
        { name: '吸盤しばり', effects: [damage(4, 2), inflict('weak', 1)] },
      ],
    },
    {
      id: 'drowned-pirate',
      name: '呪われた幽霊船員',
      maxHp: 54,
      moves: [
        { name: '亡霊の霧', effects: [block(14), inflict('curse', 2)] },
        { name: '腐れ水の刃', effects: [damage(6), inflict('poison', 3)] },
        { name: '錆びた曲刀', effects: [damage(8), block(8)] },
      ],
    },
    {
      id: 'siren',
      name: '魅惑のセイレーン',
      maxHp: 54,
      passive: 'siren-voice',
      moves: [
        { name: '魅惑の歌', effects: [snareHand('siren-song'), damage(5)] },
        { name: '鋭い爪', effects: [damage(4, 2)] },
        { name: '渦潮の調べ', effects: [block(8), inflict('weak', 1)] },
      ],
    },

    // --- エリート ---
    {
      // 手数の多い攻撃か、毒で攻める
      id: 'hermit-king',
      name: '鎧ヤドカリの王',
      maxHp: 88,
      passive: 'hard-shell',
      moves: [
        { name: '王の大バサミ', effects: [damage(13)] },
        { name: '鎧固め', effects: [block(10), gain('strength', 1)] },
        { name: '珊瑚の槍衾', effects: [damage(4, 3)] },
      ],
    },
    {
      id: 'pirate-captain',
      name: '大海賊キャプテン',
      maxHp: 92,
      moves: [
        { name: '鬨の声', effects: [gain('strength', 2), block(10)] },
        { name: '二丁短銃', effects: [damage(5, 2)] },
        { name: '砲弾装填', effects: [block(12)] },
        { name: '一斉砲撃', ultimate: true, effects: [damage(20)] },
      ],
    },
    {
      id: 'leviathan',
      name: '深海の古竜リヴァイアサン',
      maxHp: 96,
      moves: [
        { name: '古き鱗', effects: [block(20), inflict('curse', 2)] },
        { name: '尾の薙ぎ払い', effects: [damage(14)] },
        { name: '竜の凝視', effects: [inflict('vulnerable', 2), inflict('weak', 2), block(10)] },
        { name: '激流の息', effects: [damage(6, 2)] },
      ],
    },

    // --- 第1幕のボス ---
    {
      id: 'reef-hermit',
      name: '岩礁の大ヤドカリ',
      maxHp: 108,
      moves: [
        { name: '大バサミの薙ぎ', effects: [damage(10)] },
        { name: '貝殻の散弾', effects: [damage(3, 3)] },
        { name: '殻にこもる', effects: [block(14), gain('strength', 1)] },
        { name: '岩礁崩し', ultimate: true, effects: [damage(21)] },
      ],
    },

    // --- 第2幕と第3幕のボス ---
    {
      id: 'kraken',
      name: '深淵の覇者クラーケン',
      maxHp: 158,
      moves: [
        { name: '触腕の乱打', effects: [damage(4, 3)] },
        { name: '絞めつけ', effects: [damage(11), inflict('weak', 1)] },
        { name: '墨の渦', effects: [block(12), inflict('vulnerable', 1), gain('strength', 1)] },
        { name: '引き潮', effects: [block(16)] },
        { name: '大津波', ultimate: true, effects: [damage(30)] },
      ],
    },
    {
      id: 'poseidon',
      name: '海神ポセイドン',
      maxHp: 142,
      moves: [
        { name: '三叉の連撃', effects: [damage(4, 3)] },
        { name: '神罰の潮', effects: [damage(6), inflict('weak', 2), inflict('curse', 2)] },
        { name: '毒海の裁き', effects: [damage(7), inflict('poison', 3)] },
        { name: '渦の玉座', effects: [block(15), gain('strength', 1)] },
        { name: '神雷の嵐', ultimate: true, effects: [damage(3, 6)] },
      ],
    },
  ],

  encounters: {
    shallow: [
      'lamp-jelly',
      'numbing-ray',
      {
        id: 'moray-pair',
        name: 'ウツボのつがい',
        enemies: [{ id: 'lure-moray' }, { id: 'lure-moray', startMove: 1 }],
      },
    ],
    deep: [
      'rust-crab',
      'white-shark',
      'ink-octopus',
      'drowned-pirate',
      {
        id: 'moray-pack',
        name: 'ウツボの群れ',
        enemies: [{ id: 'lure-moray' }, { id: 'lure-moray', startMove: 1 }, { id: 'lure-moray', startMove: 2 }],
      },
    ],
    outer: [
      'siren',
      'ink-octopus',
      'drowned-pirate',
      { id: 'sting-drift', name: '痺れる漂流群', enemies: [{ id: 'lamp-jelly' }, { id: 'numbing-ray', startMove: 1 }] },
      { id: 'reef-ambush', name: '岩礁の待ち伏せ', enemies: [{ id: 'lure-moray' }, { id: 'rust-crab', startMove: 1 }] },
    ],
    abyss: [
      { id: 'siren-wreck', name: '歌声の難破船', enemies: [{ id: 'lure-moray' }, { id: 'siren' }] },
      { id: 'shark-pair', name: '血に狂う双鮫', enemies: [{ id: 'white-shark' }, { id: 'white-shark', startMove: 1 }] },
      { id: 'ghost-crew', name: '幽霊船の乗組員', enemies: [{ id: 'drowned-pirate' }, { id: 'drowned-pirate', startMove: 1 }] },
      { id: 'trench-hunters', name: '海溝の狩人', enemies: [{ id: 'ink-octopus' }, { id: 'numbing-ray', startMove: 1 }] },
      { id: 'crab-escort', name: '甲羅の護衛', enemies: [{ id: 'rust-crab', startMove: 1 }, { id: 'lamp-jelly' }] },
    ],
    elite: ['pirate-captain', 'leviathan'],
    champion: ['hermit-king'],
    gate: ['reef-hermit'],
    boss: ['kraken', 'poseidon'],
  },
}
