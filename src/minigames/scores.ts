/** 幽霊船の遊戯室のハイスコア。冒険の記録とは別に、このブラウザに保存する。 */

import { STAGES } from './stages'

const STORAGE_KEY = 'tomoshibi-minigames'

export interface Scores {
  /** 「深海の宅配便」の最高点。まだ届けていなければ0 */
  delivery: number
  /** 「絶対押すなボタン」を1度も引っかからずに突破した、いちばん短い時間（ミリ秒）。まだなら0。
   * 0でなければ「UI完全制覇トロフィー」を持っている */
  conquest: number
  /** 「絶対押すなボタン」でたどり着いた、いちばん先のステージ */
  stage: number
  /** 「0.00秒のチキンレース」の、いちばん小さい誤差（1/100秒）。0がぴったりなので、まだなら null */
  closest: number | null
  /** 「0.00秒のチキンレース」の最高連勝 */
  chickenStreak: number
  /** 「嘘つき海賊商人」の最高連勝 */
  sleuth: number
}

export const NO_SCORES: Scores = { delivery: 0, conquest: 0, stage: 0, closest: null, chickenStreak: 0, sleuth: 0 }

const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) > 0 ? (value as number) : 0)

/** 壊れた項目だけを0に戻す */
export function parseScores(json: string | null): Scores {
  try {
    const data = JSON.parse(json ?? '') ?? {}
    return {
      delivery: count(data.delivery),
      conquest: count(data.conquest),
      stage: Math.min(STAGES.length, count(data.stage)),
      closest: data.closest === 0 ? 0 : count(data.closest) || null,
      chickenStreak: count(data.chickenStreak),
      sleuth: count(data.sleuth),
    }
  } catch {
    return NO_SCORES
  }
}

/** 良くなった項目だけを書き換える。時間は短いほど良い */
export const improve = (old: Scores, now: Partial<Scores>): Scores => ({
  delivery: Math.max(old.delivery, now.delivery ?? 0),
  conquest: now.conquest ? (old.conquest ? Math.min(old.conquest, now.conquest) : now.conquest) : old.conquest,
  stage: Math.max(old.stage, now.stage ?? 0),
  closest: old.closest === null ? (now.closest ?? null) : Math.min(old.closest, now.closest ?? old.closest),
  chickenStreak: Math.max(old.chickenStreak, now.chickenStreak ?? 0),
  sleuth: Math.max(old.sleuth, now.sleuth ?? 0),
})

/** 保存できない環境でも、ページを閉じるまでは覚えておく */
let latest = NO_SCORES

export function loadScores(): Scores {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null) latest = parseScores(saved)
  } catch {
    // 読めないときは、覚えている値を使う
  }
  return latest
}

function save(scores: Scores) {
  latest = scores
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
  } catch {
    // その場限りの記録にする
  }
  return scores
}

export const recordScore = (now: Partial<Scores>) => save(improve(loadScores(), now))
export const clearScores = () => save(NO_SCORES)

/** 「1:05.3」のような時間 */
export const formatTime = (ms: number) => {
  const tenths = Math.floor(ms / 100)
  return `${Math.floor(tenths / 600)}:${String(Math.floor(tenths / 10) % 60).padStart(2, '0')}.${tenths % 10}`
}
