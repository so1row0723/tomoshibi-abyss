import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { setSail } from './autoplay'
import { initialState, reducer } from './engine'
import { reachableNodes } from './map'
import { RecordsModal } from '../components/RecordsModal'
import { advanceRecords, EMPTY_RECORDS, parseRecords, totalBossKills } from './records'
import type { Action, GameState, Phase } from './types'

const home = reducer(initialState, { type: 'GO_HOME' })
const inPhase = (phase: Phase): GameState => ({ ...structuredClone(home), phase })

describe('画面の移り変わり', () => {
  it('タイトル → 家 → 祝福 と進み、家からしか出航できない', () => {
    expect(initialState.phase).toBe('title')
    expect(home.phase).toBe('home')
    const depart = { type: 'START_RUN', seed: 1, worldType: 'ocean', role: 'pirate', personality: 'careful' } as const
    expect(reducer(initialState, depart)).toBe(initialState)
    expect(reducer(home, depart).phase).toBe('blessing')
  })

  it('勝敗が決まったあとは家に帰れ、前の航海は残らない', () => {
    for (const phase of ['victory', 'defeat'] as const) {
      const ended = inPhase(phase)
      ended.run.gold = 999
      ended.run.relics = ['old-lantern']
      expect(reducer(ended, { type: 'GO_HOME' })).toEqual({ ...initialState, phase: 'home' })
    }
  })

  it('航海の途中では家に帰れない', () => {
    for (const phase of ['home', 'blessing', 'treasure', 'map', 'battle', 'reward', 'rest', 'shop', 'event', 'chest'] as const) {
      const state = inPhase(phase)
      expect(reducer(state, { type: 'GO_HOME' })).toBe(state)
    }
  })
})

describe('戦績', () => {
  it('出航で冒険回数、移動で最大到達深度が進む', () => {
    let state = home
    let records = EMPTY_RECORDS
    const act = (action: Action) => {
      const next = reducer(state, action)
      records = advanceRecords(records, state, next)
      state = next
    }
    act({ type: 'START_RUN', seed: 3, worldType: 'ocean', role: 'pirate', personality: 'careful' })
    expect(records).toMatchObject({ voyages: 1, deepest: 0, battlesWon: 0 })
    act({ type: 'CHOOSE_BLESSING', id: state.blessing!.options[0] })
    act({ type: 'LEAVE_BLESSING' })
    act({ type: 'PICK_RELIC', relicId: state.reward!.relics[0] })
    act({ type: 'TRAVEL', nodeId: reachableNodes(state.run)[0] })
    expect(records).toMatchObject({ voyages: 1, deepest: 1, battlesWon: 0 })
    // 戦闘中の操作では変わらない
    const same = records
    act({ type: 'END_TURN' })
    expect(records).toBe(same)
  })

  it('浅い海域に入っても、最大到達深度は下がらない', () => {
    const map = setSail(3)
    const moved = reducer(map, { type: 'TRAVEL', nodeId: reachableNodes(map.run)[0] })
    const deep = { ...advanceRecords(EMPTY_RECORDS, map, moved), deepest: 7 }
    expect(advanceRecords(deep, map, moved)).toBe(deep)
  })

  it('勝利で撃破数が増え、敗北では増えない', () => {
    const fight = inPhase('battle')
    const won = (phase: Phase, encounterId: string) =>
      ({ ...inPhase(phase), battle: { encounterId, hand: [] } }) as unknown as GameState
    let records = advanceRecords(EMPTY_RECORDS, fight, won('reward', 'lamp-jelly'))
    expect([records.battlesWon, totalBossKills(records)]).toEqual([1, 0])
    records = advanceRecords(records, fight, won('victory', 'kraken'))
    records = advanceRecords(records, fight, won('victory', 'kraken'))
    records = advanceRecords(records, fight, won('victory', 'poseidon'))
    expect(records).toMatchObject({ battlesWon: 4, bossKills: { kraken: 2, poseidon: 1 } })
    expect(totalBossKills(records)).toBe(3)
    expect(advanceRecords(records, fight, won('defeat', 'kraken'))).toBe(records)
  })

  it('保存した内容を読み戻せて、壊れたデータでも止まらない', () => {
    const records = {
      voyages: 5,
      battlesWon: 20,
      deepest: 9,
      bossKills: { kraken: 2 },
      clears: { 'pirate/ocean': 2 },
      cards: ['harpoon'],
      relics: ['old-lantern'],
      unlocked: ['ranger'],
      jesterClearCount: 1,
    }
    expect(parseRecords(JSON.stringify(records))).toEqual(records)
    for (const broken of [null, '', '{', 'null', '[]', '3']) expect(parseRecords(broken)).toEqual(EMPTY_RECORDS)
    expect(parseRecords('{"voyages":4,"deepest":"x","battlesWon":-2,"bossKills":[1],"clears":3,"cards":[1,"a","a"],"relics":{}}')).toEqual({
      ...EMPTY_RECORDS,
      voyages: 4,
      cards: ['a'],
    })
  })
})

it('戦績の画面には進行をリセットするボタンがあり、押しただけでは消さずに、まずたずねる', () => {
  const html = (onReset?: () => void) => renderToStaticMarkup(createElement(RecordsModal, { records: EMPTY_RECORDS, onReset, onClose: () => {} }))
  expect(html(() => {})).toContain('進行をリセット')
  expect(html(() => {})).not.toContain('すべて消してやり直す')
  expect(html()).not.toContain('進行をリセット')
})
