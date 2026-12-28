import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EventArt } from '../components/EventArt'
import { CARDS } from '../data/cards'
import { ENEMIES } from '../data/enemies'
import { EVENT_POOLS, EVENTS } from '../data/events'
import { relicPool, RELICS } from '../data/relics'
import { ROLE_LIST } from '../data/roles'
import { ENEMY_TIERS, LAYERS } from '../data/voyage'
import { setSail } from './autoplay'
import { nextEnemyMove, startBattle } from './battle'
import { reducer } from './engine'
import { blockedReason, MIN_MAX_HP, pickableCards, visibleChoices } from './events'
import { enemyTier } from './map'
import type { BaseWorld, GameState, NodeType, RoleId, WorldType } from './types'

const WORLDS = Object.keys(EVENT_POOLS) as BaseWorld[]

/** 指定した種類のマスに入ったところ */
function enter(type: NodeType, world: WorldType = 'ocean', role: RoleId = 'pirate', edit: (s: GameState) => void = () => {}) {
  const state = structuredClone(setSail(3, world, role))
  const { nodes } = state.run.map
  const node = nodes.find((n) => n.type === type)!
  state.run.path = [nodes.find((n) => n.next.includes(node.id))!.id]
  edit(state)
  return reducer(state, { type: 'TRAVEL', nodeId: node.id })
}

function meet(eventId: string, world: WorldType, role: RoleId, edit: (s: GameState) => void = () => {}) {
  const state = structuredClone(enter('event', world, role))
  state.event = { eventId, result: null }
  state.run.gold = 200
  edit(state)
  return state
}

const everyChoice = (check: (state: GameState, index: number) => void, edit?: (s: GameState) => void) => {
  for (const world of WORLDS)
    for (const { id: role } of ROLE_LIST)
      for (const { id } of EVENT_POOLS[world]) {
        const state = meet(id, world, role, edit)
        for (const { index } of visibleChoices(state.run, id)) check(state, index)
      }
}

const choose = (state: GameState, index: number) => {
  const picking = pickableCards(state.run, EVENTS[state.event!.eventId].choices[index])
  return reducer(state, { type: 'CHOOSE_EVENT', index, uid: picking?.cards[0]?.uid })
}

