import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EnemyArt } from '../components/EnemyArt'
import { ENCOUNTER_POOLS, ENCOUNTERS, ENEMIES } from '../data/enemies'
import { ROLES } from '../data/roles'
import { THEMES } from '../data/themes'
import { ACT_LAYERS, LAYERS } from '../data/voyage'
import { WORLDS } from '../data/worlds'
import { autoPlay, setSail, winRate } from './autoplay'
import { startBattle, upcomingUltimate } from './battle'
import { describeIntent } from './describe'
import { initialState, reducer } from './engine'
import type { GameState, WorldType } from './types'
import { turnsToBonusEnergy } from './worldRules'

const MAX_HP = ROLES.pirate.maxHp

/** その世界での戦闘。倒れないようHPを増やし、レリックは外す */
function battleIn(worldType: WorldType, relics: string[] = [], encounterId = 'rust-crab'): GameState {
  const state = structuredClone(setSail(1, worldType))
  state.run.relics = relics
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  state.battle!.player.hp = 999
  return state
}
const endTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })

/** 何も使わずにターンを終え続けたときの、各ターン開始時のエナジー */
function energies(state: GameState, turns: number): number[] {
  return Array.from({ length: turns }, (_, i) => {
    if (i > 0) state = endTurn(state)
    return state.battle!.energy
  })
}

describe('世界の選択', () => {
  it('選んだ世界は航海中ずっと残り、家に帰ると大海原に戻る', () => {
    for (const worldType of ['ocean', 'dungeon', 'fantasy', 'wasteland', 'odyssey'] as const) {
      const ended = autoPlay(5, worldType, (state) => expect(state.run.worldType).toBe(worldType))
      expect(reducer(ended, { type: 'GO_HOME' }).run).toEqual(initialState.run)
    }
  })

  it('大海原では、これまでと同じルールで進む', () => {
    expect(energies(battleIn('ocean'), 4)).toEqual([3, 3, 3, 3])
    const { battle, run } = battleIn('ocean')
    expect(battle!.player.statuses).toEqual({})
    expect(run.maxHp).toBe(MAX_HP)
  })
})

describe('深淵のダンジョン', () => {
  it('3・6・9ターン目だけ、エナジーが1多い', () => {
    expect(energies(battleIn('dungeon'), 9)).toEqual([3, 3, 4, 3, 3, 4, 3, 3, 4])
    const { run } = battleIn('dungeon')
    expect([1, 2, 3, 4].map((turn) => turnsToBonusEnergy(run, turn))).toEqual([2, 1, 0, 2])
  })

  it('レリックのエナジーとは別に数え、同じターンなら両方もらえる', () => {
    expect(energies(battleIn('dungeon', ['tide-bottle']), 3)).toEqual([3, 3, 5])
  })

  it('呪いは最初からかかり、敵のターンを含めて消えず、増え続けもしない', () => {
    let state = battleIn('dungeon')
    for (let turn = 0; turn < 5; turn++) {
      expect(state.battle!.player.statuses.curse).toBe(1)
      state = reducer(state, { type: 'END_TURN' })
      expect(state.battle!.player.statuses.curse).toBe(1)
      state = reducer(state, { type: 'ENEMY_ACT' })
    }
  })

  it('敵から受けた呪いは減っていき、1で止まる', () => {
    let state = battleIn('dungeon')
    state.battle!.player.statuses.curse = 3
    const seen = [1, 2, 3].map(() => (state = endTurn(state)).battle!.player.statuses.curse)
    expect(seen).toEqual([2, 1, 1])
  })

  it('得るブロックが0.75倍になり、開戦時のレリックにも効く', () => {
    const state = battleIn('dungeon', ['old-lantern'])
    expect(state.battle!.player.block).toBe(4)
    state.battle!.player.block = 0
    state.battle!.hand = [{ uid: 9000, cardId: 'coral-shield' }]
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 }).battle!.player.block).toBe(6)
  })
})

