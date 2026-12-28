import { describe, expect, it } from 'vitest'
import { bezier, ease, FLIGHT_MS, flightPath, MINI } from './curve'
import { CHARGE_MS, FLY_MS, SHRINK_MS, WINDUP_MS } from './timing'

// パソコンとスマホ。敵の並びと、捨て札の場所
const PC = { screen: { width: 1280, height: 800 }, stage: { left: 460, top: 266, width: 746, height: 270 }, goal: { x: 1150, y: 745 } }
const PHONE = { screen: { width: 360, height: 740 }, stage: { left: 8, top: 80, width: 344, height: 270 }, goal: { x: 150, y: 522 } }

describe('使ったカードの軌道', () => {
  it('中央で止まってから飛び出し、合計0.45秒で山に着く', () => {
    expect(FLIGHT_MS).toBe(450)
    const path = flightPath({ x: 300, y: 650, turn: -6, scale: 1.2 }, PC.stage, PC.goal, PC.screen)
    const held = path.filter(({ x, y }) => x === 640 && y === 400)
    expect(held).toHaveLength(2)
    for (const { scale } of held) expect(scale).toBe(1)
    expect((held[1].offset - held[0].offset) * FLIGHT_MS).toBeGreaterThan(35)
    expect(held[1].offset * FLIGHT_MS).toBeCloseTo(CHARGE_MS)
    expect(path.at(-1)).toMatchObject({ offset: 1 })
    expect(path.at(-1)!.x).toBeCloseTo(PC.goal.x)
    expect(path.at(-1)!.y).toBeCloseTo(PC.goal.y)
    // 時刻は必ず進む
    path.slice(1).forEach(({ offset }, i) => expect(offset).toBeGreaterThan(path[i].offset))
  })

  it.each([['パソコン', PC], ['スマホ', PHONE]])('%s：0.08秒で縮みきり、小さいまま飛んで、途中で速さも向きも急に変わらない', (_, { screen, stage, goal }) => {
    const path = flightPath({ x: 100, y: 650, turn: 0, scale: 1 }, stage, goal, screen)
    const flying = path.filter(({ offset }) => offset * FLIGHT_MS >= CHARGE_MS - 0.01)
    flying.slice(1).forEach(({ scale }, i) => expect(scale).toBeLessThanOrEqual(flying[i].scale + 1e-6))
    expect(MINI).toBeGreaterThanOrEqual(0.25)
    expect(MINI).toBeLessThanOrEqual(0.3)
    const cruising = flying.filter(({ offset }) => offset * FLIGHT_MS >= CHARGE_MS + SHRINK_MS - 0.01 && offset * FLIGHT_MS < 400)
    expect(cruising.length).toBeGreaterThan(20)
    for (const { scale } of cruising) expect(scale).toBeCloseTo(MINI)
    // 敵のそばを過ぎる、2本の曲線のつなぎ目
    const join = flying.findIndex(({ x, y }) => Math.hypot(x - stage.left - stage.width * 0.92, y - stage.top - stage.height * 0.5) < 0.01)
    const velocity = (i: number) => {
      const ms = (flying[i].offset - flying[i - 1].offset) * FLIGHT_MS
      return { x: (flying[i].x - flying[i - 1].x) / ms, y: (flying[i].y - flying[i - 1].y) / ms }
    }
    const before = velocity(join)
    const after = velocity(join + 1)
    const speed = Math.hypot(before.x, before.y)
    expect(speed).toBeGreaterThan(0.5)
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(speed * 0.5)
  })

  it('飛び出すのと同時に振り始め、振り抜いた瞬間に当たる', () => {
    expect(FLY_MS - WINDUP_MS).toBe(CHARGE_MS)
  })
})

describe('ベジェ曲線', () => {
  it('緩急は CSS の cubic-bezier と同じ', () => {
    expect(ease(0.25, 0.1, 0.25, 1)(0.5)).toBeCloseTo(0.8024, 3)
    expect(ease(0.35, 0, 0.2, 1)(0)).toBeCloseTo(0)
    expect(ease(0.35, 0, 0.2, 1)(1)).toBeCloseTo(1)
  })

  it('両端を通り、進む向きが分かる', () => {
    const curve = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }, { x: 30, y: 0 }]
    expect(bezier(curve, 0)).toEqual({ x: 0, y: 0, angle: 0 })
    expect(bezier(curve, 1).x).toBe(30)
  })
})
