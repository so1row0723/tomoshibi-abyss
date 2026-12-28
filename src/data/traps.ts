import type { TrapId } from '../game/types'

/** 罠の名前。絵は components/Traps.tsx にある */
export const TRAPS: Record<TrapId, { name: string }> = {
  bear: { name: 'トラバサミの罠' },
  smoke: { name: '煙玉の罠' },
}