describe('魔法のファンタジー世界', () => {
  it('余ったエナジーだけを次のターンに持ち越す', () => {
    const state = battleIn('fantasy')
    expect(energies(state, 3)).toEqual([3, 6, 9])
    state.battle!.energy = 1
    expect(endTurn(state).battle!.energy).toBe(4)
  })

  it('エナジーは次の戦闘には持ち越さない', () => {
    const state = structuredClone(endTurn(battleIn('fantasy')))
    startBattle(state, 'lamp-jelly')
    expect(state.battle!.energy).toBe(3)
  })

  it('最大HPが10低い状態で始まり、次の航海には影響しない', () => {
    const { run } = setSail(1, 'fantasy')
    expect([run.hp, run.maxHp]).toEqual([MAX_HP - 10, MAX_HP - 10])
    expect(battleIn('fantasy').battle!.player.maxHp).toBe(MAX_HP - 10)
    expect(setSail(1, 'ocean').run.maxHp).toBe(MAX_HP)
  })
})

describe('ダンジョンの魔物', () => {
  const pools = ENCOUNTER_POOLS.dungeon
  const enemiesOf = (ids: string[]) => new Set(ids.flatMap((id) => ENCOUNTERS[id].enemies.map((enemy) => enemy.id)))

  it('通常6種・エリート2種・ボス2種がいて、海の敵とは重ならない', () => {
    expect([...enemiesOf([...pools.shallow, ...pools.deep])]).toHaveLength(6)
    expect([pools.elite.length, pools.boss.length]).toEqual([2, 2])
    const ocean = enemiesOf(Object.values(ENCOUNTER_POOLS.ocean).flat())
    for (const id of enemiesOf(Object.values(pools).flat())) expect(ocean.has(id), id).toBe(false)
  })

  it('どの世界でも、航海中はその世界の敵だけが出て、ボスは2種とも現れる', () => {
    for (const worldType of ['ocean', 'dungeon', 'fantasy'] as const) {
      const allowed = Object.values(ENCOUNTER_POOLS[worldType]).flat()
      const bosses = new Set<string>()
      for (let seed = 1; seed <= 25; seed++) {
        autoPlay(seed, worldType, ({ battle, run }) => {
          if (battle && !allowed.includes(battle.encounterId)) throw new Error(`${worldType} に ${battle.encounterId}`)
          bosses.add(run.map.bosses[2])
        })
      }
      expect([...bosses].sort()).toEqual([...ENCOUNTER_POOLS[worldType].boss].sort())
    }
  })

  it('敵の絵がすべてそろっている', () => {
    const empty = renderToStaticMarkup(createElement(EnemyArt, { id: 'いない敵' }))
    for (const id of Object.keys(ENEMIES)) {
      expect(renderToStaticMarkup(createElement(EnemyArt, { id })).length, id).toBeGreaterThan(empty.length + 300)
    }
  })

  it('解けない呪いと重なって無駄になる「呪い」は使わない', () => {
    for (const id of enemiesOf(Object.values(pools).flat())) {
      const effects = ENEMIES[id].moves.flatMap((move) => move.effects)
      expect(effects.some((e) => e.kind === 'status' && e.status === WORLDS.dungeon.rules.lastingStatus), id).toBe(false)
    }
  })

  it('ミミックは最初に守りを固め、次のターンに大ダメージを放つ', () => {
    let state = battleIn('dungeon', [], 'chest-mimic')
    state = endTurn(state)
    expect(state.battle!.enemies[0].block).toBeGreaterThanOrEqual(12)
    expect(state.battle!.player.hp).toBe(999)
    expect(endTurn(state).battle!.player.hp).toBeLessThanOrEqual(999 - 15)
  })

  it('ドラゴンのブレスは3ターンごとで、エナジーが増えるターンと必ず重なる', () => {
    let state = battleIn('dungeon', [], 'ancient-dragon')
    for (let turn = 1; turn <= 9; turn++) {
      expect(upcomingUltimate(state.battle!.enemies[0])).toEqual({
        name: '業火のブレス',
        turns: turnsToBonusEnergy(state.run, turn),
      })
      state = endTurn(state)
    }
  })

  it('ミノタウロスは毎ターン筋力が上がっていく', () => {
    let state = battleIn('dungeon', [], 'minotaur')
    let strength = 0
    for (let turn = 1; turn <= 9; turn++) {
      state = endTurn(state)
      const now = state.battle!.enemies[0].statuses.strength!
      expect(now).toBeGreaterThan(strength)
      strength = now
    }
  })

  it('死の呪いは、呪いより先にブロックを減らし、毎ターン弱まる', () => {
    const state = structuredClone(battleIn('dungeon'))
    state.battle!.player.statuses.doom = 3
    state.battle!.hand = [{ uid: 9000, cardId: 'coral-shield' }]
    // (8 - 3) × 0.75 の切り捨て
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 }).battle!.player.block).toBe(3)
    expect(reducer(state, { type: 'END_TURN' }).battle!.player.statuses).toMatchObject({ doom: 2, curse: 1 })
  })
})