describe('未知の遭遇', () => {
  it('どの世界にも4〜5種類あり、どの役職でも2〜3択で、絵がある', () => {
    const empty = renderToStaticMarkup(createElement(EventArt, { id: 'ない出来事' }))
    for (const world of WORLDS) {
      const pool = EVENT_POOLS[world]
      expect(pool.length).toBeGreaterThanOrEqual(4)
      for (const { id } of pool) {
        expect(renderToStaticMarkup(createElement(EventArt, { id })).length, id).toBeGreaterThan(empty.length + 60)
        for (const { id: role } of ROLE_LIST) {
          const count = visibleChoices(setSail(1, world, role).run, id).length
          expect(count, `${id} ${role}`).toBeGreaterThanOrEqual(2)
          expect(count, `${id} ${role}`).toBeLessThanOrEqual(3)
        }
      }
      // 役職だけの選択肢が、どの世界にも、どの役職にもある
      for (const { id: role } of ROLE_LIST) expect(pool.some((e) => e.choices.some((c) => c.role === role))).toBe(true)
    }
    expect(Object.keys(EVENTS)).toHaveLength(Object.values(EVENT_POOLS).flat().length)
  })

  it('どの選択肢も、選ぶと結果が出て、海図に戻れる', () => {
    everyChoice((state, index) => {
      for (let rng = 1; rng <= 4; rng++) {
        const chosen = choose({ ...state, rng }, index)
        expect(chosen.event!.result!.text.length).toBeGreaterThan(5)
        expect(chosen.run.hp).toBeGreaterThan(0)
        expect(chosen.run.hp).toBeLessThanOrEqual(chosen.run.maxHp)
        expect(new Set(chosen.run.relics).size).toBe(chosen.run.relics.length)
        // 2回は選べない
        expect(choose(chosen, index)).toBe(chosen)
        expect(reducer(chosen, { type: 'LEAVE_EVENT' })).toMatchObject({ phase: 'map', event: null })
      }
    })
  })

  it('HP1・金貨0・強化済みのデッキでも、倒れることも、行き詰まることもない', () => {
    const ruined = (s: GameState) => {
      s.run.hp = 1
      s.run.gold = 0
      s.run.maxHp = MIN_MAX_HP
      for (const card of s.run.deck) card.upgraded = true
    }
    const open = new Map<string, number>()
    everyChoice((state, index) => {
      const key = `${state.event!.eventId} ${state.run.role}`
      const blocked = blockedReason(state.run, EVENTS[state.event!.eventId].choices[index])
      const after = choose(state, index)
      open.set(key, (open.get(key) ?? 0) + (blocked ? 0 : 1))
      if (blocked) expect(after).toBe(state)
      else {
        expect(after.run.hp).toBeGreaterThan(0)
        expect(after.run.maxHp).toBeGreaterThanOrEqual(MIN_MAX_HP)
        expect(after.run.gold).toBeGreaterThanOrEqual(0)
      }
    }, ruined)
    // 1つも選べなければ立ち去れ、選べるうちは立ち去れない
    everyChoice((state) => {
      const count = open.get(`${state.event!.eventId} ${state.run.role}`)!
      expect(reducer(state, { type: 'LEAVE_EVENT' }).phase).toBe(count === 0 ? 'map' : 'event')
    }, ruined)
  })

  it('何も選べないときだけ、選ばずに立ち去れる', () => {
    const forge = meet('forge-ruins', 'dungeon', 'assassin')
    expect(reducer(forge, { type: 'LEAVE_EVENT' })).toBe(forge)
    const stuck = meet('forge-ruins', 'dungeon', 'assassin', (s) => {
      s.run.hp = 1
      s.run.gold = 0
    })
    expect(reducer(stuck, { type: 'LEAVE_EVENT' }).phase).toBe('map')
  })

  it('書いてある通りの代償と報酬になる', () => {
    const ship = choose(meet('sunken-ship', 'ocean', 'pirate'), 0)
    expect(ship.run.hp).toBe(75 - 14)
    expect(RELICS[ship.run.relics.at(-1)!].rarity).toBe('rare')

    const altar = choose(meet('temple-altar', 'ocean', 'pirate'), 0)
    expect(altar.run).toMatchObject({ hp: 67, maxHp: 67, gold: 330 })

    const forge = meet('forge-ruins', 'dungeon', 'pirate')
    const { uid } = forge.run.deck[3]
    const honed = reducer(forge, { type: 'CHOOSE_EVENT', index: 1, uid })
    expect(honed.run.deck.filter((c) => c.upgraded).map((c) => c.uid)).toEqual([uid])
    expect(honed.run.gold).toBe(200 - 35)
    // カードを選ばなければ受け付けない
    expect(reducer(forge, { type: 'CHOOSE_EVENT', index: 1 })).toBe(forge)
    expect(reducer(forge, { type: 'CHOOSE_EVENT', index: 2, uid }).run.deck.some((c) => c.uid === uid)).toBe(false)
  })

  it('ほかの役職の選択肢は選べず、カードは今の役職のものが出る', () => {
    const index = EVENTS['fungus-cavern'].choices.findIndex((c) => c.role === 'assassin')
    const other = meet('fungus-cavern', 'dungeon', 'pirate')
    expect(reducer(other, { type: 'CHOOSE_EVENT', index })).toBe(other)
    for (let rng = 1; rng <= 40; rng++) {
      const after = choose({ ...meet('fungus-cavern', 'dungeon', 'assassin'), rng }, index)
      const def = CARDS[after.run.deck.at(-1)!.cardId]
      expect(def.rarity).toBe('rare')
      expect(['common', 'assassin', 'careful']).toContain(def.owner)
    }
  })

  it('一回りするまで、同じイベントは起きない', () => {
    const met = EVENT_POOLS.fantasy.slice(1).map(({ id }) => id)
    const state = enter('event', 'fantasy', 'pirate', (s) => (s.run.metEvents = met))
    expect(state.event!.eventId).toBe(EVENT_POOLS.fantasy[0].id)
  })
})

