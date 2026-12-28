/**
 * 1手で起きたこと(popups)から、演出の始まりと長さを求める計算。
 * 揺れ・音・入力ロック・画面の切り替えがずれないよう、全員がここを通す。
 */

import type { Phase, Popup } from '../game/types'
import { DEFEAT_MS, ENEMY_DELAY_MS, FINISH_MS, HIT_SETTLE_MS, impactDelay, LOOK_MS, REAP_MS, SOUL_LEAD_MS, STRAY_AFTER_MS } from './timing'

/** index 番目の出来事が何拍目か。盾で防がれた分と通った分は、1発として同じ拍にまとめる */
export const beatAt = (popups: Popup[], index: number) =>
  index - popups.slice(0, index + 1).filter(({ joined }) => joined).length
/** 超必殺技を放った手か */
export const isUnleashed = (popups: Popup[]) => popups[0]?.tone === 'soul'
/** カットインの分だけ、続きの演出を遅らせる長さ */
const lead = (popups: Popup[]) => (isUnleashed(popups) ? SOUL_LEAD_MS : 0)

/** index 番目の出来事が起きる時刻。index が個数と同じなら、全部が終わった次の拍 */
export const hitAt = (popups: Popup[], index: number) => (isUnleashed(popups) && index === 0 ? 0 : lead(popups) + impactDelay(beatAt(popups, index)))

/** 敵の攻撃でHPが減ったか。防ぎきった攻撃と、毒などは含まない */
/** 敵への重い一撃。弱体の相手なら、少し小さくても重く見せる */
export const isHeavy = ({ unit, tone, amount, exposed }: Popup) =>
  typeof unit === 'number' && tone === 'damage' && amount >= (exposed ? 10 : 15)

export const isHurt = ({ unit, tone, amount }: Popup) => unit === 'player' && tone === 'damage' && amount > 0

/** 被弾している間の始まりと長さ。連続攻撃は、最初から最後の1発までをまとめる。被弾がなければ null */
export function hurtSpan(popups: Popup[]): { start: number; length: number } | null {
  const first = popups.findIndex(isHurt)
  if (first < 0) return null
  const start = hitAt(popups, first)
  return { start, length: hitAt(popups, popups.findLastIndex(isHurt)) - start }
}

/** 敵の攻撃がすべて（身代わりの巨腕が受ける分も）届くまで、カードとターン終了を受け付けない時間。攻撃されていなければ0 */
export function inputLockMs(popups: Popup[]): number {
  const last = popups.findLastIndex(({ unit, tone }) => typeof unit !== 'number' && (tone === 'damage' || tone === 'guard'))
  // 超必殺技のあとは、覚醒や命中が見え始めるまで待つ
  const shown = isUnleashed(popups) ? hitAt(popups, 1) + HIT_SETTLE_MS : 0
  return Math.max(shown, last < 0 ? 0 : hitAt(popups, last) + HIT_SETTLE_MS)
}

/** 倒れる演出が始まる時刻。とどめの一撃（毒などのときもある）が届いた瞬間 */
export const fallStart = (popups: Popup[]) =>
  hitAt(
    popups,
    Math.max(0, popups.findLastIndex(({ unit, tone }) => unit === 'player' && (tone === 'damage' || tone === 'poison'))),
  )

/** 使い切りの中の偽物が、ハサミに巻き込まれて切れる時刻 */
export const strayCutAt = (popups: Popup[]) => hitAt(popups, Math.max(0, popups.findLastIndex(({ tone }) => tone === 'slice' || tone === 'snip'))) + STRAY_AFTER_MS

/** 破滅で敵が即死する時刻 */
export const reapTimes = (popups: Popup[]) => popups.flatMap(({ tone }, i) => (tone === 'reap' ? [hitAt(popups, i)] : []))

/** 「ヒーロー覚醒」が起きる時刻。この手で覚醒していなければ null */
export const awakenAt = (popups: Popup[]) => {
  const index = popups.findIndex(({ tone }) => tone === 'awaken')
  return index < 0 ? null : hitAt(popups, index)
}

/** 決着してから結果の画面に切り替えるまで */
export const outcomeDelay = (phase: Phase, popups: Popup[]) =>
  phase === 'defeat' ? fallStart(popups) + DEFEAT_MS : Math.max(lead(popups) + FINISH_MS, ...reapTimes(popups).map((at) => at + REAP_MS))

/** ターン終了から敵が動くまで。砲台などの演出が続くときは、最後の1つを見せ終わるまで待つ */
export const enemyDelay = (popups: Popup[]) =>
  popups.length === 0 ? ENEMY_DELAY_MS : Math.max(ENEMY_DELAY_MS, hitAt(popups, popups.length - 1) + LOOK_MS)

export const MAX_BUBBLES = 72

/** HPの割合に応じた泡の数。減るほど急にまばらになり、生きている間は少しだけ残る */
export const bubbleCount = (hp: number, maxHp: number) =>
  hp <= 0 ? 0 : Math.max(2, Math.round(MAX_BUBBLES * Math.min(1, hp / maxHp) ** 1.3))
