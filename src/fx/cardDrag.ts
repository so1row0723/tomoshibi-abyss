/**
 * 手札のカードをつかんで動かす操作。マウスでも指でも同じように働く。
 * ブラウザのドラッグ機能は、動き出しが遅く指では使えないので、ポインターの動きから自分で判断する。
 */

import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { Point } from './curve'

/** つかんだ所からこれだけ上で放すと、カードを使う（px） */
export const LIFT_TO_PLAY = 56
/** これだけ動いたら、クリックではなくドラッグとみなす */
const SLOP = { mouse: 5, touch: 9 }

export const isDragging = (start: Point, now: Point, touch: boolean) =>
  Math.hypot(now.x - start.x, now.y - start.y) >= (touch ? SLOP.touch : SLOP.mouse)
export const isLifted = (start: Point, now: Point) => start.y - now.y >= LIFT_TO_PLAY

export interface DragState {
  uid: number
  /** 今放せば使われるか */
  armed: boolean
  /** カーソルの下にいる敵 */
  over?: number
}

const enemyAt = ({ x, y }: Point) => {
  const index = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-enemy]')?.dataset.enemy
  return index === undefined ? undefined : Number(index)
}

interface Handlers {
  onStart: (uid: number) => void
  onMove: (state: DragState) => void
  /** 放したか、やめたとき。やめたときは armed が false */
  onEnd: (state: DragState) => void
}

/** grab をカードの pointerdown に渡す。start と cursor は、つかんだ所と今のカーソルの場所 */
export function useCardDrag(handlers: Handlers) {
  const latest = useRef(handlers)
  useLayoutEffect(() => {
    latest.current = handlers
  })
  const start = useRef<Point>({ x: 0, y: 0 })
  const cursor = useRef<Point>({ x: 0, y: 0 })
  const release = useRef(() => {})
  useEffect(() => () => release.current(), [])

  const grab = useCallback((event: ReactPointerEvent, uid: number) => {
    if (event.button !== 0 || !event.isPrimary) return
    release.current()
    const { pointerId } = event
    const touch = event.pointerType !== 'mouse'
    start.current = cursor.current = { x: event.clientX, y: event.clientY }
    let dragging = false

    const finish = (played: boolean) => {
      release.current()
      if (!dragging) return
      // 放した場所のカードや敵を、クリックしたことにしない
      const swallow = (click: Event) => {
        click.stopPropagation()
        click.preventDefault()
      }
      window.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', swallow, true), 30)
      const armed = played && isLifted(start.current, cursor.current)
      latest.current.onEnd({ uid, armed, over: armed ? enemyAt(cursor.current) : undefined })
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      // 画面の外でボタンを放していた
      if (!touch && (e.buttons & 1) === 0) return finish(false)
      cursor.current = { x: e.clientX, y: e.clientY }
      if (!dragging) {
        if (!isDragging(start.current, cursor.current, touch)) return
        dragging = true
        latest.current.onStart(uid)
      }
      latest.current.onMove({ uid, armed: isLifted(start.current, cursor.current), over: enemyAt(cursor.current) })
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId || (!touch && e.button !== 0)) return
      cursor.current = { x: e.clientX, y: e.clientY }
      finish(true)
    }
    const cancel = (e: PointerEvent) => e.pointerId === pointerId && finish(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && finish(false)
    const menu = (e: Event) => {
      e.preventDefault()
      // 指の長押しでも呼ばれるので、やめるのは右クリックだけ
      if (!touch) finish(false)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    window.addEventListener('contextmenu', menu)
    release.current = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('contextmenu', menu)
      release.current = () => {}
    }
  }, [])

  return { grab, start, cursor }
}
