import { expect, it } from 'vitest'
import { cardKind } from './cardKinds'
import { CARDS, UPGRADED_CARDS } from './cards'

it('攻撃・守り・技・能力に分かれる', () => {
  expect(cardKind(CARDS.harpoon)).toBe('attack')
  expect(cardKind(CARDS.brace)).toBe('guard')
  // 守りとほかの効果を併せ持つカードも、守りに入れる
  expect(cardKind(CARDS['spirit-wall'])).toBe('guard')
  expect(cardKind(CARDS['venom-needle'])).toBe('skill')
  expect(cardKind(CARDS.bonfire)).toBe('power')
})

it('研磨しても種類は変わらない', () => {
  for (const id of Object.keys(CARDS)) expect(cardKind(UPGRADED_CARDS[id]), id).toBe(cardKind(CARDS[id]))
})
