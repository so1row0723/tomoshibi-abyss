import { expect, it } from 'vitest'
import { isDragging, isLifted } from './cardDrag'
import { carryPose } from './cardFollow'

const start = { x: 500, y: 700 }

it('手のぶれはクリックのまま、はっきり動かすとドラッグになる', () => {
  expect(isDragging(start, { x: 502, y: 698 }, false)).toBe(false)
  expect(isDragging(start, { x: 500, y: 690 }, false)).toBe(true)
  // 指は、ぶれやすいので少し大きく見る
  expect(isDragging(start, { x: 500, y: 693 }, true)).toBe(false)
})

it('少し上へ引けば使え、横に動かしただけや、手札へ戻したときは使わない', () => {
  expect(isLifted(start, { x: 500, y: 640 })).toBe(true)
  expect(isLifted(start, { x: 700, y: 690 })).toBe(false)
  expect(isLifted(start, { x: 500, y: 720 })).toBe(false)
})

it('敵を選ばないカードは、つかんだ所のまま付いてくる', () => {
  const grip = { at: start, center: { x: 520, y: 680 }, scale: 1 }
  const { x, y, scale } = carryPose({ x: 800, y: 300 }, grip, 150, false)
  expect(x).toBeCloseTo(800 + 20 * scale)
  expect(y).toBeCloseTo(300 - 20 * scale)
})
