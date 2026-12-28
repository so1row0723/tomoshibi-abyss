import type { StatusDef, StatusId } from '../game/types'

/**
 * 状態異常。追加するときは types.ts の StatusId に名前を足し、ここに定義を書く。
 * 補正は上から順に掛かるので、足し算（筋力）を掛け算より先に置く。
 */
export const STATUSES: Record<StatusId, StatusDef> = {
  strength: {
    id: 'strength',
    name: '筋力',
    kind: 'buff',
    describe: (n) => `攻撃で与えるダメージが1回ごとに${n}増える。`,
    modifyDealt: (damage, stacks) => damage + stacks,
  },
  weak: {
    id: 'weak',
    name: '脱力',
    kind: 'debuff',
    describe: (n) => `攻撃で与えるダメージが0.75倍になる。あと${n}ターン。`,
    decaysAt: 'turnEnd',
    modifyDealt: (damage) => damage * 0.75,
  },
  vulnerable: {
    id: 'vulnerable',
    name: '弱体',
    kind: 'debuff',
    describe: (n) => `攻撃で受けるダメージが1.5倍になる。あと${n}ターン。`,
    decaysAt: 'turnEnd',
    modifyTaken: (damage) => damage * 1.5,
  },
  doom: {
    id: 'doom',
    name: '死の呪い',
    kind: 'debuff',
    describe: (n) => `ブロックを得るたび、その量が${n}減る。自分のターンの終わりに数値が1減る。`,
    decaysAt: 'turnEnd',
    modifyBlock: (block, stacks) => block - stacks,
  },
  curse: {
    id: 'curse',
    name: '呪い',
    kind: 'debuff',
    describe: (n) => `得るブロックが0.75倍になる。あと${n}ターン。`,
    decaysAt: 'turnEnd',
    modifyBlock: (block) => block * 0.75,
  },
  poison: {
    id: 'poison',
    name: '毒',
    kind: 'debuff',
    describe: (n) => `自分のターン開始時、ブロックを無視して${n}ダメージを受け、数値が1減る。`,
    decaysAt: 'turnStart',
    turnStartHpLoss: (stacks) => stacks,
  },
  // 即死の判定は game/effects.ts の reapRuined
  ruin: {
    id: 'ruin',
    name: '破滅',
    kind: 'debuff',
    describe: (n) => `自分のターンの終わりに、残りHPが${n}以下なら即死する。数値は減らない。`,
  },
}
