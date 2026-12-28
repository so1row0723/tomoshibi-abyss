import type { CSSProperties } from 'react'
import { bubbleCount, MAX_BUBBLES } from '../fx/impact'

/** 泡ごとの違い。黄金比でずらすと、何個だけ出しても横に偏らない */
const BUBBLES = Array.from({ length: MAX_BUBBLES }, (_, i) => {
  const time = 9 + ((i * 5) % 10)
  return {
    left: `${(i * 61.8 + 7) % 100}%`,
    '--size': `${8 + ((i * 7) % 5) * 5 + (i % 9 === 0 ? 14 : 0)}px`,
    '--time': `${time}s`,
    // 画面が出た瞬間から、途中の高さに散らばっているようにする
    '--start': `${-((i * 3.7) % time)}s`,
  } as CSSProperties
})

/** 大海原の戦闘と海図の背景。残りHPが多いほど、豊かに泡が立ち昇る */
export function SeaBackdrop({ hp, maxHp }: { hp: number; maxHp: number }) {
  const count = bubbleCount(hp, maxHp)
  return (
    <div aria-hidden className="sea sea-backdrop" data-bubbles={count}>
      {BUBBLES.map((style, i) => (
        // 減った分は、昇っている途中で溶けるように消える
        <span key={i} className={`bubble ${i < count ? '' : 'bubble-gone'}`} style={style}>
          <i />
        </span>
      ))}
    </div>
  )
}
