import { describe, expect, it } from 'vitest'
import { CARDS, rewardPool } from '../data/cards'
import { setSail } from '../game/autoplay'
import { startBattle } from '../game/battle'
import { describeCard } from '../game/describe'
import { applyEffects } from '../game/effects'
import { reducer } from '../game/engine'
import type { GameState, WorldType } from '../game/types'
import { beatAt, hitAt } from './impact'
import { CHARGE_MS, FLY_MS, GAP_MS, impactDelay, WINDUP_MS } from './timing'
import { unitActs } from './unitMotion'

type Battle = NonNullable<GameState['battle']>

function battleWith(world: WorldType, encounterId: string, setup: (battle: Battle) => void = () => {}) {
  const state = structuredClone(setSail(1, world))
  state.run.relics = []
  startBattle(state, encounterId)
  setup(state.battle!)
  return state
}
const enemyTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' }).battle!.popups
const play = (state: GameState, cardId: string) => {
  state.battle!.hand = [{ cardId, uid: 900 }]
  return reducer(state, { type: 'PLAY_CARD', uid: 900 }).battle!.popups
}

describe('体の動き', () => {
  it('攻撃カードでは主人公が振り、当たる瞬間に敵がのけぞる', () => {
    const popups = play(battleWith('ocean', 'rust-crab'), 'harpoon')
    // カードが中央から飛び出すのと同時に振り始める
    expect(unitActs(popups, 'player')).toEqual([{ pose: 'attacking', at: CHARGE_MS }])
    expect(unitActs(popups, 0)).toMatchObject([{ pose: 'hit', at: FLY_MS, tone: 'damage' }])
  })

  it('全体攻撃は、1回の振りで、生きている敵全員に同時に当たる', () => {
    const { battle } = battleWith('ocean', 'rust-crab', (b) => {
      b.enemies = [b.enemies[0], structuredClone(b.enemies[0]), structuredClone(b.enemies[0]), structuredClone(b.enemies[0])]
      b.enemies[1].block = 2
      b.enemies[2].hp = 0
    })
    const state = { ...battleWith('ocean', 'rust-crab'), battle }
    applyEffects(state, 'player', 0, [{ kind: 'damage', amount: 5, times: 2, all: true }])
    const { popups, enemies } = battle!
    const full = enemies[0].maxHp
    expect(enemies.map(({ hp }) => hp)).toEqual([full - 10, full - 8, 0, full - 10])
    expect(unitActs(popups, 'player').map(({ at }) => at)).toEqual([CHARGE_MS, CHARGE_MS + 150])
    for (const foe of [0, 1, 3]) expect(unitActs(popups, foe).map(({ at }) => at)).toEqual([FLY_MS, FLY_MS + 150])
    expect(unitActs(popups, 2)).toEqual([])
    expect(popups.every(({ wide }) => wide)).toBe(true)
  })

  it('なぎ払いは、狙いに関係なく敵全員に当たる', () => {
    const state = battleWith('ocean', 'rust-crab', (b) => b.enemies.push(structuredClone(b.enemies[0])))
    const popups = play(state, 'sweep')
    expect(popups.map(({ unit, amount, wide }) => [unit, amount, wide])).toEqual([[0, 5, true], [1, 5, true]])
    expect(describeCard(CARDS.sweep)).toEqual(['全体に5ダメージ'])
    expect(rewardPool('pirate')).toContain('sweep')
  })

  it('連続攻撃は、1発ごとに0.15秒の間隔で振って当てる', () => {
    // 角ウサギの1手目は 2ダメージ×4
    const popups = enemyTurn(battleWith('fantasy', 'horned-rabbit'))
    const swings = unitActs(popups, 0).map(({ at }) => at)
    const hits = unitActs(popups, 'player').map(({ at }) => at)
    expect(swings).toHaveLength(4)
    expect(GAP_MS).toBe(150)
    for (let i = 0; i < 4; i++) {
      expect(hits[i]).toBe(hits[0] + i * 150)
      expect(swings[i]).toBe(hits[i] - WINDUP_MS)
    }
  })

  it('一部だけ防いだ1発は、1回の動きにまとめ、間隔も乱さない', () => {
    const popups = enemyTurn(battleWith('fantasy', 'horned-rabbit', (battle) => (battle.player.block = 3)))
    expect(popups.map(({ tone }) => tone)).toEqual(['guard', 'guard', 'damage', 'damage', 'damage'])
    expect(popups.map((_, i) => beatAt(popups, i))).toEqual([0, 1, 1, 2, 3])
    expect(hitAt(popups, popups.length)).toBe(impactDelay(4))
    expect(unitActs(popups, 0)).toHaveLength(4)
    expect(unitActs(popups, 'player').map(({ tone }) => tone)).toEqual(['guard', 'damage', 'damage', 'damage'])
  })

  it('防御や、数字の出ないカードでは構える', () => {
    expect(unitActs(play(battleWith('ocean', 'rust-crab'), 'brace'), 'player', true)).toMatchObject([{ pose: 'defending' }])
    expect(unitActs(play(battleWith('ocean', 'rust-crab'), 'deep-breath'), 'player', true)).toEqual([{ pose: 'defending', at: CHARGE_MS }])
  })

  it('毒などの時間経過では、だれも攻撃の動きをしない', () => {
    const popups = [{ id: 1, unit: 0, text: '', tone: 'poison', amount: 3 }] as Battle['popups']
    expect(unitActs(popups, 'player')).toEqual([])
    expect(unitActs(popups, 0)).toMatchObject([{ pose: 'hit', tone: 'poison' }])
  })
})
