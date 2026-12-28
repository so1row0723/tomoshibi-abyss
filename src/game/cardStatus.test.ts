import { expect, it } from 'vitest'
import { CARDS, UPGRADED_CARDS } from '../data/cards'
import { lookVariables, STATUS_LOOKS } from '../data/statusLooks'
import { KEYWORD } from '../data/keywords'
import { RELICS } from '../data/relics'
import { cardStatuses, cardTerms, splitKeywords } from './cardStatus'
import { describeCard } from './describe'

it('カードの効果から、専用デザインにする状態異常を判定する', () => {
  const themed = Object.fromEntries(
    Object.values(CARDS)
      .map((card) => [card.id, cardStatuses(card).join('+')])
      .filter(([, ids]) => ids),
  )
  expect(themed).toEqual({
    hullbreaker: 'vulnerable',
    probe: 'vulnerable',
    'bear-trap': 'vulnerable',
    'undertow-sweep': 'vulnerable',
    'sea-snake-blade': 'poison',
    'spine-net': 'poison',
    'venom-vein': 'poison',
    'venom-needle': 'poison',
    'abyss-curse': 'ruin',
    'soul-reap': 'ruin',
    'death-chain': 'ruin',
    'doom-bell': 'ruin',
    'mast-stance': 'strength',
    bonfire: 'strength',
    'storm-roar': 'strength+weak',
    'venom-mist': 'poison+weak',
    'venom-vial': 'poison',
    'captains-order': 'strength',
    'mooring-bind': 'weak',
    breakwater: 'vulnerable',
    'poison-knife': 'poison',
    'quick-hands': 'poison',
    'flare-up': 'poison',
    concentrate: 'poison',

    'twist-of-fate': 'vulnerable+weak',
    'poison-brew': 'poison',
    'shady-potion': 'vulnerable',
    'pursuit-sigil': 'vulnerable',
    'weak-spot': 'vulnerable',
    'blood-oath': 'strength',
    'black-flag': 'strength+weak',
    'full-broadside': 'vulnerable',
    'conquerors-haki': 'strength',
    'toxic-spray': 'poison',
    'nerve-burst': 'poison',
    'emp-pulse': 'weak',
    'comet-fall': 'vulnerable',
    'ghostly-howl': 'ruin+weak',
    apocalypse: 'ruin',
    'iron-counter': 'vulnerable',
    'coated-dagger': 'poison',
    'soul-resonance': 'ruin',
    'reapers-harvest': 'ruin',
    'past-glory': 'weak',
    'red-envy': 'strength',
    'green-spark': 'vulnerable+weak',
  })
  // 研磨しても、見た目の種類は変わらない
  for (const id of Object.keys(CARDS)) expect(cardStatuses(UPGRADED_CARDS[id]), id).toEqual(cardStatuses(CARDS[id]))
})

it('2種類持つカードの枠は、両方の色のグラデーションになる', () => {
  const edge = lookVariables(['poison', 'weak'])['--edge']
  expect(edge).toContain(STATUS_LOOKS.poison.bright)
  expect(edge).toContain(STATUS_LOOKS.weak.bright)
  expect(lookVariables(['poison'])['--edge']).toContain(STATUS_LOOKS.poison.deep)
})

it('説明文のキーワードを、数値ごと見分ける', () => {
  const found = (line: string) => splitKeywords(line).flatMap(({ text, keyword }) => (keyword ? [`${keyword}:${text}`] : []))
  expect(splitKeywords('敵に毒3')).toEqual([{ text: '敵に' }, { text: '毒3', keyword: 'poison' }])
  expect(found('7ダメージ（敵の毒の値を加算）')).toEqual(['damage:7ダメージ', 'poison:毒'])
  expect(found('4ダメージを2回')).toEqual(['damage:4ダメージ'])
  expect(found('敵に死の呪い1')).toEqual(['doom:死の呪い1'])
  expect(found('エナジー+2')).toEqual(['energy:エナジー+2'])
  expect(found('戦闘開始時、カードを2枚多く引く。')).toEqual(['draw:2枚多く引く'])
  expect(found('戦闘に勝つと、HPが8回復する。')).toEqual(['heal:HPが8回復'])
  expect(found('敵に弱体か脱力を与えるたび、敵に3ダメージ。')).toEqual(['vulnerable:弱体', 'weak:脱力', 'damage:3ダメージ'])

  // どのカードとレリックの説明にも目立つ言葉があり、分けても文は変わらない
  const lines = [...Object.values(CARDS).map((card) => describeCard(card).join('')), ...Object.values(RELICS).map((r) => r.description)]
  for (const line of lines) {
    expect(found(line).length, line).toBeGreaterThan(0)
    expect(splitKeywords(line).map(({ text }) => text).join('')).toBe(line)
  }
})

it('状態異常と使い切りのカードには、用語の補足が付く', () => {
  expect(cardTerms(CARDS['storm-roar'])).toEqual(['strength', 'weak', 'exhaust'])
  expect(cardTerms(CARDS.harpoon)).toEqual([])
  expect(cardTerms(CARDS.plunder)).toEqual(['grow'])
  expect(cardTerms(CARDS.hullbreaker, CARDS.probe, CARDS['deep-breath'])).toEqual(['vulnerable', 'exhaust'])
  for (const card of Object.values(CARDS)) for (const id of cardTerms(card)) expect(KEYWORD[id].help, id).toBeTruthy()
})
