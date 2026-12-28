/** 引っぱっているカードを、カーソルや指に付いてこさせる */

import { type RefObject, useLayoutEffect } from 'react'
import type { Point } from './curve'
import { reducedMotion } from './timing'

/** 戦場まで運んだときの大きさ。敵を選ぶ攻撃カードは、敵を隠さないように小さくする */
const SMALL = 0.62
const MEDIUM = 0.85
/** 戦場では、カーソルの下の敵を隠さないように、カードの右端をこれだけ左へ離す */
const ASIDE = 44

/**
 * カーソルに対する、カードの中心と大きさ。手札の近くではつかんだ所のまま。
 * aiming（敵を選ぶカード）は、上へ運ぶほど小さくなって、カーソルの左どなりへ寄る。
 */
export function carryPose(cursor: Point, grip: { at: Point; center: Point; scale: number }, width: number, aiming = true) {
  const k = Math.min(1, Math.max(0, (grip.at.y - cursor.y - 40) / 180))
  const mix = (a: number, b: number) => a + (b - a) * k
  const [dx, dy] = [grip.center.x - grip.at.x, grip.center.y - grip.at.y]
  const scale = mix(grip.scale, aiming ? SMALL : MEDIUM)
  if (!aiming) return { x: cursor.x + (dx * scale) / grip.scale, y: cursor.y + (dy * scale) / grip.scale, scale }
  return { x: cursor.x + mix(dx, -(width * SMALL) / 2 - ASIDE), y: cursor.y + mix(dy, 0), scale }
}

/** スマホの手札は横に送れる枠の中にあり、はみ出すと切れる。送った位置を保ったまま、枠を外す */
function uncover(hand: HTMLElement) {
  const frame = hand.parentElement!
  if (getComputedStyle(frame).overflowX !== 'auto') return () => {}
  const sent = frame.scrollLeft
  frame.style.overflow = 'visible'
  hand.style.translate = `${-sent}px 0`
  return () => {
    frame.style.overflow = hand.style.translate = ''
    frame.scrollLeft = sent
  }
}

/** uid が null の間は何もしない。start はつかんだ所、cursor は今の場所 */
export function useCardFollow(
  hand: RefObject<HTMLElement | null>,
  uid: number | null,
  aiming: boolean,
  start: RefObject<Point>,
  cursor: RefObject<Point>,
) {
  useLayoutEffect(() => {
    const card = uid === null ? null : hand.current?.querySelector<HTMLElement>(`[data-uid="${uid}"] .card`)
    const lift = card?.querySelector<HTMLElement>('.card-lift')
    if (!card || !lift) return

    const cover = uncover(hand.current!)
    const box = lift.getBoundingClientRect()
    const { a, b } = new DOMMatrix(getComputedStyle(lift).transform)
    const now = { x: box.left + box.width / 2, y: box.top + box.height / 2, scale: Math.hypot(a, b), turn: 0 }
    const grip = { at: start.current, center: { x: now.x, y: now.y }, scale: now.scale }
    const still = reducedMotion()
    let last = performance.now()
    let frame = 0

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw)
      const goal = carryPose(cursor.current, grip, card.offsetWidth, aiming)
      const pull = still ? 1 : 1 - Math.exp(-Math.min(100, Math.max(0, time - last)) / 30)
      last = time
      const lag = goal.x - now.x
      now.x += lag * pull
      now.y += (goal.y - now.y) * pull
      now.scale += (goal.scale - now.scale) * pull
      // 横へ振ると、遅れた分だけ傾く
      now.turn += ((still ? 0 : Math.max(-14, Math.min(14, lag * 0.12))) - now.turn) * pull

      // 手札の中での元の場所から測り直す。.card-lift は下端の真ん中を軸に動く
      const home = card.getBoundingClientRect()
      const half = home.height / 2
      const angle = (now.turn * Math.PI) / 180
      const x = now.x - (home.left + home.width / 2) - Math.sin(angle) * half * now.scale
      const y = now.y - (home.top + home.height) + Math.cos(angle) * half * now.scale
      lift.style.transition = 'none'
      // カーソルの下の敵が分かるようにする
      lift.style.pointerEvents = 'none'
      lift.style.transform = `translate(${x}px, ${y}px) rotate(${now.turn}deg) scale(${now.scale})`
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      // 使わなかったカードは、手札の動き（hand-motion.css）で元の場所へ戻る
      lift.style.transition = lift.style.pointerEvents = lift.style.transform = ''
      cover()
    }
  }, [hand, uid, aiming, start, cursor])
}
