import { describe, expect, it } from 'vitest'
import { BLESSING_SLOTS, BLESSINGS } from '../data/blessings'
import { CARDS, rewardPool } from '../data/cards'
import { CURSES } from '../data/curses'
import { EVENT_POOLS } from '../data/events'
import { RELICS } from '../data/relics'
import { ROLE_LIST } from '../data/roles'
import { depart, setSail } from './autoplay'
import { canPlay, startBattle } from './battle'
import { blessingPicks } from './blessings'
import { canUpgrade, isCurse } from './deck'
import { describeCard } from './describe'
import { reducer } from './engine'
import { advanceRecords, clearKey, clearProgress, collection, EMPTY_RECORDS, openRoles, openWorlds } from './records'
import { openShop, removalPrice } from './rewards'
import type { CardInstance, GameState } from './types'

const offer = (id: string, seed = 1) => {
  const state = structuredClone(depart(seed))
  state.blessing!.options[0] = id
  return state
}
const bless = (id: string, uids?: number[], seed?: number) => reducer(offer(id, seed), { type: 'CHOOSE_BLESSING', id, uids })
const curses = (state: GameState) => state.run.deck.filter(isCurse)

describe('海の守護神の祝福', () => {
  it('出航した直後に、違う4つが並び、顔ぶれは航海のたびに変わる', () => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 60; seed++) {
      const { phase, blessing } = depart(seed)
      expect(phase).toBe('blessing')
      expect(new Set(blessing!.options).size).toBe(4)
      // どの航海でも、ハイリスクな祝福がちょうど1つある
      expect(blessing!.options.filter((id) => BLESSINGS[id].risky)).toHaveLength(1)
      seen.add(blessing!.options.join())
    }
    expect(seen.size).toBeGreaterThan(10)
    expect(Object.keys(BLESSINGS)).toHaveLength(BLESSING_SLOTS.flat().length)
  })

  it('1つだけ受けて、宝箱に進む', () => {
    const before = depart(1)
    // 選ぶまでは進めず、並んでいないものは選べない
    expect(reducer(before, { type: 'LEAVE_BLESSING' })).toBe(before)
    const missing = Object.keys(BLESSINGS).find((id) => !before.blessing!.options.includes(id))!
    expect(reducer(before, { type: 'CHOOSE_BLESSING', id: missing })).toBe(before)
    const after = reducer(before, { type: 'CHOOSE_BLESSING', id: before.blessing!.options[0] })
    expect(reducer(after, { type: 'CHOOSE_BLESSING', id: before.blessing!.options[1] })).toBe(after)
    expect(reducer(after, { type: 'LEAVE_BLESSING' })).toMatchObject({ phase: 'treasure', blessing: null })
  })

  it('堅実な加護は最大HP+8、強欲の契約は200Gと呪いカード1枚', () => {
    const { run } = depart(1)
    expect(bless('steady-aegis').run).toMatchObject({ maxHp: run.maxHp + 8, hp: run.maxHp + 8 })
    const greedy = bless('greedy-pact')
    expect(greedy.run.gold).toBe(run.gold + 200)
    expect(curses(greedy)).toHaveLength(1)
    expect(greedy.run.deck).toHaveLength(run.deck.length + 1)
  })

  it('未知の秘宝はコモンかアンコモンで、宝箱の中身と重ならない', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const state = bless('unknown-treasure', undefined, seed)
      const relic = state.run.relics.at(-1)!
      expect(state.run.relics).toHaveLength(3)
      expect(['common', 'uncommon']).toContain(RELICS[relic].rarity)
      expect(reducer(state, { type: 'LEAVE_BLESSING' }).reward!.relics).not.toContain(relic)
    }
  })

  it('魂の浄化は、選んだカードを2枚まで手放す', () => {
    const [a, b, c] = depart(1).run.deck.map(({ uid }) => uid)
    expect(blessingPicks('soul-cleansing')).toBe(2)
    expect(bless('soul-cleansing', [a, b]).run.deck.map(({ uid }) => uid)).not.toContain(a)
    expect(bless('soul-cleansing', [a, b]).run.deck).toHaveLength(depart(1).run.deck.length - 2)
    expect(bless('soul-cleansing', [a]).run.deck).toHaveLength(depart(1).run.deck.length - 1)
    // 3枚、同じカード、持っていないカードは受け付けない
    for (const uids of [[a, b, c], [a, a], [9999]]) expect(bless('soul-cleansing', uids).blessing!.chosen).toBeNull()
    // 選ばない祝福に、カードは渡せない
    expect(bless('steady-aegis', [a]).blessing!.chosen).toBeNull()
  })
})

/** 呪いカードだけを手札に持った戦闘 */
function fight(hand: string[], edit: (state: GameState) => void = () => {}) {
  const state = structuredClone(setSail(1))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'lamp-jelly')
  state.battle!.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  edit(state)
  return state
}
const endTurn = (state: GameState) => reducer(state, { type: 'END_TURN' })

