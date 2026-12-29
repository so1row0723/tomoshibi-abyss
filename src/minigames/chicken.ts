/** ミニゲーム「0.00秒のチキンレース」の、目標・判定・妨害の予定。時間はすべてミリ秒 */

/** 数字が見えている時間 */
export const VISIBLE = 3000
/** 目標をこれだけ過ぎたら、時間切れ */
export const GIVE_UP = 8000
export const FIRST_TARGET = 7000

/** 5.00〜12.00秒を0.5秒きざみで。同じ目標は続けない */
export function nextTarget(before: number, random: () => number): number {
  const options = Array.from({ length: 15 }, (_, i) => 5000 + i * 500).filter((target) => target !== before)
  return options[Math.floor(random() * options.length)]
}

export interface Rank {
  id: 'SSS' | 'S' | 'A' | 'B' | 'C' | 'D'
  name: string
  /** 誤差がこれ以下（1/100秒） */
  within: number
}

export const RANKS: Rank[] = [
  { id: 'SSS', name: '伝説の奇跡', within: 0 },
  { id: 'S', name: '神業', within: 10 },
  { id: 'A', name: 'お見事', within: 30 },
  { id: 'B', name: 'おしい', within: 70 },
  { id: 'C', name: 'まだまだ', within: 150 },
  { id: 'D', name: '時空の迷子', within: Infinity },
]
/** 誤差がこれ以下（1/100秒）なら成功で、連勝が続く */
export const SUCCESS = 30

/** 目標との差（1/100秒）。画面に出す2けたの時間どうしで比べる。早ければ負 */
export const errorOf = (elapsed: number, target: number) => Math.round(elapsed / 10) - Math.round(target / 10)
export const rankOf = (error: number) => RANKS.find(({ within }) => Math.abs(error) <= within)!

export type PrankKind = 'fake' | 'now' | 'cat' | 'ghost' | 'quake' | 'ticks'

export interface Prank {
  kind: PrankKind
  at: number
  /** 消えるまでの長さ */
  length: number
  /** 偽の時計やチクタクの速さ。1なら正しい */
  rate: number
}

const LENGTHS: Record<PrankKind, number> = { fake: Infinity, now: 700, cat: 1700, ghost: 1900, quake: 900, ticks: 3000 }
/** 「今だ！！」は、目標からこれより近くでは出さない。本当に「今」だと、だましにならない */
export const LIE_GAP = 600

/** この回の妨害の予定。偽の時計と、目標より前の「今だ！！」は必ず入る */
export function planPranks(target: number, random: () => number): Prank[] {
  const prank = (kind: PrankKind, at: number): Prank => ({ kind, at, length: LENGTHS[kind], rate: random() < 0.5 ? 0.68 + random() * 0.17 : 1.2 + random() * 0.25 })
  const first = VISIBLE + 400
  const list = [prank('fake', VISIBLE + 200 + random() * 500), prank('now', first + random() * (target - LIE_GAP - first))]
  let bag: PrankKind[] = []
  for (let at = first + random() * 500; at < target + GIVE_UP; at += 800 + random() * 700) {
    if (!bag.length) bag = ['cat', 'ghost', 'quake', 'ticks', 'now']
    const [kind] = bag.splice(Math.floor(random() * bag.length), 1)
    list.push(prank(kind === 'now' && Math.abs(at - target) < LIE_GAP ? 'quake' : kind, at))
  }
  return list.sort((a, b) => a.at - b.at)
}

/** 偽のカウントダウンが示す、残りの秒数 */
export const fakeCount = ({ at, rate }: Prank, target: number, now: number) => Math.max(0, Math.ceil((target - at - (now - at) * rate) / 1000))
