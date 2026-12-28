import { type CSSProperties, useRef, useState } from 'react'
import { ARM_NAME } from '../data/keywords'
import { hitAt } from '../fx/impact'
import { useUnitMotion } from '../fx/unitMotion'
import type { GhostArmState, Popup } from '../game/types'
import { HitEffects } from './HitEffects'
import { Tone } from './artParts'

/** つかみかかる指。付け根・関節・指先を結ぶ */
const FINGERS = [
  'M114 56 146 38 170 50',
  'M126 68 160 62 180 78',
  'M126 86 157 92 171 110',
  'M114 101 139 114 146 131',
]

/** 霧の中から伸びる、右を向いた巨大な幽霊の腕 */
function ArmArt() {
  return (
    <svg viewBox="0 0 176 156" className="w-full overflow-visible" aria-hidden>
      <Tone id="ga-body" c={['#f4feff', '#9fe6ff', '#4a9fd8']} />
      <linearGradient id="ga-fade" x1="0" y1="1" x2="0.7" y2="0.2">
        <stop stopColor="#5cb4e8" stopOpacity="0.05" />
        <stop offset="0.45" stopColor="#8fdcff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#e9fcff" />
      </linearGradient>
      <radialGradient id="ga-aura">
        <stop stopColor="#8fe6ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#8fe6ff" stopOpacity="0" />
      </radialGradient>
      <ellipse className="art-glow" cx="98" cy="82" rx="88" ry="78" fill="url(#ga-aura)" />
      {/* 足元の霧 */}
      <g fill="none" stroke="#bdf2ff" strokeLinecap="round" opacity=".65">
        <path className="art-wave" d="M4 146c14-10 26 6 42-3s22-3 30 1" strokeWidth="6" />
        <path className="art-wave art-late" d="M0 130c10-8 18 2 28-4" strokeWidth="5" />
      </g>
      <g opacity=".88">
        {/* 前腕。霧に溶けて、先が千切れている */}
        <path
          d="M10 150C8 120 34 86 74 66L98 104C74 112 58 126 50 150L40 140 32 152 22 142z"
          fill="url(#ga-fade)"
          stroke="#1c5a86"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M30 124C40 104 56 90 74 82M50 128c6-9 14-15 24-19" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        {/* 奥の指から順に重ねる */}
        {FINGERS.map((d) => (
          <g key={d} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke="#1c5a86" strokeWidth="23" />
            <path d={d} stroke="#a9eaff" strokeWidth="17" />
            <path d={d} stroke="#fff" strokeWidth="4.500" opacity=".75" transform="translate(-2 -4)" />
          </g>
        ))}
        <path
          d="M70 74C74 48 102 38 124 48 144 58 148 84 136 102 124 118 98 118 84 106 74 98 68 88 70 74z"
          fill="url(#ga-body)"
          stroke="#1c5a86"
          strokeWidth="3"
        />
        <g fill="none" strokeLinecap="round">
          <path d="M90 64 86 36 108 16" stroke="#1c5a86" strokeWidth="23" />
          <path d="M90 64 86 36 108 16" stroke="#c4f3ff" strokeWidth="17" />
          <path d="M83 54 81 36 98 19" stroke="#fff" strokeWidth="4.500" opacity=".8" />
          <path d="M98 74c10-6 22-5 30 2M96 90c8 6 20 7 28 2" stroke="#2f7fb0" strokeWidth="3" opacity=".7" />
        </g>
        {/* 手の甲に宿る、呪いの灯 */}
        <path className="art-spark" d="M108 66c6 8 10 12 10 19a10 10 0 0 1-20 0c0-7 6-9 10-19z" fill="#5cf5d8" stroke="#0f6b70" strokeWidth="2.500" />
        {/* 千切れた鎖の付いた手枷 */}
        <path d="M58 72 72 60 98 100 82 112z" fill="#2b3a5c" stroke="#0a1428" strokeWidth="3" strokeLinejoin="round" />
        <path d="M66 74 84 102" stroke="#8fb4ff" strokeWidth="3" strokeLinecap="round" />
        <g className="art-swing" style={{ transformOrigin: '84px 110px' }} fill="none" stroke="#5c719e" strokeWidth="4">
          <ellipse cx="86" cy="118" rx="5" ry="7" />
          <ellipse cx="88" cy="130" rx="5" ry="7" />
        </g>
      </g>
    </svg>
  )
}

interface Props {
  arm: GhostArmState
  /** 指しているカードを使ったあとの姿 */
  after?: GhostArmState | null
  popups: Popup[]
}

/** プレイヤーの前に立ち、攻撃を引き受ける相棒。倒れると霧になり、召喚で戻る */
export function GhostArm({ arm, after, popups }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useUnitMotion(ref, popups, 'arm')
  const down = arm.hp <= 0
  // とどめの数字が出てから霧散する。次のカードを使っても、その時刻は変えない
  const [goneAt, setGoneAt] = useState<number | null>(null)
  if (!down && goneAt !== null) setGoneAt(null)
  if (down && goneAt === null) setGoneAt(hitAt(popups, Math.max(0, popups.findLastIndex(({ unit }) => unit === 'arm'))) + 90)

  const next = after ?? arm
  const changed = next.hp !== arm.hp || next.maxHp !== arm.maxHp
  const rate = (hp: number) => `${(hp / arm.maxHp) * 100}%`
  return (
    <div
      className="ghost-arm"
      data-unit="arm"
      data-down={down || undefined}
      // 巨人化で最大HPが増えるほど、大きく描く
      style={{ '--big': 1 + Math.min(0.45, ((arm.maxHp - 15) / 10) * 0.15) } as CSSProperties}
    >
      <div
        role="img"
        aria-label={`${ARM_NAME} HP ${arm.hp} / ${arm.maxHp}`}
        title={`${ARM_NAME}。敵の攻撃を、残りHPの分だけ先に引き受ける`}
        className="arm-hp"
      >
        <span className="arm-hp-bar">
          <span className="arm-hp-lost" style={{ width: rate(arm.hp) }} />
          <span className="arm-hp-fill" style={{ width: rate(Math.min(arm.hp, next.hp)) }} />
        </span>
        <span className="arm-hp-value crisp tabular-nums">
          {changed ? (
            <>
              {arm.hp}→<span className="text-[#ffe27a]">{next.hp}</span>
              {next.maxHp !== arm.maxHp && <small>/{next.maxHp}</small>}
            </>
          ) : down ? (
            '霧散'
          ) : (
            `${arm.hp}/${arm.maxHp}`
          )}
        </span>
      </div>
      <div ref={ref} data-pose="idle">
        <div className={down ? 'arm-vanish' : 'arm-rise'} style={{ animationDelay: `${goneAt ?? 0}ms` }}>
          <div className="arm-idle">
            <ArmArt />
          </div>
        </div>
      </div>
      <HitEffects popups={popups} unit="arm" />
    </div>
  )
}
