import { expect, it } from 'vitest'
import { PERSONALITY_LIST } from '../data/personalities'
import { ROLE_LIST } from '../data/roles'
import { autoPlay, rateCeiling, winRate } from './autoplay'

it.each(ROLE_LIST)('$name は、超ロングモードでも最後まで進めて勝ち負けの両方が起こる', ({ id, name }) => {
  const runs = PERSONALITY_LIST.flatMap((own) => Array.from({ length: 20 }, (_, i) => autoPlay(i + 1, 'odyssey', undefined, id, own.id)))
  const rate = winRate(runs)
  console.log(`勝率 ${name} 超ロング ${Math.round(rate * 100)}%(${runs.length})`)
  expect(rate).toBeGreaterThan(0.08)
  expect(rate).toBeLessThan(rateCeiling(id))
}, 120_000)
