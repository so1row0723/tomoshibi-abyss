import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useRef } from 'react'
import { ROLES } from '../data/roles'
import { sfx } from '../fx/sound'
import type { RoleId } from '../game/types'
import { HeroArt } from './HeroArt'

/** この時間までは、押しても早送りにしない（枠を連打した勢いで飛ばさないため） */
const SKIP_AFTER = 1200

const BOLTS = [
  'M18 0 24 21 15 24 27 52 20 54 34 100',
  'M82 0 73 18 84 24 70 49 79 53 64 100',
  'M50 0 44 14 55 20 41 38 53 43 47 66',
  'M0 30 12 36 9 44 26 50 23 58 40 63',
  'M100 26 88 35 92 42 76 47 80 56 62 60',
]

/** 左右から流れ込む煙。横の位置・高さ・大きさ・流れる向き */
const SMOKE = [
  [2, 88, 46, 1],
  [24, 96, 40, 1],
  [48, 100, 52, -1],
  [74, 95, 42, -1],
  [97, 86, 48, -1],
  [8, 55, 30, 1],
  [92, 50, 32, -1],
] as const

interface Props {
  role: RoleId
  /** ロゴの下に添える、ひとこと */
  children?: ReactNode
  onDone: () => void
}

/** 隠し役職の乱入。暗転と稲妻 → 煙の中から登場 → 吹き出し → 参戦のロゴとボタン。時刻は secret.css */
export function SecretCutIn({ role, children, onDone }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const openedAt = useRef(0)
  const { name, secret } = ROLES[role]

  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal()
    openedAt.current = performance.now()
    const timer = setTimeout(() => sfx.intrude(), 0)
    return () => clearTimeout(timer)
  }, [])

  /** 途中で押したら、最後の場面まで進める */
  const hurry = () => {
    if (performance.now() - openedAt.current < SKIP_AFTER) return
    for (const animation of ref.current!.getAnimations({ subtree: true })) {
      if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish()
    }
  }

  return (
    <dialog
      ref={ref}
      aria-label={`隠し役職「${name}」が参戦`}
      onClick={hurry}
      onCancel={(event) => {
        event.preventDefault()
        hurry()
      }}
      onClose={onDone}
      className="cut-in"
    >
      <div aria-hidden className="cut-in-back">
        {SMOKE.map(([x, y, size, way], i) => (
          <span
            key={i}
            className="cut-in-smoke"
            style={{ left: `${x}%`, top: `${y}%`, '--size': `${size}vmax`, '--way': way, '--lag': `${i * 0.09}s` } as CSSProperties}
          />
        ))}
        <span className="cut-in-flash" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="cut-in-bolts">
          {BOLTS.map((d, i) => (
            <g key={d} style={{ '--lag': `${[0, 0.3, 0.72, 0.36, 0.78][i]}s` } as CSSProperties}>
              <path d={d} className="cut-in-bolt-glow" />
              <path d={d} className="cut-in-bolt" />
            </g>
          ))}
        </svg>
      </div>
      <div className="cut-in-stage">
        <p className="cut-in-bubble">{secret!.line}</p>
        <div className="cut-in-hero">
          <HeroArt role={role} className="cut-in-art" />
        </div>
        <h2
          className="cut-in-logo"
          onAnimationStart={(event) => {
            if (event.target !== event.currentTarget) return
            sfx.fanfare(true)
            sfx.sparkle(0.35)
          }}
        >
          <span className="cut-in-small">
            <span className="cut-in-emoji">🎉</span> <span className="cut-in-gold">隠し役職</span>
          </span>
          <span className="cut-in-name">『{name}』</span>
          <span className="cut-in-gold">が参戦！！</span>
        </h2>
        <div className="cut-in-foot" onAnimationEnd={(event) => event.currentTarget.querySelector('button')!.focus()}>
          {children}
          <button
            onClick={(event: MouseEvent) => {
              event.stopPropagation()
              ref.current!.close()
            }}
            className="cursor-pointer rounded-md bg-lamp px-8 py-3 text-lg font-bold text-abyss transition hover:bg-foam active:scale-[0.98]"
          >
            ホームへ戻る
          </button>
        </div>
      </div>
    </dialog>
  )
}