describe('ファンタジー世界の魔獣', () => {
  const pools = ENCOUNTER_POOLS.fantasy
  const enemiesOf = (ids: string[]) => new Set(ids.flatMap((id) => ENCOUNTERS[id].enemies.map((enemy) => enemy.id)))

  it('通常6種・エリート2種・ボス2種がいて、ほかの世界の敵とは重ならない', () => {
    expect([...enemiesOf([...pools.shallow, ...pools.deep])]).toHaveLength(6)
    expect([pools.elite.length, pools.boss.length]).toEqual([2, 2])
    const others = enemiesOf([...Object.values(ENCOUNTER_POOLS.ocean), ...Object.values(ENCOUNTER_POOLS.dungeon)].flat())
    for (const id of enemiesOf(Object.values(pools).flat())) expect(others.has(id), id).toBe(false)
  })

  it('聖騎士は、どのターンも必ずブロックを張る', () => {
    let state = battleIn('fantasy', [], 'silver-paladin')
    for (let turn = 0; turn < 6; turn++) {
      state = endTurn(state)
      expect(state.battle!.enemies[0].block).toBeGreaterThanOrEqual(8)
    }
  })

  it('セラフィムは裁きの雷を4ターン前から予告する', () => {
    let state = battleIn('fantasy', [], 'seraphim')
    for (const turns of [4, 3, 2, 1, 0]) {
      expect(upcomingUltimate(state.battle!.enemies[0])).toEqual({ name: '裁きの雷', turns })
      state = endTurn(state)
    }
  })

  it('ゼウスは反動のあと1ターンだけ弱体になり、そこへ持ち越したエナジーをぶつけられる', () => {
    let state = battleIn('fantasy', [], 'zeus')
    const vulnerable = [1, 2, 3, 4, 5, 6].map((turn) => {
      if (turn > 1) state = endTurn(state)
      return state.battle!.enemies[0].statuses.vulnerable ?? 0
    })
    expect(vulnerable).toEqual([0, 0, 0, 0, 1, 0])
    // 何も使わなければ、6ターン目には18たまっている
    expect(state.battle!.energy).toBe(18)
    const recoil = ENEMIES.zeus.moves[3].effects
    const { player, enemies } = state.battle!
    expect(describeIntent(recoil, { self: enemies[0], foe: player }).at(-1)!.text).toBe('自身に弱体2')
    const { 'abyss-overlord': _, ...known } = ENEMIES
    expect(Math.max(...Object.values(known).map((enemy) => enemy.maxHp))).toBe(ENEMIES.zeus.maxHp)
  })

  it('景色は、第1幕が草原、第2幕が森、第3幕が雲上、最後のボスが神殿', () => {
    const stages = Array.from({ length: LAYERS }, (_, layer) => THEMES.fantasy.climb!.stage(layer))
    expect(stages).toEqual([
      ...Array(ACT_LAYERS).fill('meadow'),
      ...Array(ACT_LAYERS).fill('forest'),
      ...Array(ACT_LAYERS - 1).fill('cloud'),
      'temple',
    ])
  })
})

it.each(['dungeon', 'fantasy'] as const)('異世界 %s も最後まで進め、勝ち負けの両方が起こる', (worldType) => {
  const runs = Array.from({ length: 300 }, (_, i) => autoPlay(i + 1, worldType))
  const rate = winRate(runs)
  const defeats: Record<string, number> = {}
  for (const { phase, battle } of runs) {
    if (phase === 'defeat') defeats[battle!.encounterId] = (defeats[battle!.encounterId] ?? 0) + 1
  }
  console.log(`勝率 ${WORLDS[worldType].name} ${Math.round(rate * 100)}%(${runs.length})`)
  console.log('敗北した相手', JSON.stringify(defeats))
  expect(rate).toBeGreaterThan(0.08)
  expect(rate).toBeLessThan(0.7)
}, 60_000)
