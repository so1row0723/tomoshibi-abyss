import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GuideModal } from '../components/GuideModal'
import { RecordsModal } from '../components/RecordsModal'
import { SecretCutIn } from '../components/SecretCutIn'
import { SetupModal } from '../components/SetupModal'
import { ROLE_LIST } from '../data/roles'
import { WORLD_LIST } from '../data/worlds'
import { initialState, reducer } from './engine'
import { advanceRecords, clearKey, clearProgress, EMPTY_RECORDS, isLocked, openRoles, parseRecords, type Records, secretProgress, unlockSecret } from './records'
import { DEFAULT_SETUP } from './setup'
import type { GameState, Phase } from './types'

const NAME = 'ヤサグレ元戦隊グリーン'
const at = (phase: Phase, worldType: GameState['run']['worldType'], boss = false) => {
  const state = structuredClone(initialState)
  state.phase = phase
  state.run.worldType = worldType
  state.run.role = 'engineer'
  state.battle = { encounterId: 'abyss-overlord', hand: [] } as unknown as GameState['battle']
  if (boss) state.reward = { boss: true } as unknown as GameState['reward']
  return state
}
const unlocked = unlockSecret(EMPTY_RECORDS, 'ranger')
/** はじめから選べる役職のうち、except 以外の全員で、その世界を制覇した記録 */
const crew = (world: string, except?: string): Records => ({
  ...EMPTY_RECORDS,
  clears: Object.fromEntries(ROLE_LIST.filter(({ id, secret }) => !secret && id !== except).map(({ id }) => [clearKey(id, world), 1])),
})

describe('隠し役職の解放', () => {
  it('はじめはグリーンだけが選べない', () => {
    expect(ROLE_LIST.filter(({ id }) => isLocked(EMPTY_RECORDS, id)).map(({ id }) => id)).toEqual(['ranger'])
    expect(isLocked(EMPTY_RECORDS, DEFAULT_SETUP.role)).toBe(false)
  })

  it('ほかの全役職で世紀末を制覇した瞬間に、解放される', () => {
    const last = crew('wasteland', 'engineer')
    expect(secretProgress(last, 'ranger')).toEqual({ done: ROLE_LIST.length - 2, total: ROLE_LIST.length - 1 })
    const won = advanceRecords(last, at('battle', 'wasteland'), at('victory', 'wasteland'))
    expect(won.unlocked).toEqual(['ranger'])
    // 保存して読み戻しても残り、もう一度勝っても増えない
    const again = advanceRecords(parseRecords(JSON.stringify(won)), at('battle', 'wasteland'), at('victory', 'wasteland'))
    expect(again.unlocked).toEqual(['ranger'])
  })

  it('1人でも足りないとき、途中の幕のボス、敗北、ほかの世界の制覇では解放されない', () => {
    const last = crew('wasteland', 'engineer')
    const fight = at('battle', 'wasteland')
    for (const after of [at('reward', 'wasteland', true), at('defeat', 'wasteland')]) {
      expect(advanceRecords(last, fight, after).unlocked).toEqual([])
    }
    expect(advanceRecords(crew('wasteland', 'pirate'), fight, at('victory', 'wasteland')).unlocked).toEqual([])
    for (const { id } of WORLD_LIST.filter((world) => world.id !== 'wasteland')) {
      expect(isLocked(advanceRecords(crew(id), at('battle', id), at('victory', id)), 'ranger')).toBe(true)
    }
  })

  it('前の条件で解放した人は、そのまま使える', () => {
    const before = parseRecords(JSON.stringify({ clears: { [clearKey('pirate', 'odyssey')]: 1 }, unlocked: ['ranger'] }))
    expect(isLocked(advanceRecords(before, initialState, reducer(initialState, { type: 'GO_HOME' })), 'ranger')).toBe(false)
  })

  it('この機能ができる前に制覇していた記録は、家に帰ったときに解放される', () => {
    const old = parseRecords(JSON.stringify({ voyages: 3, clears: crew('wasteland').clears }))
    expect(old.unlocked).toEqual([])
    const home = advanceRecords(old, initialState, reducer(initialState, { type: 'GO_HOME' }))
    expect(home.unlocked).toEqual(['ranger'])
  })

  it('壊れた記録や、もうない役職の id でも止まらない', () => {
    expect(parseRecords('{"unlocked":"ranger"}').unlocked).toEqual([])
    expect(openRoles(parseRecords('{"unlocked":["nobody"]}'))).toHaveLength(ROLE_LIST.length - 1)
  })

  it('制覇の数は、選べる役職だけで数える', () => {
    const worlds = WORLD_LIST.filter(({ secret }) => !secret).length
    expect(clearProgress(EMPTY_RECORDS).total).toBe((ROLE_LIST.length - 1) * worlds)
    expect(clearProgress(unlocked).total).toBe(ROLE_LIST.length * worlds)
  })
})

describe('隠し役職の見え方', () => {
  const none = () => {}
  const setup = (records: Records) =>
    renderToStaticMarkup(createElement(SetupModal, { records, setup: DEFAULT_SETUP, onChange: none, onUnlock: none, onDepart: none, onClose: none }))

  it('解放するまでは「🔒 ？？？」の枠になり、名前はどこにも出ない', () => {
    expect(setup(EMPTY_RECORDS)).toContain('🔒 ？？？')
    expect(setup(EMPTY_RECORDS)).toContain('（ほかの全役職で世紀末を制覇で解放）')
    expect(setup(crew('wasteland', 'pirate')).replace(/<[^>]+>/g, '')).toContain(`${ROLE_LIST.length - 2} / ${ROLE_LIST.length - 1}人`)
    const screens = [
      setup(EMPTY_RECORDS),
      renderToStaticMarkup(createElement(GuideModal, { onClose: none })),
      renderToStaticMarkup(createElement(RecordsModal, { records: EMPTY_RECORDS, onClose: none })),
    ]
    for (const html of screens) expect(html).not.toContain(NAME)
  })

  it('解放すると、ほかの役職と同じように選べる', () => {
    expect(setup(unlocked)).toContain('value="ranger"')
    expect(setup(unlocked)).not.toContain('（ほかの全役職で世紀末を制覇で解放）')
    expect(renderToStaticMarkup(createElement(RecordsModal, { records: unlocked, onClose: none }))).toContain(NAME)
  })

  it('乱入では、せりふと参戦のロゴとボタンが出る', () => {
    const html = renderToStaticMarkup(createElement(SecretCutIn, { role: 'ranger', onDone: none }))
    expect(html).toContain('……はぁ。全員であの世紀末を越えてくる物好きがいるとはな。……ま、俺も暇だし、ちょっとだけ手を貸してやるよ')
    expect(html.replace(/<[^>]+>/g, '')).toContain(`🎉 隠し役職『${NAME}』が参戦！！`)
    expect(html).toContain('ホームへ戻る')
  })
})
