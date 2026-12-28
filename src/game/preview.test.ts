import { describe, expect, it } from 'vitest'
import { setSail } from './autoplay'
import { startBattle } from './battle'
import { reducer } from './engine'
import { previewCard } from './preview'
import type { GameState } from './types'

function battleWith(cardId: string, edit: (state: GameState) => void = () => {}): GameState {
  const state = structuredClone(setSail())
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'lamp-jelly')
  state.battle!.hand = [{ uid: 9000, cardId }]
  state.battle!.enemies[0].hp = 40
  edit(state)
  return state
}

describe('カードの結果の予告', () => {
  it('ブロック・弱体・レリックを含めて、実際に使った結果と一致する', () => {
    const state = battleWith('hullbreaker', ({ run, battle }) => {
      run.relics = ['cracked-lens']
      battle!.enemies[0].block = 4
      battle!.enemies[0].statuses.vulnerable = 1
    })
    const after = previewCard(state, 9000)!
    expect(after).toEqual(reducer(state, { type: 'PLAY_CARD', uid: 9000 }).battle)
    // 9の1.5倍=13 から4を防ぎ、集光鏡の3が加わる
    expect(after.enemies[0].hp).toBe(40 - 9 - 3)
    expect(after.energy).toBe(1)
  })

  it('調べただけでは、今の状態は変わらない', () => {
    const state = battleWith('hullbreaker')
    const before = structuredClone(state)
    previewCard(state, 9000)
    expect(state).toEqual(before)
  })

  it('倒しきるときも、残りHP 0 の戦闘が返る', () => {
    const state = battleWith('hullbreaker', ({ battle }) => {
      battle!.enemies[0].hp = 3
    })
    expect(previewCard(state, 9000)!.enemies[0].hp).toBe(0)
  })

  it('エナジーが足りないカードと、手札にないカードは null', () => {
    const state = battleWith('hullbreaker', ({ battle }) => {
      battle!.energy = 1
    })
    expect(previewCard(state, 9000)).toBeNull()
    expect(previewCard(state, 1234)).toBeNull()
  })
})
