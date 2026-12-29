import { useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'

/** カーソルが、ボタンのふちからこの距離（ピクセル）に入ると逃げる */
const SCARE = 55
/** 逃げ回るのは、窓の上からこの高さまで。遊ぶ所にはかぶせない */
const ROAM = 175

/** 「絶対押すなボタン」で遊んでいる間の、閉じるボタン。近づくと必ず逃げる。キー操作でだけ押せる */
export function RunawayClose({ onClose }: { onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const [shift, setShift] = useState({ x: 0, y: 0 })
  const flee = (px: number, py: number) => {
    const { offsetLeft, offsetTop, offsetWidth: w, offsetHeight: h, offsetParent } = button.current!
    const box = offsetParent!.getBoundingClientRect()
    const far = ({ x, y }: { x: number; y: number }) => Math.hypot(box.left + x + w / 2 - px, box.top + y + h / 2 - py)
    const spots = Array.from({ length: 12 }, () => ({ x: 10 + Math.random() * (box.width - w - 32), y: 10 + Math.random() * (ROAM - h) }))
    // 遠い順に3つから選び、行き先を読まれないようにする
    const { x, y } = spots.sort((a, b) => far(b) - far(a))[Math.floor(Math.random() * 3)]
    sfx.miss(0)
    setShift({ x: x - offsetLeft, y: y - offsetTop })
  }
  useEffect(() => {
    const move = ({ clientX: x, clientY: y }: PointerEvent) => {
      const { left, right, top, bottom } = button.current!.getBoundingClientRect()
      if (Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) < SCARE) flee(x, y)
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <button
      ref={button}
      type="button"
      className="runaway-close"
      style={{ translate: `${shift.x}px ${shift.y}px` }}
      // キーで押したときの detail は 0。マウスや指なら、追いつかれても逃げる
      onClick={(event) => (event.detail === 0 ? onClose() : flee(event.clientX, event.clientY))}
    >
      × 閉じる
    </button>
  )
}
