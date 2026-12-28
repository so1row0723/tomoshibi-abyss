import type { CardDef } from '../game/types'

/**
 * カードに大きく書く種類。見分けるための表示だけに使い、ルールには関わらない。
 * ルール上の「技」のうち、ブロックを得るものを「守り」として分ける。
 */
export type CardKind = 'attack' | 'guard' | 'skill' | 'power' | 'curse' | 'snare'

/** mark はカードに書く一文字。art は背景と文字の色 */
export const CARD_KINDS: Record<CardKind, { mark: string; name: string; art: string }> = {
  attack: { mark: '攻', name: '攻撃', art: 'bg-[#5a201c] text-[#ff9a85]' },
  guard: { mark: '守', name: '守り', art: 'bg-[#123f66] text-[#9fd8ff]' },
  skill: { mark: '技', name: '技', art: 'bg-[#1b4a35] text-[#a4efbd]' },
  power: { mark: '能', name: '能力', art: 'bg-[#553c10] text-[#ffd678]' },
  curse: { mark: '呪', name: '呪い', art: 'bg-[#0d0614] text-[#b974f0]' },
  snare: { mark: '邪', name: '邪魔', art: 'bg-[#1c1420] text-[#ff8fd0]' },
}

export function cardKind({ type, effects }: Pick<CardDef, 'type' | 'effects'>): CardKind {
  return type === 'skill' && effects.some((effect) => effect.kind === 'block' || effect.kind === 'sacrifice') ? 'guard' : type
}
