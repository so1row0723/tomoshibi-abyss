import type { CSSProperties } from 'react'
import { SOUL_BURST_MS } from '../fx/timing'
import { SOUL_MAX } from '../game/soul'
import type { SoulDef } from '../game/types'
import { RangerArt } from './RangerArt'
import { ShedCoat, TrueGreenArt } from './TrueGreenArt'
import { Tooltip } from './Tooltip'

interface GaugeProps {
  soul: number
  def: SoulDef
  /** 今すぐ放てる */
  ready: boolean
  onUnleash: () => void
}

/** 主人公のそばに出す「ヒーロー魂」。100%になると、超必殺技のボタンに変わる */
export function SoulGauge({ soul, def, ready, onUnleash }: GaugeProps) {
  if (soul >= SOUL_MAX) {
    return (
      <div className="soul-gauge">
        <button type="button" disabled={!ready} onClick={onUnleash} title="エナジーを使わずに、超必殺技を放つ" className="soul-button">
          <span className="inline-block">⚡ 変身・</span>
          <span className="inline-block">必殺技発動！</span>
        </button>
      </div>
    )
  }
  return (
    <div className="soul-gauge">
      <Tooltip
        title="ヒーロー魂"
        text={`カードを1枚使うたびに+${def.perCard}%、専用カードならさらに+${def.ownCard}%。敵の攻撃でHPが減ると、1につき+${def.perHp}%。戦闘が終わっても残り、100%で超必殺技を放てる。`}
        className="block w-full"
      >
        <span className="soul-label crisp">⚡ ヒーロー魂</span>
        <span role="meter" aria-label="ヒーロー魂" aria-valuemin={0} aria-valuemax={SOUL_MAX} aria-valuenow={soul} className="soul-bar">
          <span className="soul-fill" style={{ width: `${soul}%` }} />
          <span key={soul} className="soul-value crisp animate-bump">
            {soul}%
          </span>
        </span>
      </Tooltip>
    </div>
  )
}

/** 画面を斜めに切り裂く光。[縦の位置, 太さ, 遅れ, 金色か] */
const SLASHES = [
  [46, 9, 0, false],
  [30, 3.500, 70, true],
  [64, 5, 130, true],
  [16, 2, 170, false],
  [80, 2.500, 200, false],
] as const

/**
 * 超必殺技の変身カットイン。文字は出さない。暗転 → 斜めの閃光 → 上着を脱ぎ捨てる影 → 本気の姿 → 爆発。
 * 時刻は soul.css。終わる時刻は fx/timing.ts の SOUL_BURST_MS
 */
export function SoulCutIn() {
  return (
    <div aria-hidden className="soul-cut" style={{ '--burst': `${SOUL_BURST_MS}ms` } as CSSProperties}>
      <div className="soul-lines" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="soul-bolts">
        <path d="M-2 78 22 62 18 54 46 44 41 36 74 28 70 20 102 4" />
        <path d="M-2 98 30 80 27 73 58 60 55 52 102 34" />
      </svg>
      {SLASHES.map(([top, size, lag, gold]) => (
        <span key={top} className={`soul-slash ${gold ? 'soul-slash-gold' : ''}`} style={{ top: `${top}%`, height: `${size}vmin`, '--lag': `${lag}ms` } as CSSProperties} />
      ))}
      <div className="soul-figure">
        <RangerArt className="soul-before" />
        <ShedCoat className="soul-coat" />
        <TrueGreenArt className="soul-after" />
      </div>
      <span className="soul-flash" />
      <span className="soul-boom" />
    </div>
  )
}
