import { useEffect, useState } from 'react'
import type { Popup } from '../game/types'
import { hitAt, inputLockMs, isHurt } from './impact'
import { reducedMotion } from './timing'

/**
 * 主人公が被弾した瞬間に、画面全体を揺らす。強い攻撃ほど大きい。
 * 1つの親を動かすと、固定してある背景の位置が狂うので、層ごとに同じ動きをさせる。
 */
export function useScreenShake(popups: Popup[]) {
  useEffect(() => {
    if (reducedMotion()) return
    const layers = [...document.querySelectorAll('main, .sea-backdrop, .sky-backdrop, .torch')]
    const shakes = popups.flatMap((popup, i) => {
      if (!isHurt(popup)) return []
      const power = Math.min(24, 9 + popup.amount * 0.7)
      const steps = [[-1, 0.5, -0.5], [0.9, -0.6, 0.45], [-0.65, 0.4, -0.3], [0.4, -0.3, 0.2], [-0.2, 0.1, 0]]
      const frames = steps.map(([x, y, turn]) => ({
        transform: `translate(${x * power}px, ${y * power}px) rotate(${turn}deg)`,
      }))
      return layers.map((layer) =>
        layer.animate([...frames, {}], { delay: hitAt(popups, i), duration: 420, easing: 'ease-out' }),
      )
    })
    return () => shakes.forEach((shake) => shake.cancel())
  }, [popups])
}


/** 敵の攻撃が届き終わるまで true。popups は1手ごとに入れ替わるので、その手の分だけ待つ */
export function useInputLock(popups: Popup[]): boolean {
  const lockMs = inputLockMs(popups)
  const [settled, setSettled] = useState<Popup[] | null>(null)
  useEffect(() => {
    if (lockMs === 0) return
    const timer = setTimeout(() => setSettled(popups), lockMs)
    return () => clearTimeout(timer)
  }, [popups, lockMs])
  return lockMs > 0 && settled !== popups
}

