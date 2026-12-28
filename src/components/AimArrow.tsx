import { useEffect, useRef } from 'react'
import { type Point, bezier } from '../fx/curve'
import { reducedMotion } from '../fx/timing'

const LINKS = 15
/** 1秒あたり、矢じり1つ分が何回流れるか */
const FLOW = 1.6

const middle = (box: DOMRect): Point => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 })

/** 弓なりの制御点2つと先端。half は足元のHPバーの幅の半分 */
function bow(from: Point, foe: DOMRect, half: number): Point[] {
  const center = middle(foe)
  let side = center.x >= from.x ? 1 : -1
  if (from.y < center.y + foe.height * 0.25) {
    // カードを敵のそばまで運んだときは、カードの上を通らない短い弧にする
    const tip = { x: center.x - side * foe.width * 0.08, y: center.y - foe.height * 0.12 }
    const top = Math.min(from.y, tip.y) - 34
    return [{ x: from.x + (tip.x - from.x) * 0.15, y: top }, { x: from.x + (tip.x - from.x) * 0.8, y: top }, tip]
  }
  if (Math.abs(center.x - from.x) < half * 1.3) {
    // カードの真上に敵がいるときは、HPの数字を隠さないように、画面の空いている側から回り込む
    if (center.x - side * half * 1.7 < 0 || center.x - side * half * 1.7 > window.innerWidth) side = -side
    const x = center.x - side * half * 1.75
    return [{ x, y: from.y - (from.y - center.y) * 0.2 }, { x, y: center.y - 10 }, { x: center.x - side * foe.width * 0.36, y: center.y }]
  }
  // 絵を隠さないように、カードのある側の手前で止める
  const tip = { x: center.x - side * foe.width * 0.3, y: center.y }
  const dx = tip.x - from.x
  const lift = Math.min(75, Math.abs(dx) * 0.35)
  return [{ x: from.x, y: tip.y + (from.y - tip.y) * 0.25 - lift }, { x: from.x + dx * 0.5, y: tip.y - lift }, tip]
}

/**
 * 構えている攻撃カードから、狙っている敵へ伸びる赤い矢印。
 * 敵もカードも動くので、毎フレーム位置を測り、先端はばねのように追いかけさせる。
 */
export function AimArrow({ uid, target }: { uid: number; target: number }) {
  const root = useRef<SVGSVGElement>(null)
  const goal = useRef(target)
  useEffect(() => {
    goal.current = target
  }, [target])

  useEffect(() => {
    const svg = root.current!
    const [spine, glow] = svg.querySelectorAll('path')
    const links = [...svg.querySelectorAll<SVGPathElement>('.aim-link')]
    const head = svg.querySelector<SVGPathElement>('.aim-head')!
    const still = reducedMotion()
    let bend: Point[] | null = null
    let last = performance.now()
    let frame = 0

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      // 数字を隠さないように、必要エナジーの玉のすぐ上から出す
      const card = document.querySelector(`[data-uid="${uid}"] .card-cost`)
      const foe = document.querySelector(`[data-unit="${goal.current}"]`)
      if (!card || !foe) return
      const cardBox = card.getBoundingClientRect()
      const status = foe.parentElement!.querySelector('.unit-status')
      const from = { x: cardBox.left + cardBox.width / 2, y: cardBox.top - 6 }
      const goalBend = bow(from, foe.getBoundingClientRect(), (status?.getBoundingClientRect().width ?? 160) / 2)
      bend ??= still ? goalBend : [from, from, from]
      const pull = still ? 1 : 1 - Math.exp(-Math.min(100, now - last) / 55)
      bend = bend.map((now, i) => ({ x: now.x + (goalBend[i].x - now.x) * pull, y: now.y + (goalBend[i].y - now.y) * pull }))
      // 引っぱって敵に近づき、矢印が短くなったら、矢じりも小さくする
      const size = Math.min(1, Math.max(0.45, Math.hypot(bend[2].x - from.x, bend[2].y - from.y) / 240))
      const flow = still ? 0 : ((now / 1000) * FLOW) % 1
      last = now

      const curve = [from, ...bend]
      const [a, b, c, d] = curve
      const line = `M${a.x} ${a.y}C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`
      spine.setAttribute('d', line)
      glow.setAttribute('d', line)
      const put = (shape: SVGPathElement, t: number, size: number) => {
        const { x, y, angle } = bezier(curve, t)
        shape.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${size})`)
      }
      links.forEach((link, i) => {
        const t = ((i + flow) / LINKS) * 0.94
        put(link, t, (0.95 + t * 0.75) * size)
        link.style.opacity = `${Math.min(1, t * 8)}`
      })
      put(head, 1, 1.25 * Math.max(0.7, size))
      svg.style.visibility = 'visible'
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [uid])

  return (
    <svg ref={root} aria-hidden className="aim-arrow" style={{ visibility: 'hidden' }}>
      <path className="aim-spine" />
      <path className="aim-glow" />
      {Array.from({ length: LINKS }, (_, i) => (
        <path key={i} className="aim-link" d="M-9-9 6 0-9 9-4 0z" />
      ))}
      <path className="aim-head" d="M-18-20 20 0-18 20-8 0z" />
    </svg>
  )
}
