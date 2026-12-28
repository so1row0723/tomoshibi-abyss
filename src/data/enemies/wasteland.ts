import type { Bestiary } from '../../game/types'
import { block, damage, gain, inflict, snareDraw } from '../effects'

/**
 * 世紀末の敵。ここに書くのは、ハードモードの倍率（data/worlds.ts の foeRate）をかける前の数値。
 * ほかの世界と違い、特性や邪魔カードを使う敵が第1幕から出る。
 */
export const WASTELAND: Bestiary = {
  enemies: [
    // --- 通常 ---
    {
      // 吠えて筋力を上げ、手数で押してくる
      id: 'waste-raider',
      name: '荒野の略奪者',
      maxHp: 36,
      moves: [
        { name: '荒くれの雄叫び', effects: [gain('strength', 1), damage(4)] },
        { name: '鎖鉈の乱舞', effects: [damage(2, 3)] },
        { name: '追いはぎ', effects: [damage(3, 2), gain('strength', 1)] },
      ],
    },
    {
      id: 'scrap-sentry',
      name: 'スクラップ防衛機',
      maxHp: 38,
      passive: 'scrap-spikes',
      moves: [
        { name: '防壁展開', effects: [block(14)] },
        { name: '圧殺プレス', effects: [damage(9), block(7)] },
        { name: '警告射撃', effects: [damage(3, 2), block(9)] },
      ],
    },
    {
      id: 'rad-mutant',
      name: '放射能ミュータント',
      maxHp: 44,
      moves: [
        { name: '汚染の吐息', effects: [inflict('poison', 3), inflict('vulnerable', 1)] },
        { name: '膨れた剛腕', effects: [damage(9)] },
        { name: '腐食の爪', effects: [damage(4), inflict('poison', 2), inflict('vulnerable', 1)] },
      ],
    },
    {
      id: 'flame-trooper',
      name: '火炎放射兵',
      maxHp: 42,
      passive: 'flame-tank',
      moves: [
        { name: '火炎放射', effects: [damage(5), snareDraw('burn', 2)] },
        { name: '炎の薙ぎ払い', effects: [damage(3, 3)] },
        { name: '燃料補給', effects: [block(8), gain('strength', 1)] },
      ],
    },
    {
      id: 'iron-scorpion',
      name: '砂潜りの鉄サソリ',
      maxHp: 40,
      moves: [
        { name: '鉄のはさみ', effects: [damage(4, 2)] },
        { name: '砂に潜る', effects: [block(12)] },
        { name: 'ドリルの尾', effects: [damage(10), inflict('weak', 1)] },
      ],
    },

    // --- エリート ---
    {
      // どのターンも装甲を張るので、少しずつ削っていては間に合わない
      id: 'war-machine',
      name: '武装装甲車（ウォーマシン）',
      maxHp: 66,
      moves: [
        { name: '機銃掃射', effects: [block(8), damage(3, 2)] },
        { name: '主砲装填', effects: [block(12), gain('strength', 1)] },
        { name: '主砲斉射', ultimate: true, effects: [block(8), damage(16)] },
      ],
    },

    // --- 第1幕のボス ---
    {
      id: 'junk-baron',
      name: '鉄屑山の首領バルドー',
      maxHp: 94,
      moves: [
        { name: '鉄球の一撃', effects: [damage(10)] },
        { name: '子分への檄', effects: [block(12), gain('strength', 1)] },
        { name: '磁石のかぎ爪', effects: [damage(6), inflict('weak', 1)] },
        { name: 'スクラップ落とし', ultimate: true, effects: [damage(18)] },
      ],
    },

    // --- 第2幕のボス ---
    {
      id: 'rad-behemoth',
      name: '双頭の変異獣ゲヘナ',
      maxHp: 138,
      moves: [
        { name: '双つの顎', effects: [damage(5, 2)] },
        { name: '炉心の咆哮', effects: [block(12), inflict('poison', 3), inflict('vulnerable', 1)] },
        { name: '踏み荒らし', effects: [damage(3, 3)] },
        { name: '汚染の濁流', effects: [damage(9), inflict('poison', 2)] },
      ],
    },

    // --- 第3幕のボス。必ず最後に待つ（data/worlds.ts の lastBoss） ---
    {
      id: 'juggernaut',
      name: '世紀末覇王・ジャガーノート',
      maxHp: 180,
      moves: [
        { name: '覇王の鉄拳', effects: [damage(9)] },
        { name: '荒野の号令', effects: [block(14), gain('strength', 1)] },
        { name: '瓦礫の連打', effects: [damage(3, 3)] },
        { name: '終末の鉄槌', ultimate: true, effects: [damage(27)] },
      ],
    },
  ],

  encounters: {
    shallow: ['waste-raider', 'rad-mutant', 'iron-scorpion'],
    deep: ['scrap-sentry', 'flame-trooper', 'waste-raider', 'rad-mutant'],
    outer: [
      'scrap-sentry',
      'flame-trooper',
      { id: 'raider-pair', name: '略奪者の二人組', enemies: [{ id: 'waste-raider' }, { id: 'waste-raider', startMove: 1 }] },
      { id: 'dune-hunters', name: '砂丘の狩人', enemies: [{ id: 'waste-raider', startMove: 2 }, { id: 'iron-scorpion', startMove: 1 }] },
    ],
    abyss: [
      { id: 'fire-squad', name: '焼き討ち部隊', enemies: [{ id: 'waste-raider' }, { id: 'flame-trooper' }] },
      { id: 'fortress-gate', name: '要塞の門衛', enemies: [{ id: 'scrap-sentry' }, { id: 'flame-trooper', startMove: 1 }] },
      { id: 'tainted-den', name: '汚染区の巣穴', enemies: [{ id: 'iron-scorpion', startMove: 1 }, { id: 'rad-mutant' }] },
      { id: 'mutant-pair', name: '変異体の群れ', enemies: [{ id: 'rad-mutant' }, { id: 'rad-mutant', startMove: 1 }] },
    ],
    elite: ['war-machine'],
    champion: [{ id: 'war-convoy', name: '武装車列', enemies: [{ id: 'waste-raider' }, { id: 'war-machine' }] }],
    gate: ['junk-baron'],
    boss: ['rad-behemoth', 'juggernaut'],
  },
}
