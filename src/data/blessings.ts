import type { BlessingDef } from '../game/types'
import { card, curse, gold, maxHp, pickRemoveUpTo, relic, upgrade } from './events/parts'

/**
 * 出航した直後に選ぶ「海の守護神の祝福」。
 * 1つの列から1つずつ、合わせて4つが並ぶ。列ごとに性格（堅実・宝・ハイリスク・デッキを磨く）を分けて、
 * どの航海でも違う4択になり、それでいて偏らないようにしてある。増やすときは、合う列に書き足す。
 */
export const BLESSING_SLOTS: BlessingDef[][] = [
  [
    {
      id: 'steady-aegis',
      name: '堅実な加護',
      text: '守護神の息吹が、体の芯に満ちていく。',
      icon: 'M16 27C6 19 4 14 4 10a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 4-2 9-12 17zM16 11v7M12.500 14.500h7',
      effects: [maxHp(8)],
    },
    {
      id: 'rising-tide',
      name: '満ち潮の恵み',
      text: '引いた波のあとに、金貨がきらめいていた。',
      icon: 'M16 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM16 8v8M13 10h4.500M13 14h4.500M3 27q4-4 8 0t8 0 8 0',
      effects: [gold(100)],
    },
  ],
  [
    {
      id: 'unknown-treasure',
      name: '未知の秘宝',
      text: '海の底から、ひとつの宝が浮かび上がった。',
      icon: 'M10 5h12l6 8-12 15L4 13zM4 13h24M10 5l3 8 3 15 3-15 3-8',
      effects: [relic('common', 'uncommon')],
    },
    {
      id: 'deep-wisdom',
      name: '深海の知恵',
      text: '守護神の歌が、忘れられた技を教えてくれた。',
      icon: 'M7 4h18a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM16 9l2 4.500 5 .5-3.700 3.300 1 4.700-4.300-2.500-4.300 2.500 1-4.700L9 14l5-.5z',
      effects: [card('rare')],
    },
  ],
  [
    {
      id: 'greedy-pact',
      name: '強欲の契約',
      text: '金貨の山を抱えた腕に、黒い鎖が巻きついた。',
      icon: 'M16 4a9 9 0 0 0-9 9c0 4 2 6 4 7v4h10v-4c2-1 4-3 4-7a9 9 0 0 0-9-9zM12 14h.01M20 14h.01M14 24v-3M18 24v-3M4 28h24',
      effects: [gold(200), curse],
      risky: true,
    },
    {
      id: 'abyssal-bargain',
      name: '深淵の取引',
      text: '差し出された秘宝の影で、何かが笑った。',
      icon: 'M3 16q13-14 26 0-13 14-26 0zM16 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM16 4V2M6 8 4 6M26 8l2-2M16 30v-2',
      effects: [relic('rare'), curse],
      risky: true,
    },
  ],
  [
    {
      id: 'soul-cleansing',
      name: '魂の浄化',
      text: '余計なものが、波にさらわれていった。',
      icon: 'M16 3c6 8 9 12 9 17a9 9 0 0 1-18 0c0-5 3-9 9-17zM12 20a4 4 0 0 0 4 4M27 4v6M24 7h6',
      effects: [pickRemoveUpTo(2)],
    },
    {
      id: 'blade-baptism',
      name: '刃の洗礼',
      text: '潮のしぶきを浴びた武装が、鋭く光る。',
      icon: 'M28 4 13 19M28 4l-1 7-11 11-5-5L22 6zM7 16l9 9M10 22l-6 6',
      effects: [upgrade(2)],
    },
  ],
]

export const BLESSINGS: Record<string, BlessingDef> = Object.fromEntries(BLESSING_SLOTS.flat().map((blessing) => [blessing.id, blessing]))
