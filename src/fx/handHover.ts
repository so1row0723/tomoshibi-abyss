/**
 * 手札のうち、カーソルが指しているカードを決める。
 * カードは触れると動くので、動いているカードの当たり判定で選ぶと、せり上がりと押しのけが食い違う。
 * そこで、動かない元の並びとカーソルの位置だけから、いつも1枚に決める。
 */

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CardInstance } from '../game/types'

/** 押しのけも、せり上がりもしていないときの並び */
export interface HandLayout {
  /** 左から順に、カードの左端 */
  lefts: number[]
  width: number
  /** せり上がったカードの上端、普段のカードの上端、下端 */
  raisedTop: number
  restTop: number
  bottom: number
}

/** 境目を行き来しても切り替わり続けないよう、選んでいるカードの範囲を左右に広げる */
const KEEP = 14
/** せり上がったカードの幅の半分（拡大した分も含む） */
const RAISED_HALF = 0.6

/** 指しているカードの番号。なければ -1。at は今選んでいるカード */
export function pickCard({ lefts, width, raisedTop, restTop, bottom }: HandLayout, x: number, y: number, at: number): number {
  if (y < raisedTop || y > bottom) return -1
  // 普段のカードより上には、せり上がったカードしかない
  if (y < restTop) return at >= 0 && Math.abs(x - lefts[at] - width / 2) <= width * RAISED_HALF ? at : -1
  // 右のカードが上に重なるので、見えているのは次のカードの左端まで
  const end = (i: number) => (i + 1 < lefts.length ? lefts[i + 1] : lefts[i] + width)
  if (at >= 0 && x >= lefts[at] - KEEP && x < end(at) + KEEP) return at
  return lefts.findIndex((left, i) => x >= left && x < end(i))
}

/** transform や translate の影響を受けない offset から、元の並びを測る */
function measure(cards: HTMLElement[]): HandLayout {
  const base = cards[0].offsetParent as HTMLElement
  const box = base.getBoundingClientRect()
  const top = box.top + cards[0].offsetTop
  return {
    lefts: cards.map((card) => box.left - base.scrollLeft + card.offsetLeft),
    width: cards[0].offsetWidth,
    raisedTop: Math.min(top, cards[0].closest('.battle-hand')!.getBoundingClientRect().top),
    restTop: top,
    bottom: top + cards[0].offsetHeight,
  }
}

/** マウスが指しているカードの uid と、選択を外す関数 */
export function useHandHover(ref: RefObject<HTMLElement | null>, hand: CardInstance[]) {
  const [uid, setUid] = useState<number | null>(null)
  const mouse = useRef<{ x: number; y: number } | null>(null)

  const update = useCallback(() => {
    const cards = [...(ref.current?.querySelectorAll<HTMLElement>('.hand-card') ?? [])]
    const at = mouse.current
    // setUid の中身は、手札が消えたあとに実行されることがある。測るのは必ずここで済ませる
    const layout = at && cards[0]?.offsetParent ? measure(cards) : null
    const uids = cards.map((card) => Number(card.dataset.uid))
    setUid((now) => {
      if (!at || !layout) return null
      const picked = pickCard(layout, at.x, at.y, now === null ? -1 : uids.indexOf(now))
      return picked < 0 ? null : uids[picked]
    })
  }, [ref])
  const clear = useCallback(() => {
    mouse.current = null
    setUid(null)
  }, [])

  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const over = event.target instanceof Element ? event.target : null
      // 上に開いた図鑑などの操作には反応しない
      const free = over?.closest('.battle') && !over.closest('dialog, [role="dialog"]')
      mouse.current = free ? { x: event.clientX, y: event.clientY } : null
      update()
    }
    const root = document.documentElement
    window.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', clear)
    return () => {
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', clear)
    }
  }, [update, clear])

  // カードを使ったり引いたりして並びが変わったら、止まったままのカーソルの下を選び直す
  useLayoutEffect(update, [update, hand])

  return [uid, clear] as const
}