describe('秘宝の宝箱', () => {
  it('開けると金貨と、持っていないレリックを1つ得る', () => {
    const closed = enter('chest')
    expect(closed.phase).toBe('chest')
    // 開けるまでは立ち去れない
    expect(reducer(closed, { type: 'LEAVE_CHEST' })).toBe(closed)
    const opened = reducer(closed, { type: 'OPEN_CHEST' })
    expect(opened.run.relics).toHaveLength(closed.run.relics.length + 1)
    expect(opened.run.gold).toBeGreaterThan(closed.run.gold)
    expect(reducer(opened, { type: 'OPEN_CHEST' })).toBe(opened)
    // 続けて、アンコモン以上のカードを1枚選べる
    const offer = reducer(opened, { type: 'LEAVE_CHEST' })
    expect(offer).toMatchObject({ phase: 'reward', chest: null, reward: { gold: 0, relics: [] } })
    expect(offer.reward!.cards).toHaveLength(3)
    for (const id of offer.reward!.cards) expect(['uncommon', 'rare']).toContain(CARDS[id].rarity)
    const taken = reducer(offer, { type: 'PICK_REWARD', cardId: offer.reward!.cards[1] })
    expect(taken).toMatchObject({ phase: 'map', reward: null })
    expect(taken.run.deck.at(-1)!.cardId).toBe(offer.reward!.cards[1])
    expect(reducer(offer, { type: 'PICK_REWARD', cardId: null }).run.deck).toHaveLength(opened.run.deck.length)
  })

  it('レリックをすべて持っていれば、かわりに金貨を得る', () => {
    const opened = reducer(
      enter('chest', 'ocean', 'assassin', (s) => (s.run.relics = relicPool('assassin'))),
      { type: 'OPEN_CHEST' },
    )
    expect(opened.run.relics).toHaveLength(relicPool('assassin').length)
    expect(opened.chest!.gains.every((gain) => gain.kind === 'gold')).toBe(true)
  })
})

describe('敵の強さの段階', () => {
  it('奥へ進むほど強くなり、最初の段階は元の数値のまま', () => {
    const tiers = Array.from({ length: LAYERS }, (_, layer) => enemyTier(layer))
    expect(tiers[0]).toMatchObject({ hp: 1, attack: 1 })
    for (let i = 1; i < LAYERS; i++) {
      expect(tiers[i].hp).toBeGreaterThanOrEqual(tiers[i - 1].hp)
      expect(tiers[i].attack).toBeGreaterThanOrEqual(tiers[i - 1].attack)
    }
    expect(new Set(tiers).size).toBe(ENEMY_TIERS.length)
  })

  it('HPと、予告に出る攻撃の両方に効き、ブロックや状態異常は変わらない', () => {
    const at = (layer: number) => {
      const state = structuredClone(setSail(1))
      state.run.path = [state.run.map.nodes.find((n) => n.layer === layer)!.id]
      startBattle(state, 'white-shark')
      return state.battle!.enemies[0]
    }
    const last = LAYERS - 2
    const { hp, attack } = enemyTier(last)
    expect(at(0).maxHp).toBe(ENEMIES['white-shark'].maxHp)
    expect(at(last).maxHp).toBe(Math.round(ENEMIES['white-shark'].maxHp * hp))
    ENEMIES['white-shark'].moves.forEach((move, moveIndex) => {
      const scaled = nextEnemyMove({ ...at(last), moveIndex })
      move.effects.forEach((effect, i) =>
        expect(scaled.effects[i]).toEqual(
          effect.kind === 'damage' ? { ...effect, amount: Math.round(effect.amount * attack) } : effect,
        ),
      )
    })
  })
})
