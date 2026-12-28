import { describe, expect, it } from 'vitest'
import { type HandLayout, pickCard } from './handHover'

const layout = (count: number, step: number): HandLayout => ({
  lefts: Array.from({ length: count }, (_, i) => 200 + i * step),
  width: 152,
  raisedTop: 500,
  restTop: 630,
  bottom: 860,
})

/** カーソルを1pxずつ滑らせたときに、選ばれた順番 */
function slide(hand: HandLayout, from: number, to: number, y: number) {
  const picked: number[] = []
  let at = -1
  for (let x = from; x !== to; x += Math.sign(to - from)) {
    at = pickCard(hand, x, y, at)
    if (picked.at(-1) !== at) picked.push(at)
  }
  return picked
}

describe('手札の選択', () => {
  it.each([
    [2, 140],
    [5, 140],
    [7, 121],
    [10, 80],
  ])('%i枚の端から端まで滑らせると、途切れず1枚ずつ順に選ばれる', (count, step) => {
    const hand = layout(count, step)
    const order = Array.from({ length: count }, (_, i) => i)
    expect(slide(hand, 150, 200 + step * count + 200, 750)).toEqual([-1, ...order, -1])
    expect(slide(hand, 200 + step * count + 200, 150, 750)).toEqual([-1, ...order.reverse(), -1])
  })

  it('カーソルが止まっていれば、選び直しても変わらない', () => {
    const hand = layout(6, 140)
    for (let x = 150; x < 1200; x++) {
      for (let before = -1; before < 6; before++) {
        const at = pickCard(hand, x, 750, before)
        expect(pickCard(hand, x, 750, at)).toBe(at)
      }
    }
  })

  it('境目で小刻みに揺れても切り替わらない', () => {
    const hand = layout(5, 140)
    const at = pickCard(hand, 345, 750, -1)
    expect(at).toBe(1)
    expect(pickCard(hand, 335, 750, at)).toBe(1)
  })

  it('普段のカードより上では、せり上がったカードだけを選び続ける', () => {
    const hand = layout(5, 140)
    expect(pickCard(hand, 416, 560, -1)).toBe(-1)
    expect(pickCard(hand, 416, 560, 1)).toBe(1)
    expect(pickCard(hand, 600, 560, 1)).toBe(-1)
    expect(pickCard(hand, 416, 480, 1)).toBe(-1)
  })
})
