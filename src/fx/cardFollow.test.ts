import { expect, it } from 'vitest'
import { carryPose } from './cardFollow'

const grip = { at: { x: 500, y: 700 }, center: { x: 520, y: 680 }, scale: 1.2 }

it('つかんだ直後は、つかんだ所も大きさも変わらない', () => {
  expect(carryPose(grip.at, grip, 150)).toEqual({ x: 520, y: 680, scale: 1.2 })
  expect(carryPose({ x: 560, y: 690 }, grip, 150)).toEqual({ x: 580, y: 670, scale: 1.2 })
})

it('敵の上まで運ぶと小さくなり、カーソルの下を空ける', () => {
  const { x, y, scale } = carryPose({ x: 800, y: 400 }, grip, 150)
  expect(scale).toBeLessThan(0.7)
  expect(y).toBe(400)
  expect(x + (150 * scale) / 2).toBeLessThan(800 - 30)
})
