/**
 * 敵に当てた瞬間の、カメラの重い揺れ。画面全体（背景・キャラクター・手札・ボタン）を同じだけ動かす。
 * 固定してある背景には独自の CSS アニメーションがあり、CSS の animation で上書きすると背景の登場がやり直しになるので、
 * 同じ形のキーフレームを animate() で重ねる。当たるたびに前の揺れを打ち切り、最初から揺らし直す。
 */

import { useEffect, useRef } from 'react'
import type { Popup } from '../game/types'
import { hitAt } from './impact'
import { reducedMotion, SOUL_BURST_MS } from './timing'

export interface Jolt {
  at: number
  /** 1 で、横8px・下11px・0.45度 */
  power: number
}

/** 破滅の即死は、残りHPによらず、このダメージと同じだけ揺らす */
const REAP_POWER = 26
/** 超必殺技のカットインの終わりの爆発 */
const BURST_POWER = 50

/** 1発ごとの揺れの強さ。10ダメージで一段重くなり、連続攻撃の最後の1発は、合計の分だけ重くする */
export function jolts(popups: Popup[]): Jolt[] {
  // 全体攻撃は、同時に当たった中で一番大きい1発の揺れにする
  const beats = new Map<number, number>()
  popups.forEach(({ unit, tone, amount }, i) => {
    if (tone === 'soul') beats.set(SOUL_BURST_MS, BURST_POWER)
    // 切断は、HPを切ったときだけ減った分が入っている。ほかの数字は1なので揺らさない
    const strikes = tone === 'damage' || tone === 'reap' || (tone === 'slice' && amount > 1)
    if (typeof unit !== 'number' || !strikes || amount === 0) return
    const at = hitAt(popups, i)
    beats.set(at, Math.max(beats.get(at) ?? 0, tone === 'reap' ? REAP_POWER : amount))
  })
  const power = (amount: number) => (amount < 10 ? 0.35 + amount * 0.025 : Math.min(1.6, 1 + (amount - 10) * 0.03))
  const total = [...beats.values()].reduce((sum, amount) => sum + amount, 0)
  return [...beats].map(([at, amount], i) => ({
    at,
    power: beats.size > 1 && i === beats.size - 1 ? Math.max(1, power(total)) : power(amount),
  }))
}

/** 最初の1歩で大きく沈み、一瞬こらえてから、重く揺り返して戻る。[時刻, 斜めへのずれの割合] */
const SWAY = [
  [0, 0.45],
  [0.09, 1],
  [0.2, 0.9],
  [0.44, -0.46],
  [0.66, 0.28],
  [0.85, -0.12],
  [1, 0],
]

export interface Frame {
  offset: number
  x: number
  y: number
  /** 度 */
  turn: number
  /** ずれて傾いても、画面の端にすき間が出ない大きさ */
  zoom: number
}

export function joltFrames(power: number, width: number, height: number): Frame[] {
  return SWAY.map(([offset, k]) => {
    const [x, y, turn] = [8 * power * k, 11 * power * k, 0.45 * power * k]
    const slant = (Math.abs(turn) * Math.PI) / 180
    const spareX = (Math.abs(x) + (slant * height) / 2) / (width / 2)
    const spareY = (Math.abs(y) + (slant * width) / 2) / (height / 2)
    return { offset, x, y, turn, zoom: 1 + Math.max(spareX, spareY) * 1.02 }
  })
}

/** 画面の一部だけの層（松明やボタン）も、画面の中心を軸に一緒に動いて見えるようにする */
function place({ x, y, turn, zoom }: Frame, layer: Element) {
  let [dx, dy, angle] = [x, y, turn]
  if (!layer.matches('main, .sea-backdrop, .sky-backdrop')) {
    const box = layer.getBoundingClientRect()
    const fromX = box.left + box.width / 2 - window.innerWidth / 2
    const fromY = box.top + box.height / 2 - window.innerHeight / 2
    const slant = (turn * Math.PI) / 180
    dx += fromX * (zoom - 1) - fromY * slant
    dy += fromY * (zoom - 1) + fromX * slant
    // 右の松明は左右を反転して描いている
    if (layer.matches('.torch-right')) [dx, angle] = [-dx, -angle]
  }
  return `translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${zoom})`
}

function shake(power: number): Animation[] {
  const frames = joltFrames(power, window.innerWidth, window.innerHeight)
  return [...document.querySelectorAll('main, .sea-backdrop, .sky-backdrop, .torch, .mute-button')].map((layer) =>
    layer.animate(
      frames.map((frame) => ({ offset: frame.offset, transform: place(frame, layer), easing: 'ease-in-out' })),
      { duration: power < 1 ? 250 : 300 },
    ),
  )
}

/** 次のカードを使っても、予定した揺れはなくならない。やめるのは、戦闘の画面を離れるときだけ */
export function useCameraJolt(popups: Popup[]) {
  const timers = useRef(new Set<number>())
  const running = useRef<Animation[]>([])
  const stop = () => running.current.forEach((animation) => animation.cancel())
  useEffect(() => {
    if (reducedMotion()) return
    for (const { at, power } of jolts(popups)) {
      const timer = window.setTimeout(() => {
        timers.current.delete(timer)
        stop()
        running.current = shake(power)
      }, at)
      timers.current.add(timer)
    }
  }, [popups])
  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => clearTimeout(timer))
      pending.clear()
      stop()
    }
  }, [])
}
