import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  id: string
  anchor: RefObject<HTMLElement | null>
  /** 横に出すか、上に出すか。場所がなければ自動で別の側へ回る */
  side?: 'above' | 'beside'
  children: ReactNode
}

/** 画面の端との間 */
const EDGE = 8
/** 横に出すときは、浮き上がって広がったカードに重ならないよう離す */
const GAP = { above: 8, beside: 26 }

/** 下端に沈めた手札で、両どなりのカードの上の玉と、左のエナジーの予告まで避ける高さ */
const ABOVE_HAND = 28

const clamp = (value: number, max: number) => Math.max(EDGE, Math.min(value, max))

function place(bubble: HTMLElement, anchor: HTMLElement, side: 'above' | 'beside') {
  const at = anchor.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height, style } = bubble
  const maxLeft = document.documentElement.clientWidth - width - EDGE
  const maxTop = window.innerHeight - height - EDGE
  const right = at.right + GAP.beside
  const left = at.left - GAP.beside - width
  // 下端に沈めた手札では、両どなりのカードを隠さないよう、外側の一段上に出す
  if (side === 'beside' && at.bottom > window.innerHeight) {
    const outer = at.left + at.width / 2 < window.innerWidth / 2 - 1 ? left : right
    if (outer >= EDGE && outer <= maxLeft) {
      style.left = `${outer}px`
      // 上に立つキャラクターのHPまでは隠さない
      const limit = anchor.closest('.battle-hand')?.getBoundingClientRect().top ?? 0
      style.top = `${clamp(Math.max(at.top - ABOVE_HAND - height, limit), maxTop)}px`
      return
    }
  }
  if (side === 'beside' && (right <= maxLeft || left >= EDGE)) {
    style.left = `${right <= maxLeft ? right : left}px`
    style.top = `${clamp(at.top, maxTop)}px`
    return
  }
  const above = at.top - height - GAP.above
  style.left = `${clamp(at.left + at.width / 2 - width / 2, maxLeft)}px`
  style.top = `${clamp(above >= EDGE ? above : at.bottom + GAP.above, maxTop)}px`
}

/**
 * 説明の吹き出し。popover にしてブラウザの最前面に出すので、
 * 固定したバーや、開いている図鑑の裏にも隠れない。操作の邪魔をしないよう、触れても素通りする。
 */
export function Floating({ id, anchor, side = 'above', children }: Props) {
  const bubble = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = bubble.current!
    if (element.showPopover && !element.matches(':popover-open')) element.showPopover()
    if (anchor.current) place(element, anchor.current, side)
  })
  useEffect(() => {
    const follow = () => anchor.current && bubble.current && place(bubble.current, anchor.current, side)
    // 手札のカードは動いている途中かもしれないので、止まってから場所を決め直す。山札から飛んでくる間は出さない
    const moving = anchor.current?.closest('.hand-card')?.getAnimations() ?? []
    if (moving.length > 0) {
      const element = bubble.current!
      if (moving.some((animation) => !(animation instanceof CSSTransition))) element.style.visibility = 'hidden'
      Promise.allSettled(moving.map((animation) => animation.finished)).then(() => {
        element.style.visibility = ''
        follow()
      })
    }
    window.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow, true)
      window.removeEventListener('resize', follow)
    }
  }, [anchor, side])

  return createPortal(
    <div ref={bubble} id={id} role="tooltip" popover="manual" className="floating">
      {children}
    </div>,
    document.body,
  )
}
