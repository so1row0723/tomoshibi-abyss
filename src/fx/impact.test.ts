import { describe, expect, it } from 'vitest'
import { setSail } from '../game/autoplay'
import { startBattle } from '../game/battle'
import { reducer } from '../game/engine'
import type { GameState, Popup, WorldType } from '../game/types'
import { bubbleCount, enemyDelay, fallStart, hurtSpan, inputLockMs, isHeavy, isHurt, MAX_BUBBLES, outcomeDelay } from './impact'
import { DEFEAT_MS, ENEMY_DELAY_MS, FINISH_MS, HIT_SETTLE_MS, impactDelay } from './timing'

/** 敵の番が終わった直後の状態。角ウサギの1手目は 2ダメージ×4 */
function attacked(world: WorldType, encounterId: string, setup: (player: NonNullable<GameState['battle']>['player']) => void = () => {}) {
  const state = structuredClone(setSail(1, world))
  // 初期レリックのブロックで、最初の攻撃が防がれないようにする
  state.run.relics = []
  startBattle(state, encounterId)
  setup(state.battle!.player)
  return reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
}
const hit = (over: Partial<Popup> = {}): Popup => ({ id: 1, unit: 'player', text: '', tone: 'damage', amount: 5, ...over })

it('敵への重い一撃は15ダメージから。弱体の相手なら10から', () => {
  const heavy = (over: Partial<Popup>) => isHeavy(hit({ unit: 0, ...over }))
  expect([heavy({ amount: 14 }), heavy({ amount: 15 })]).toEqual([false, true])
  expect([heavy({ amount: 9, exposed: true }), heavy({ amount: 10, exposed: true })]).toEqual([false, true])
  // 自分の被弾、防がれた分、毒では揺らさない
  expect(heavy({ amount: 30, unit: 'player' })).toBe(false)
  expect(heavy({ amount: 30, tone: 'guard' })).toBe(false)
  expect(heavy({ amount: 30, tone: 'poison' })).toBe(false)
})

describe('泡の数', () => {
  it('HPが減るほど少なくなり、瀕死でもわずかに残って、倒れると止まる', () => {
    expect(bubbleCount(70, 70)).toBe(MAX_BUBBLES)
    const counts = Array.from({ length: 70 }, (_, i) => bubbleCount(70 - i, 70))
    expect(counts).toEqual([...counts].sort((a, b) => b - a))
    expect(bubbleCount(35, 70)).toBeLessThan(MAX_BUBBLES / 2)
    expect(bubbleCount(1, 70)).toBe(2)
    expect(bubbleCount(0, 70)).toBe(0)
  })
})

describe('被弾の演出', () => {
  it('HPが減った攻撃だけが対象で、防ぎきった攻撃・毒・敵への攻撃では起きない', () => {
    expect(isHurt(hit())).toBe(true)
    for (const other of [hit({ tone: 'guard' }), hit({ amount: 0 }), hit({ tone: 'poison' }), hit({ unit: 0 })]) {
      expect(hurtSpan([other])).toBeNull()
    }
  })

  it('連続攻撃は1つの赤いフチにまとまり、最後の1発が届くまで操作を受け付けない', () => {
    const { popups } = attacked('fantasy', 'horned-rabbit').battle!
    expect(popups.filter(isHurt)).toHaveLength(4)
    expect(hurtSpan(popups)).toEqual({ start: impactDelay(0), length: impactDelay(3) - impactDelay(0) })
    expect(inputLockMs(popups)).toBe(impactDelay(3) + HIT_SETTLE_MS)
  })

  it('全部防いだときは、フチは光らないが、攻撃が終わるまで操作は待つ', () => {
    const { popups } = attacked('fantasy', 'horned-rabbit', (player) => (player.block = 99)).battle!
    expect(hurtSpan(popups)).toBeNull()
    expect(inputLockMs(popups)).toBeGreaterThan(0)
  })

  it('自分がカードを使ったときは、操作を止めない', () => {
    expect(inputLockMs([hit({ unit: 0 }), hit({ tone: 'block' })])).toBe(0)
  })
})

it('敵が動くのは、砲台などの演出を見せ終わってから', () => {
  expect(enemyDelay([])).toBe(ENEMY_DELAY_MS)
  expect(enemyDelay([hit({ unit: 0 })])).toBe(ENEMY_DELAY_MS)
  const many = Array.from({ length: 6 }, () => hit({ unit: 0 }))
  expect(enemyDelay(many)).toBeGreaterThan(impactDelay(5) + 300)
})

describe('敗北の演出', () => {
  it('連続攻撃の途中で倒れたら、とどめの1発から数えて1.8秒後に結果へ移る', () => {
    const state = attacked('fantasy', 'horned-rabbit', (player) => (player.hp = 3))
    const { popups } = state.battle!
    expect(state.phase).toBe('defeat')
    // 2発目で倒れるので、残りの2発は当たらない
    expect(popups.filter(isHurt)).toHaveLength(2)
    expect(fallStart(popups)).toBe(impactDelay(1))
    expect(outcomeDelay(state.phase, popups)).toBe(impactDelay(1) + 1800)
    expect(DEFEAT_MS).toBe(1800)
  })

  it('演出の間は、どの操作をしても状態が変わらない', () => {
    const state = attacked('ocean', 'rust-crab', (player) => (player.hp = 0.5))
    if (state.phase !== 'defeat') throw new Error('倒れていない')
    for (const action of [{ type: 'END_TURN' }, { type: 'ENEMY_ACT' }, { type: 'SET_TARGET', target: 0 }] as const) {
      expect(reducer(state, action)).toBe(state)
    }
  })

  it('毒で倒れたときも演出が始まり、勝ったときの間は今までどおり', () => {
    expect(fallStart([hit({ tone: 'guard' }), hit({ tone: 'poison' })])).toBe(impactDelay(1))
    expect(outcomeDelay('victory', [hit({ unit: 0 })])).toBe(FINISH_MS)
  })
})
