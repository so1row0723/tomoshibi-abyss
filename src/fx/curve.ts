/** 照準の矢印と、飛んでいくカードが使う曲線 */

import { CHARGE_MS, SHRINK_MS, SOAR_MS } from './timing'

export interface Point {
  x: number
  y: number
}

/** 3次ベジェ曲線の、t（0〜1）での位置と、進む向き（度） */
export function bezier([a, b, c, d]: Point[], t: number): Point & { angle: number } {
  const u = 1 - t
  const mix = (k: 'x' | 'y') => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]
  const slope = (k: 'x' | 'y') => u * u * (b[k] - a[k]) + 2 * u * t * (c[k] - b[k]) + t * t * (d[k] - c[k])
  return { x: mix('x'), y: mix('y'), angle: (Math.atan2(slope('y'), slope('x')) * 180) / Math.PI }
}

export interface Pose extends Point {
  turn: number
  scale: number
}
export interface FlightPose extends Pose {
  /** 全体の中での時刻（0〜1） */
  offset: number
}

export const FLIGHT_MS = CHARGE_MS + SHRINK_MS + SOAR_MS
/** 中央へ動いている時間。残りの CHARGE_MS は、ぴたりと止まる */
const RISE_MS = 78
/** 飛んでいる間と、山に入りきったときの大きさ。中央では元の大きさ（1） */
export const MINI = 0.28
const GONE = 0.08
/** 飛び出してから、敵のそばを過ぎるまでと、そこから山に着くまでの時間 */
const PASS_MS = 240
const SUCK_MS = SHRINK_MS + SOAR_MS - PASS_MS
/** 飛び出しの加速。1より大きいほど、ためてから伸びる */
const SPRINT = 1.5

/** CSS の cubic-bezier(x1, y1, x2, y2) と同じ緩急 */
export function ease(x1: number, y1: number, x2: number, y2: number) {
  const curve = [{ x: 0, y: 0 }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x: 1, y: 1 }]
  return (x: number) => {
    let low = 0
    let high = 1
    for (let i = 0; i < 24; i++) {
      const t = (low + high) / 2
      if (bezier(curve, t).x < x) low = t
      else high = t
    }
    return bezier(curve, (low + high) / 2).y
  }
}
/** 一気に縮んで、最後はなめらかに止まる */
const squeeze = ease(0.35, 0, 0.2, 1)

const steps = (count: number) => Array.from({ length: count }, (_, i) => (i + 1) / count)

/**
 * 使ったカードの軌道。元の大きさのまま中央でためてから、飛び出しざまに一気に縮み、
 * 小さいまま奥にいる敵のほうを大きく回って、勢いのまま山へ吸い込まれる。
 * 2本の曲線は、つなぎ目で向きと速さがそろうので、そこで止まったり折れたりしない。
 * stage は敵の並びの範囲、goal は行き先の山。
 */
export function flightPath(
  from: Pose,
  stage: { left: number; top: number; width: number; height: number },
  goal: Point,
  screen: { width: number; height: number },
): FlightPose[] {
  const center = { x: screen.width / 2, y: screen.height / 2 }
  const pass = { x: stage.left + stage.width * 0.92, y: stage.top + stage.height * 0.5 }
  const lead = { x: stage.left + stage.width * 0.5, y: Math.max(screen.height * 0.12, stage.top - screen.height * 0.1) }
  const soar = [center, { x: center.x, y: Math.min(center.y, lead.y) - screen.height * 0.02 }, lead, pass]
  const carry = (SPRINT * SUCK_MS) / PASS_MS
  const suck = [
    pass,
    { x: pass.x + (pass.x - lead.x) * carry, y: pass.y + (pass.y - lead.y) * carry },
    { x: goal.x, y: pass.y + (goal.y - pass.y) * 0.6 },
    goal,
  ]
  const at = (ms: number) => ms / FLIGHT_MS
  /** 真上へ飛び出すときに傾きが0になるよう、進む向きに頭を向ける */
  const along = (curve: Point[], t: number) => {
    const { x, y, angle } = bezier(curve, t)
    return { x, y, turn: (((angle + 90) % 360) + 360) % 360 }
  }
  const shrunk = (ms: number) => 1 + (MINI - 1) * squeeze(Math.min(1, ms / SHRINK_MS))

  return [
    { ...from, offset: 0 },
    ...steps(7).map((t) => {
      const k = 1 - (1 - t) ** 3
      return {
        x: from.x + (center.x - from.x) * k,
        y: from.y + (center.y - from.y) * k,
        turn: from.turn * (1 - k),
        scale: from.scale + (1 - from.scale) * k,
        offset: at(RISE_MS * t),
      }
    }),
    { ...center, turn: 0, scale: 1, offset: at(CHARGE_MS) },
    // 縮む 80ms の間も、なめらかに見えるように細かく刻む
    ...steps(36).map((t) => ({ ...along(soar, t ** SPRINT), scale: shrunk(PASS_MS * t), offset: at(CHARGE_MS + PASS_MS * t) })),
    ...steps(12).map((t) => ({
      ...along(suck, t),
      // 山に入る間際だけ、もう一度縮んで消える
      scale: MINI + (GONE - MINI) * Math.max(0, (t - 0.5) / 0.5) ** 2,
      offset: at(CHARGE_MS + PASS_MS + SUCK_MS * t),
    })),
  ]
}
