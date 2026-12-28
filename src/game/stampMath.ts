/** スタンプの計算と、その書き方。 */

import type { Stamp } from './types'

/** スタンプを押したあとの数字。0より小さくはならない */
export const stampNumber = (value: number, { op, amount }: Stamp) => Math.max(0, op === 'times' ? value * amount : op === 'divide' ? Math.floor(value / amount) : value + amount)

export const stampAll = (value: number, stamps: Stamp[] = []) => stamps.reduce(stampNumber, value)

/** 「×2」「＋3」「－3」「÷2」 */
export const stampLabel = ({ op, amount }: Stamp) => (op === 'times' ? `×${amount}` : op === 'divide' ? `÷${amount}` : `${amount < 0 ? '－' : '＋'}${Math.abs(amount)}`)

/** カードの隅に押す印。同じ種類が続くときは、まとめて書く */
export function stampBadge(stamps: Stamp[]): string {
  const merged: Stamp[] = []
  for (const stamp of stamps) {
    const last = merged.at(-1)
    if (last?.op === stamp.op) last.amount = stamp.op === 'plus' ? last.amount + stamp.amount : last.amount * stamp.amount
    else merged.push({ ...stamp })
  }
  return `${merged.length > 2 ? '…' : ''}${merged.slice(-2).map(stampLabel).join(' ')}`
}
