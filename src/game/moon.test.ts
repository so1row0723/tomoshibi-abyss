import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TitleScreen } from '../components/TitleScreen'
import { WORLD_LIST } from '../data/worlds'
import { initialState } from './engine'
import { advanceRecords, clearKey, EMPTY_RECORDS, parseRecords } from './records'
import type { GameState, Phase, RoleId } from './types'

const at = (phase: Phase, role: RoleId, worldType: GameState['run']['worldType'] = 'ocean', boss = false) => {
  const state = structuredClone(initialState)
  state.phase = phase
  Object.assign(state.run, { role, worldType })
  state.battle = { encounterId: 'abyss-overlord', hand: [] } as unknown as GameState['battle']
  if (boss) state.reward = { boss: true } as unknown as GameState['reward']
  return state
}

describe('道化師のクリア回数', () => {
  it('どの世界でも、道化師で制覇するたびに1増え、保存して読み戻しても残る', () => {
    let records = EMPTY_RECORDS
    WORLD_LIST.forEach(({ id }, i) => {
      records = parseRecords(JSON.stringify(advanceRecords(records, at('battle', 'trickster', id), at('victory', 'trickster', id))))
      expect(records.jesterClearCount).toBe(i + 1)
    })
  })
  it('ほかの役職の制覇、途中の幕のボス、敗北では増えない', () => {
    const count = (role: RoleId, after: GameState) => advanceRecords(EMPTY_RECORDS, at('battle', role), after).jesterClearCount
    expect(count('pirate', at('victory', 'pirate'))).toBe(0)
    expect(count('trickster', at('reward', 'trickster', 'ocean', true))).toBe(0)
    expect(count('trickster', at('defeat', 'trickster'))).toBe(0)
  })
  it('この機能ができる前の記録は、残っている制覇の数から引き継ぐ', () => {
    const clears = { [clearKey('trickster', 'ocean')]: 2, [clearKey('trickster', 'dungeon')]: 1, [clearKey('pirate', 'ocean')]: 4 }
    expect(parseRecords(JSON.stringify({ clears })).jesterClearCount).toBe(3)
    expect(parseRecords(JSON.stringify({ clears, jesterClearCount: 5 })).jesterClearCount).toBe(5)
    expect(parseRecords('{"jesterClearCount":"たくさん"}').jesterClearCount).toBe(0)
  })
})

describe('タイトルの月', () => {
  const moon = (jesterClears: number) => {
    const html = renderToStaticMarkup(createElement(TitleScreen, { onEnter: () => {}, jesterClears }))
    return [html.includes('data-moon="rabbit"'), html.includes('data-moon="scrawl"'), html.includes('data-moon="doodle"'), html.includes('落書きされた月')]
  }
  it('0回は満月、1回でウサギ、2回で雑な落書き、3回以上でゆるいピエロ。押せるのは落書きだけ', () => {
    expect(moon(0)).toEqual([false, false, false, false])
    expect(moon(1)).toEqual([true, false, false, false])
    expect(moon(2)).toEqual([true, true, false, true])
    for (const n of [3, 4, 50]) expect(moon(n)).toEqual([true, false, true, true])
  })
  it('ほかの役職で制覇すると満月に戻り、道化師ならまたウサギから始まる。負けても、途中のボスを倒しても戻らない', () => {
    const clears = { [clearKey('trickster', 'ocean')]: 3 }
    const before = { ...EMPTY_RECORDS, clears, jesterClearCount: 3 }
    const go = (records: typeof before, role: RoleId, after: GameState) => parseRecords(JSON.stringify(advanceRecords(records, at('battle', role), after)))
    const reset = go(before, 'pirate', at('victory', 'pirate'))
    expect(moon(reset.jesterClearCount)).toEqual(moon(0))
    // 道化師の制覇の記録（王冠）は残る
    expect(reset.clears[clearKey('trickster', 'ocean')]).toBe(3)
    expect(moon(go(reset as typeof before, 'trickster', at('victory', 'trickster')).jesterClearCount)).toEqual(moon(1))
    expect(go(before, 'pirate', at('defeat', 'pirate')).jesterClearCount).toBe(3)
    expect(go(before, 'pirate', at('reward', 'pirate', 'ocean', true)).jesterClearCount).toBe(3)
  })
})
