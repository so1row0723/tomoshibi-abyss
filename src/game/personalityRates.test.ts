import { expect, it } from 'vitest'
import { PERSONALITY_LIST } from '../data/personalities'
import { ROLE_LIST } from '../data/roles'
import { WORLD_LIST } from '../data/worlds'
import { autoPlay, winRate } from './autoplay'

const worlds = WORLD_LIST.filter(({ route }) => !route) // 超ロングモードは odysseyRates.test.ts
const cases = PERSONALITY_LIST.flatMap(({ id, name }) => worlds.map((world) => ({ id, name, world: world.id, place: world.name })))

it.each(cases)('性格「$name」は、「$place」で勝ち負けの両方が起こる', ({ id, name, world, place }) => {
  const rate = winRate(ROLE_LIST.flatMap((role) => Array.from({ length: 30 }, (_, i) => autoPlay(i + 1, world, undefined, role.id, id))))
  console.log(`勝率 ${name} ${place} ${Math.round(rate * 100)}%`)
  expect(rate).toBeGreaterThan(0.08)
  expect(rate).toBeLessThan(0.95)
}, 120_000)