describe('呪いカード', () => {
  it('3〜4種類あり、報酬にも闇市にも並ばず、強化もできない', () => {
    expect(CURSES.length).toBeGreaterThanOrEqual(3)
    for (const { id: role } of ROLE_LIST) expect(rewardPool(role).filter((id) => CARDS[id].type === 'curse')).toEqual([])
    for (const { id } of CURSES) expect(canUpgrade({ uid: 1, cardId: id })).toBe(false)
    expect(describeCard(CARDS['deep-weight'])).toEqual(['使用不可', '手札に残ると、ターン終了時に2ダメージ'])
  })

  it('使用不可のカードは、エナジーがあっても使えない', () => {
    const state = fight(['deep-weight', 'seasickness', 'dead-whisper', 'clinging-kelp'])
    expect([0, 1, 2, 3].map((i) => canPlay(state.battle!, 9000 + i, state.run.gold))).toEqual([false, false, false, true])
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 })).toBe(state)
    const swept = reducer(state, { type: 'PLAY_CARD', uid: 9003 })
    expect(swept.battle!.exhaustPile.map(({ cardId }) => cardId)).toEqual(['clinging-kelp'])
  })

  it('深海の重りは、手札に残るとターン終了時に2ダメージ。ブロックで防げ、手札になければ何も起きない', () => {
    const lost = (hand: string[], block = 0) => {
      const state = fight(hand, (s) => (s.battle!.player.block = block))
      const after = endTurn(state)
      // 敵に当たることはない
      expect(after.battle!.enemies[0].hp).toBe(state.battle!.enemies[0].hp)
      return state.battle!.player.hp - after.battle!.player.hp
    }
    expect(lost(['deep-weight'])).toBe(2)
    expect(lost(['deep-weight', 'deep-weight'])).toBe(4)
    expect(lost(['deep-weight'], 5)).toBe(0)
    expect(lost(['seasickness', 'brace'])).toBe(0)
  })

  it('深海の重りで倒れたら、敵が動く前に敗北する', () => {
    expect(endTurn(fight(['deep-weight'], (s) => (s.battle!.player.hp = 2))).phase).toBe('defeat')
  })

  it('亡者のささやきの脱力は、次の自分のターンにも残っている', () => {
    const next = reducer(endTurn(fight(['dead-whisper'])), { type: 'ENEMY_ACT' })
    expect(next.battle!.active).toBe('player')
    expect(next.battle!.player.statuses.weak).toBe(1)
  })

  it('闇市の破棄と、休憩所のお祓いで取り除ける', () => {
    const state = structuredClone(setSail(1))
    state.run.deck.push({ uid: 9000, cardId: 'seasickness' })
    state.run.gold = 500
    const shop = structuredClone(state)
    openShop(shop)
    const sold = reducer(shop, { type: 'REMOVE_CARD', uid: 9000 })
    expect(curses(sold)).toEqual([])
    expect(sold.run.gold).toBe(500 - removalPrice(shop.run))

    const rest: GameState = { ...state, phase: 'rest' }
    expect(reducer(rest, { type: 'UPGRADE_CARD', uid: 9000 })).toBe(rest)
    // 呪いではないカードは祓えない
    expect(reducer(rest, { type: 'PURGE_CURSE', uid: rest.run.deck[0].uid })).toBe(rest)
    const purged = reducer(rest, { type: 'PURGE_CURSE', uid: 9000 })
    expect(purged.phase).toBe('map')
    expect(curses(purged)).toEqual([])
  })

  it('どの世界のイベントにも、呪いカードと引き換えの選択肢がある', () => {
    for (const pool of Object.values(EVENT_POOLS)) {
      const greedy = pool.flatMap(({ choices }) => choices).filter(({ effects, risk }) =>
        [...effects, ...(risk?.effects ?? [])].some(({ kind }) => kind === 'curse'),
      )
      expect(greedy.length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('制覇と図鑑', () => {
  it('ボスに勝つと、その役職と世界に王冠が付く', () => {
    const fighting = { ...setSail(1, 'dungeon', 'summoner'), phase: 'battle' } as GameState
    const won = { ...fighting, phase: 'victory', battle: { encounterId: 'kraken', hand: [] } } as unknown as GameState
    const records = advanceRecords(EMPTY_RECORDS, fighting, won)
    expect(records.clears).toEqual({ [clearKey('summoner', 'dungeon')]: 1 })
    expect(clearProgress(records)).toEqual({ done: 1, total: openRoles(records).length * openWorlds(records).length })
    expect(clearProgress(advanceRecords(records, fighting, won)).done).toBe(1)
  })

  it('手に入れたカードとレリックが図鑑に残り、達成率になる', () => {
    const state = setSail(1)
    const records = advanceRecords(EMPTY_RECORDS, state, state)
    expect(new Set(records.cards)).toEqual(new Set(state.run.deck.map(({ cardId }) => cardId)))
    expect(records.relics).toEqual(state.run.relics)
    expect(advanceRecords(records, state, state)).toBe(records)
    expect(collection(EMPTY_RECORDS).percent).toBe(0)
    expect(collection({ ...EMPTY_RECORDS, cards: [...Object.keys(CARDS), 'もうないカード'], relics: Object.keys(RELICS) })).toMatchObject({ percent: 100 })
  })
})
