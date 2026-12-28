import { describe, expect, it } from 'vitest'
import { CARDS } from '../data/cards'
import { ENCOUNTER_POOLS, ENEMIES } from '../data/enemies'
import { BOSS_RELICS, relicPool, RELICS } from '../data/relics'
import { THEMES } from '../data/themes'
import { ACT_LAYERS, ACTS, BOSS_TIERS } from '../data/voyage'
import { autoPlay, setSail } from './autoplay'
import { maxEnergy, startBattle } from './battle'
import { reducer, repairAmount } from './engine'
import { mapAct, reachableNodes } from './map'
import { advanceRecords, EMPTY_RECORDS } from './records'
import { handCard } from './relicRules'
import { rollCards } from './rewards'
import type { CardInstance, GameState } from './types'

const at = (layer: number, edit: (state: GameState) => void = () => {}) => {
  const state = structuredClone(setSail(1))
  state.run.path = [state.run.map.nodes.find((node) => node.layer === layer)!.id]
  edit(state)
  return state
}
const deal = (state: GameState, ids: string[]) =>
  (state.battle!.hand = ids.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId })))
/** その幕のボスを、あと一撃で倒せるところから倒す */
function beatBoss(act: number, edit: (state: GameState) => void = () => {}) {
  const state = at(act * ACT_LAYERS + ACT_LAYERS - 1, edit)
  startBattle(state, state.run.map.bosses[act])
  deal(state, ['harpoon'])
  state.battle!.enemies[0].hp = 1
  return { before: state, after: reducer(state, { type: 'PLAY_CARD', uid: 9000 }) }
}
/** レリックを1つだけ持つ戦闘 */
const holding = (relics: string[], encounterId = 'lamp-jelly') => {
  const state = at(0, (s) => (s.run.relics = relics))
  startBattle(state, encounterId)
  return state
}

describe('3つの幕', () => {
  it('どの世界にも、3幕分の名前と文がある', () => {
    for (const { acts } of Object.values(THEMES)) {
      expect(acts).toHaveLength(ACTS)
      expect(new Set(acts.map(({ name }) => name)).size).toBe(ACTS)
    }
  })

  it('第1幕と第2幕のボスを倒すと、回復して、3つのボスレリックから選び、続けてカードを選ぶ', () => {
    for (const act of [0, 1]) {
      const { after } = beatBoss(act, (s) => (s.run.hp = 10))
      const { reward, run } = after
      expect(after.phase).toBe('reward')
      expect(reward!.boss).toEqual({ act, healed: Math.ceil(run.maxHp * 0.5) })
      expect(run.hp).toBe(10 + reward!.boss!.healed)
      expect(new Set(reward!.relics).size).toBe(3)
      for (const id of reward!.relics) expect(BOSS_RELICS).toContain(id)
      for (const id of reward!.cards) expect(CARDS[id].rarity).not.toBe('common')
      const taken = reducer(after, { type: 'PICK_RELIC', relicId: reward!.relics[2] })
      expect(taken.run.relics.at(-1)).toBe(reward!.relics[2])
      expect(taken.phase).toBe('reward')
      const next = reducer(taken, { type: 'PICK_REWARD', cardId: null })
      expect(next.phase).toBe('map')
      expect(mapAct(next.run)).toBe(act + 1)
      for (const id of reachableNodes(next.run)) expect(next.run.map.nodes[id].layer).toBe((act + 1) * ACT_LAYERS)
    }
  })

  it('回復は最大HPを超えず、持っているボスレリックは二度と出ない', () => {
    const { after } = beatBoss(0, (s) => (s.run.relics = BOSS_RELICS.slice(0, 4)))
    expect(after.run.hp).toBe(after.run.maxHp)
    expect([...after.reward!.relics].sort()).toEqual(BOSS_RELICS.slice(4).sort())
  })

  it('ボスレリックは受け取らずに進めるが、普通のレリックは断れない', () => {
    const { after } = beatBoss(0)
    const skipped = reducer(after, { type: 'PICK_RELIC', relicId: null })
    expect(skipped.run.relics).toEqual(after.run.relics)
    expect(skipped.reward!.relics).toEqual([])
    expect(reducer(skipped, { type: 'PICK_RELIC', relicId: null })).toBe(skipped)
    const elite = structuredClone(after)
    delete elite.reward!.boss
    expect(reducer(elite, { type: 'PICK_RELIC', relicId: null })).toBe(elite)
  })

  it('最後のボスを倒したときだけ制覇になり、撃破数はどの幕でも増える', () => {
    let records = EMPTY_RECORDS
    for (const act of [0, 1, 2]) {
      const { before, after } = beatBoss(act)
      records = advanceRecords(records, before, after)
      expect(records.bossKills[before.battle!.encounterId]).toBe(1)
      expect(Object.keys(records.clears)).toEqual(act === 2 ? ['pirate/ocean'] : [])
    }
  })

  it('幕ごとに相手の顔ぶれが変わり、ボスは後の幕ほど強い', () => {
    for (const world of ['ocean', 'dungeon', 'fantasy'] as const) {
      const pools = ENCOUNTER_POOLS[world]
      const allowed = [[...pools.shallow, ...pools.deep], pools.outer, pools.abyss]
      for (let seed = 1; seed <= 12; seed++) {
        autoPlay(seed, world, ({ phase, battle, run }) => {
          if (phase !== 'battle') return
          const { type, layer } = run.map.nodes[run.path.at(-1)!]
          const act = Math.floor(layer / ACT_LAYERS)
          if (type === 'battle') expect(allowed[act]).toContain(battle!.encounterId)
          if (type === 'boss') {
            const { enemyId, maxHp } = battle!.enemies[0]
            expect(enemyId).toBe(run.map.bosses[act])
            expect(maxHp).toBe(Math.round(ENEMIES[enemyId].maxHp * BOSS_TIERS[act].hp))
          }
        })
      }
    }
  })

  it('幕が進むほど、報酬と店にアンコモンとレアが出やすくなる', () => {
    const share = (layer: number) => {
      const seen = { common: 0, uncommon: 0, rare: 0 }
      const state = at(layer)
      for (let i = 0; i < 1500; i++) for (const id of rollCards(state, 3)) seen[CARDS[id].rarity]++
      return { common: seen.common / 45, uncommon: seen.uncommon / 45, rare: seen.rare / 45 }
    }
    const acts = [0, 10, 20].map(share)
    console.log('幕ごとのレア度%', JSON.stringify(acts.map((act) => Object.values(act).map(Math.round))))
    for (const i of [1, 2]) {
      expect(acts[i].rare).toBeGreaterThan(acts[i - 1].rare)
      expect(acts[i].common).toBeLessThan(acts[i - 1].common)
      expect(acts[i].uncommon + acts[i].rare).toBeGreaterThan(acts[i - 1].uncommon + acts[i - 1].rare)
    }
  })
})

