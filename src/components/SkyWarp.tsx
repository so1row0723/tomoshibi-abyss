import type { CSSProperties } from 'react'
import { ASCEND_FADE_MS, ASCEND_MS } from '../fx/timing'

const SPARKS = Array.from({ length: 22 }, (_, i) => i)

/**
 * 天空の神殿への転移。in は地図の上で光が満ちていくとき、out はボス戦の画面で光が引いていくとき。
 * dark なら、奈落の底の玉座へ引き込まれる色になる。
 * まぶしさで気分が悪くならないよう、点滅はさせず、一度だけ白くする。
 */
export function SkyWarp({ phase, text, dark = false }: { phase: 'in' | 'out'; text: string; dark?: boolean }) {
  return (
    <div
      className={`sky-warp sky-warp-${phase} ${dark ? 'sky-warp-dark' : ''}`}
      style={{ '--ascend': `${ASCEND_MS}ms`, '--fade': `${ASCEND_FADE_MS}ms` } as CSSProperties}
    >
      <span aria-hidden className="sky-warp-rays" />
      {SPARKS.map((i) => (
        <i
          key={i}
          aria-hidden
          className="sky-warp-spark"
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.13) % 0.9}s`, scale: `${0.6 + (i % 4) * 0.35}` }}
        />
      ))}
      <p role="status" className="sky-warp-text font-display">
        {text}
      </p>
    </div>
  )
}
