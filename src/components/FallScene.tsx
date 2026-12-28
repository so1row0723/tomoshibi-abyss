import type { CSSProperties } from 'react'
import { DEFEAT_FADE_MS, DEFEAT_MS } from '../fx/timing'
import type { BaseWorld } from '../game/types'

const PARTICLES: Record<BaseWorld, { count: number; style: (i: number) => object }> = {
  // 画面の下から激しく湧く泡
  ocean: {
    count: 110,
    style: (i) => ({
      left: `${(i * 61.8) % 100}%`,
      '--size': `${12 + ((i * 7) % 9) * 6}px`,
      '--after': `${(i * 37) % 1000}ms`,
      '--sway': `${((i % 5) - 2) * 14}px`,
    }),
  },
  // 崩れるように舞い上がる砂埃
  dungeon: {
    count: 34,
    style: (i) => ({
      left: `${(i * 61.8) % 100}%`,
      '--size': `${5 + ((i * 7) % 6) * 5}px`,
      '--after': `${(i * 53) % 700}ms`,
      '--sway': `${((i % 7) - 3) * 40}px`,
      '--rise': `${-(18 + ((i * 11) % 50))}vh`,
    }),
  },
  // 横殴りの砂嵐
  wasteland: {
    count: 60,
    style: (i) => ({
      top: `${(i * 61.8) % 100}%`,
      '--size': `${50 + ((i * 7) % 6) * 34}px`,
      '--after': `${(i * 37) % 900}ms`,
      '--sway': `${((i % 7) - 3) * 24}px`,
    }),
  },
  // 主人公から四方へ散っていく光
  fantasy: {
    count: 80,
    style: (i) => {
      const angle = i * 2.4
      const reach = 22 + ((i * 13) % 45)
      return {
        '--x': `${Math.cos(angle) * reach}vmax`,
        '--y': `${Math.sin(angle) * reach - 14}vmax`,
        '--size': `${12 + ((i * 7) % 5) * 7}px`,
        '--after': `${(i * 29) % 600}ms`,
      }
    },
  },
}

/**
 * 主人公が倒れたときの演出。in は戦闘画面の上で delay ミリ秒後（とどめが届いた瞬間）に始まり、
 * out は結果の画面で幕が引いていくとき。in の間は、画面全体を覆って操作を受け付けない。
 */
export function FallScene({ world, phase, delay = 0 }: { world: BaseWorld; phase: 'in' | 'out'; delay?: number }) {
  const { count, style } = PARTICLES[world]
  const timing = { '--at': `${delay}ms`, '--fall': `${DEFEAT_MS}ms`, '--fade': `${DEFEAT_FADE_MS}ms` } as CSSProperties
  return (
    <div aria-hidden className={`fall fall-${phase} fall-${world}`} style={timing}>
      <div className="fall-shade" />
      {phase === 'in' && (
        <>
          {world === 'dungeon' && [0, 1, 2].map((i) => <span key={i} className={`fall-slash fall-slash-${i}`} />)}
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className="fall-particle" style={style(i) as CSSProperties} />
          ))}
        </>
      )}
    </div>
  )
}