describe('ボスレリック', () => {
  it('5種類以上あり、宝箱や店には出ない', () => {
    expect(BOSS_RELICS.length).toBeGreaterThanOrEqual(5)
    for (const id of BOSS_RELICS) {
      expect(RELICS[id].boss).toBe(true)
      expect(relicPool('pirate')).not.toContain(id)
    }
  })

  it('深淵の心臓は毎ターンのエナジーを1増やし、敵すべてに筋力1を与える', () => {
    const state = holding(['abyss-heart'], 'moray-pair')
    expect(state.battle!.energy).toBe(4)
    expect(state.battle!.enemies.map(({ statuses }) => statuses.strength)).toEqual([1, 1])
    const next = reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
    expect(next.battle!.energy).toBe(4)
    expect(next.battle!.enemies[0].statuses.strength).toBe(1)
  })

  it('渇きの聖杯はエナジーを増やすかわりに、休憩所で回復できない', () => {
    const state = at(8, (s) => Object.assign(s.run, { hp: 10, relics: ['dry-grail'] }))
    state.phase = 'rest'
    expect(maxEnergy(state.run)).toBe(4)
    expect(repairAmount(state.run)).toBe(0)
    expect(reducer(state, { type: 'REPAIR' })).toMatchObject({ phase: 'map', run: { hp: 10 } })
  })

  it('嵐の舵輪は、毎ターン手札を2枚増やす', () => {
    expect(holding(['tempest-helm']).battle!.hand).toHaveLength(7)
  })

  it('混沌の賽は、引いたカードのコストを0〜2に変え、その数字のとおりに払う', () => {
    const seen = new Set<number>()
    for (let seed = 1; seed <= 30; seed++) {
      const state = at(0, (s) => Object.assign(s, { rng: seed, run: { ...s.run, relics: ['chaos-dice'] } }))
      startBattle(state, 'lamp-jelly')
      const battle = state.battle!
      expect(battle.hand).toHaveLength(6)
      for (const card of battle.hand) seen.add(handCard(battle, card).cost)
      const [first] = battle.hand
      const paid = reducer(state, { type: 'PLAY_CARD', uid: first.uid })
      expect(paid.battle!.energy).toBe(3 - handCard(battle, first).cost)
    }
    expect([...seen].sort()).toEqual([0, 1, 2])
  })

  it('混沌の賽でも、使えない呪いカードは使えないまま', () => {
    const state = at(0, (s) => {
      s.run.relics = ['chaos-dice']
      s.run.deck = [{ uid: 9000, cardId: 'seasickness' }]
    })
    startBattle(state, 'lamp-jelly')
    expect(state.battle!.costs).toEqual({})
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 })).toBe(state)
  })

  it('海神の三叉槍は、攻撃カードだけを1.5倍にする', () => {
    const state = holding(['sea-god-trident'])
    deal(state, ['harpoon', 'brace'])
    const hp = state.battle!.enemies[0].hp
    const struck = reducer(state, { type: 'PLAY_CARD', uid: 9000 })
    expect(struck.battle!.enemies[0].hp).toBe(hp - 9)
    expect(reducer(struck, { type: 'PLAY_CARD', uid: 9001 }).battle!.player.block).toBe(5)
  })

  it('不沈の竜骨は、最初に12ブロックを得て、30まで持ち越す', () => {
    const state = holding(['unsinkable-keel'])
    expect(state.battle!.player.block).toBe(12)
    state.battle!.player.block = 200
    expect(reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' }).battle!.player.block).toBe(30)
  })
})
