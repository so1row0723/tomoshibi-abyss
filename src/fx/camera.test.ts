import { describe, expect, it } from 'vitest'
import type { Popup } from '../game/types'
import { joltFrames, jolts } from './camera'
import { impactDelay } from './timing'

const hit = (amount: number, over: Partial<Popup> = {}): Popup => ({ id: 1, unit: 0, text: '', tone: 'damage', amount, by: 'player', ...over })
const powers = (popups: Popup[]) => jolts(popups).map(({ power }) => power)

describe('カメラの揺れ', () => {
  it('通常の攻撃は控えめに、10ダメージからは一段重く揺れる', () => {
    const [light] = powers([hit(6)])
    const [heavy] = powers([hit(10)])
    expect(light).toBeGreaterThan(0.3)
    expect(light).toBeLessThan(0.7)
    expect(heavy).toBeGreaterThanOrEqual(1)
    expect(powers([hit(25)])[0]).toBeGreaterThan(heavy)
  })

  it('連続攻撃は1発ごとに揺れ、最後の1発が一番重い', () => {
    const all = jolts([hit(4), hit(4), hit(4)])
    expect(all.map(({ at }) => at)).toEqual([0, 1, 2].map(impactDelay))
    expect(all[0].power).toBe(all[1].power)
    expect(all[2].power).toBeGreaterThanOrEqual(1)
  })

  it('全体攻撃は、まとめて1回だけ揺れる', () => {
    expect(jolts([hit(5), hit(5, { unit: 1, joined: true }), hit(5, { unit: 2, joined: true })])).toHaveLength(1)
  })

  it('自分の被弾、防がれた攻撃、毒では揺れない', () => {
    expect(jolts([hit(9, { unit: 'player' }), hit(9, { tone: 'guard' }), hit(9, { tone: 'poison' }), hit(0)])).toEqual([])
  })

  it.each([[1280, 800], [1920, 1080], [360, 740]])('%i×%i でも、画面の端にすき間が出ない', (width, height) => {
    for (const { x, y, turn, zoom } of joltFrames(1.6, width, height)) {
      const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
      // 画面の四隅が、動いたあとの層の内側に収まっているか
      for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const [px, py] = [(cx * width) / 2 - x, (cy * height) / 2 - y]
        expect(Math.abs(px * cos + py * sin) / zoom).toBeLessThanOrEqual(width / 2 + 0.01)
        expect(Math.abs(py * cos - px * sin) / zoom).toBeLessThanOrEqual(height / 2 + 0.01)
      }
    }
  })
})
