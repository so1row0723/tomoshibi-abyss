/** 道化師の仕掛けの動き。画面のアイコンの写しを飛ばすだけで、もとの表示には触らない。 */

import type { LootMark, StampTarget } from '../game/types'
import { centerOf, removeAfter, scatter } from './cardMotion'
import { spotElement } from './stampSpot'
import { FLY_MS, reducedMotion, SLICE_MS, SNATCH_MS, STAMP_MS, STRAY_MS } from './timing'

/** element の写しを、山なりに goal まで飛ばす */
function toss(element: Element, goal: { x: number; y: number }, { delay = 0, duration = SNATCH_MS, spin = 360, rise = 90, end = 1 } = {}) {
  const box = element.getBoundingClientRect()
  if (box.width === 0) return
  const copy = element.cloneNode(true) as HTMLElement
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  // 狙っている間の増減の予告は、写しに残さない
  copy.querySelectorAll('.preview-tag').forEach((tag) => tag.remove())
  copy.classList.add('icon-toss')
  copy.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`
  document.body.append(copy)
  const from = centerOf(element)
  const x = goal.x - from.x
  const y = goal.y - from.y
  const remove = () => copy.remove()
  copy
    .animate(
      [
        { transform: 'none', opacity: 1, easing: 'ease-out' },
        { transform: 'scale(1.9)', opacity: 1, offset: 0.25, easing: 'ease-in' },
        { transform: `translate(${x * 0.55}px, ${y * 0.55 - rise}px) rotate(${spin * 0.55}deg) scale(1.7)`, opacity: 1, offset: 0.65 },
        { transform: `translate(${x}px, ${y}px) rotate(${spin}deg) scale(${end})`, opacity: 0.85 },
      ],
      { delay, duration, fill: 'both' },
    )
    .finished.then(remove, remove)
}

const markOf = (unit: string, mark: LootMark) => document.querySelector(`${unit} [data-mark="${mark}"]`)
const enemyAt = (index: number) => `[data-enemy="${index}"]`

/** 敵か自分の足元からアイコンをもぎ取り、手札へ引き寄せる */
export function snatchIcon(unit: 'player' | number, mark: LootMark) {
  const icon = markOf(unit === 'player' ? '.battle-player' : enemyAt(unit), mark)
  const hand = document.querySelector('.battle-hand')
  if (!icon || !hand || reducedMotion()) return
  toss(icon, centerOf(hand), { end: 2.4 })
}

/** 自分と敵の盾が、入れ替わりに飛んでいく */
export function crossShields(enemy: number) {
  const mine = markOf('.battle-player', 'block')
  const theirs = markOf(enemyAt(enemy), 'block')
  if (!mine || !theirs || reducedMotion()) return
  toss(mine, centerOf(theirs), { rise: 110 })
  toss(theirs, centerOf(mine), { rise: -30, spin: -360 })
}

/** 画面の数字に、大きなスタンプを叩きつける */
export function slamStamp(target: StampTarget, label: string) {
  const spot = spotElement(target)
  if (!spot || reducedMotion()) return
  const { x, y } = centerOf(spot)
  const stamp = document.createElement('div')
  stamp.className = 'stamp-slam'
  stamp.setAttribute('aria-hidden', 'true')
  stamp.textContent = label
  stamp.style.cssText = `left:${x}px;top:${y}px`
  document.body.append(stamp)
  const remove = () => stamp.remove()
  const at = (scale: number, turn: number) => `translate(-50%, -50%) rotate(${turn}deg) scale(${scale})`
  stamp
    .animate(
      [
        { transform: at(4.5, 14), opacity: 0, easing: 'cubic-bezier(0.6, 0, 1, 0.6)' },
        { transform: at(1, -13), opacity: 1, offset: 0.24 },
        { transform: at(1.16, -13), opacity: 1, offset: 0.34 },
        { transform: at(1, -13), opacity: 1, offset: 0.74 },
        { transform: at(1.08, -13), opacity: 0 },
      ],
      { duration: STAMP_MS, fill: 'both' },
    )
    .finished.then(remove, remove)
}

/** 右向きのハサミの、上の刃。下の刃は、これを上下に返して使う。かなめが (0, 0) */
const BLADE = `
  <path d="M-6-7 84 0-4 7z" fill="url(#slice-steel)" stroke="#27324a" stroke-width="2.500" stroke-linejoin="round"/>
  <path d="M2-3 70 0" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  <path d="M-4 0-26 13" stroke="#27324a" stroke-width="11" stroke-linecap="round"/>
  <path d="M-4 0-26 13" stroke="#aebbd0" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="-42" cy="20" rx="18" ry="13" transform="rotate(-24 -42 20)" fill="none" stroke="#27324a" stroke-width="11"/>
  <ellipse cx="-42" cy="20" rx="18" ry="13" transform="rotate(-24 -42 20)" fill="none" stroke="#c9d4e6" stroke-width="6"/>`

const overlay = (className: string, x: number, y: number) => {
  const element = document.createElement('div')
  element.className = className
  element.setAttribute('aria-hidden', 'true')
  element.style.cssText = `left:${x}px;top:${y}px`
  document.body.append(element)
  return element
}

/** 数字を銀のハサミで挟み、真っ二つに割る。大きく減るほど、ハサミも数字も大きい */
export function sliceNumber(target: StampTarget, from: number, to: number) {
  const spot = spotElement(target)
  if (!spot || reducedMotion()) return
  const { x: center, y } = centerOf(spot)
  const size = target.kind === 'hp' ? Math.min(2.4, 1.25 + (from - to) / 70, window.innerWidth / 190) : 1
  // 数字が画面の端で切れないようにする
  const margin = (`${from}`.length * 14 + 22) * size
  const x = Math.min(window.innerWidth - margin, Math.max(margin, center))
  const timing: KeyframeAnimationOptions = { duration: SLICE_MS, fill: 'both' }
  // 閉じきる瞬間を、音と知らせの文に合わせる
  const cut = FLY_MS / SLICE_MS

  const at = (dx: number, dy: number, turn: number, scale = size) => `translate(-50%, -50%) translate(${dx * size}px, ${dy * size}px) rotate(${turn}deg) scale(${scale})`
  // 横の切り口で、上と下に分ける
  for (const side of [-1, 1]) {
    const half = overlay('slice-half', x, y)
    half.textContent = `${from}`
    half.style.clipPath = side < 0 ? 'polygon(-20% -30%, 120% -30%, 120% 42%, -20% 58%)' : 'polygon(-20% 58%, 120% 42%, 120% 130%, -20% 130%)'
    removeAfter(
      half.animate(
        [
          { transform: at(0, 0, 0, size * 1.3), opacity: 0 },
          { transform: at(0, 0, 0), opacity: 1, offset: cut * 0.45 },
          { transform: at(0, 0, 0), opacity: 1, offset: cut, easing: 'cubic-bezier(0.1, 0.9, 0.3, 1)' },
          { transform: at(side * 16, side * 15, side * 9), opacity: 1, offset: 0.42 },
          { transform: at(side * 20, side * 18, side * 11), opacity: 1, offset: 0.72, easing: 'ease-in' },
          { transform: at(side * 30, side < 0 ? -22 : 62, side * 26), opacity: 0 },
        ],
        timing,
      ),
      half,
    )
  }

  const scissors = overlay('slice-scissors', x, y)
  scissors.innerHTML = `<svg viewBox="-72 -60 160 120"><defs><linearGradient id="slice-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#93a3bd"/></linearGradient></defs><g><g transform="scale(1 -1)">${BLADE}</g></g><g>${BLADE}</g><circle r="5" fill="#ffd76a" stroke="#27324a" stroke-width="2"/></svg>`
  const [upper, lower] = scissors.querySelectorAll(':scope > svg > g')
  for (const [blade, side] of [[upper, -1], [lower, 1]] as const) {
    const turn = (angle: number) => `rotate(${angle * side}deg)`
    blade.animate(
      [
        { transform: turn(34), easing: 'cubic-bezier(0.7, 0, 1, 0.5)', offset: 0 },
        { transform: turn(34), easing: 'cubic-bezier(0.8, 0, 1, 0.5)', offset: cut * 0.55 },
        { transform: turn(0), offset: cut, easing: 'ease-out' },
        { transform: turn(5), offset: cut + 0.08 },
        { transform: turn(0), offset: cut + 0.16 },
        { transform: turn(0) },
      ],
      timing,
    )
  }
  removeAfter(
    scissors.animate(
      [
        { transform: at(-70, 0, 0), opacity: 0, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' },
        { transform: at(-8, 0, 0), opacity: 1, offset: cut * 0.5 },
        { transform: at(4, 0, 0, size * 1.08), opacity: 1, offset: cut },
        // 割れた数字を隠さないよう、切ったらすぐ引き抜く
        { transform: at(-4, 0, 0), opacity: 1, offset: cut + 0.1, easing: 'ease-in' },
        { transform: at(-62, 0, -8), opacity: 0, offset: cut + 0.3 },
        { transform: at(-62, 0, -8), opacity: 0 },
      ],
      timing,
    ),
    scissors,
  )

  const line = overlay('slice-line', x, y)
  const wide = (length: number) => `translate(-50%, -50%) rotate(-4deg) scale(${length * size}, ${size})`
  removeAfter(
    line.animate(
      [
        { transform: wide(0), opacity: 1 },
        { transform: wide(0), opacity: 1, offset: cut * 0.92 },
        { transform: wide(1), opacity: 1, offset: cut + 0.05 },
        { transform: wide(1.2), opacity: 0, offset: cut + 0.24 },
        { transform: wide(1.2), opacity: 0 },
      ],
      timing,
    ),
    line,
  )
  scatter({ x, y }, '#e9f3ff', FLY_MS, { count: Math.round(14 * size), width: 60 * size, rise: 50 * size })
}

/** 画面の上のレリックを、次々に敵へ投げつける。1つ目が、数字の出る瞬間に届く */
export function hurlRelics(enemy: number) {
  const goal = document.querySelector(`${enemyAt(enemy)} [data-unit]`)
  if (!goal || reducedMotion()) return
  const at = centerOf(goal)
  document.querySelectorAll('.battle .relic-row .relic-icon').forEach((relic, i) => {
    const spread = ((i * 37) % 60) - 30
    toss(relic, { x: at.x + spread, y: at.y - spread }, { delay: Math.min(260, i * 24), duration: FLY_MS, spin: 540, rise: 10, end: 2 })
  })
}

/** 使い切りの山が、delay のあとに一瞬だけブルッと震える */
export function shudder(element: HTMLElement, delay: number) {
  if (reducedMotion()) return
  const steps = [0, -5, 5, -4, 4, -2, 2, 0]
  element.animate(
    steps.map((x) => ({ transform: `translateX(${x}px) rotate(${x * 1.6}deg)` })),
    { duration: STRAY_MS, delay },
  )
}
