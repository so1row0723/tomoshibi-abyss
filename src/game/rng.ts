/** 乱数。必ず state.rng を通すので、同じ seed なら同じ航海になる。 */

interface Seeded {
  rng: number
}

/** mulberry32。state.rng を進めて 0以上1未満を返す。 */
export function random(state: Seeded): number {
  state.rng = (state.rng + 0x6d2b79f5) | 0
  let t = state.rng
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** min 以上 max 以下の整数 */
export function randomInt(state: Seeded, min: number, max: number): number {
  return min + Math.floor(random(state) * (max - min + 1))
}

export function pick<T>(state: Seeded, items: T[]): T {
  return items[randomInt(state, 0, items.length - 1)]
}

export function pickWeighted<T>(state: Seeded, items: T[], weight: (item: T) => number): T {
  let roll = random(state) * items.reduce((sum, item) => sum + weight(item), 0)
  return items.find((item) => (roll -= weight(item)) < 0) ?? items[items.length - 1]
}

export function shuffle<T>(state: Seeded, items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(state, 0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
