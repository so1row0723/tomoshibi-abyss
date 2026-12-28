import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HomeScreen } from '../components/HomeScreen'
import { MapScreen } from '../components/MapScreen'
import { RecordsModal } from '../components/RecordsModal'
import { CARDS, UPGRADED_CARDS } from '../data/cards'
import { ENCOUNTER_POOLS, ENEMIES } from '../data/enemies'
import { ODYSSEY_ROUTE, ODYSSEY_TIERS } from '../data/odyssey'
import { BOSS_RELICS } from '../data/relics'
import { themeOf } from '../data/themes'
import { ACT_LAYERS } from '../data/voyage'
import { actsOf, layersOf, realmOf, WORLD_LIST } from '../data/worlds'
import { autoPlay, setSail } from './autoplay'
import { startBattle, upcomingUltimate } from './battle'
import { canUpgrade, cardOf, upgradedCopy } from './deck'
import { describeCard } from './describe'
import { reducer } from './engine'
import { enemyTier, mapAct, reachableNodes } from './map'
import { advanceRecords, clearedRoles, clearKey, EMPTY_RECORDS, type Records } from './records'
import type { CardInstance, GameState } from './types'

/** 指定した層にいるところ */
function at(layer: number, edit: (s: GameState) => void = () => {}) {
  const state = structuredClone(setSail(1, 'odyssey'))
  state.run.path = [state.run.map.nodes.find((n) => n.layer === layer)!.id]
  edit(state)
  return state
}

/** その幕のボスに勝った直後 */
function beatBoss(act: number) {
  const before = at(act * ACT_LAYERS + ACT_LAYERS - 1)
  startBattle(before, before.run.map.bosses[act])
  const { battle } = before
  battle!.enemies[0].hp = 1
  battle!.enemies[0].block = 0
  battle!.hand = [{ uid: 9000, cardId: 'harpoon' }]
  battle!.energy = 9
  before.run.hp = battle!.player.hp = 40
  return { before, after: reducer(before, { type: 'PLAY_CARD', uid: 9000, target: 0 }) }
}

describe('全5幕・50階層の縦断', () => {
  it('5幕50階層で、天空・森・海・地下・奈落の順に、もとの世界が替わる', () => {
    expect([actsOf('odyssey'), layersOf('odyssey')]).toEqual([5, 50])
    expect(ODYSSEY_ROUTE.map(({ world }) => world)).toEqual(['fantasy', 'fantasy', 'ocean', 'dungeon', 'dungeon'])
    const { map } = setSail(1, 'odyssey').run
    expect(new Set(map.nodes.map(({ layer }) => layer)).size).toBe(50)
    expect(map.nodes.filter(({ type }) => type === 'boss').map(({ layer }) => layer + 1)).toEqual([10, 20, 30, 40, 50])
    expect(map.bosses).toHaveLength(5)
    for (const { acts } of [themeOf('odyssey', 0)]) expect(new Set(acts.map(({ name }) => name)).size).toBe(5)
    // ほかの世界は、これまでどおり
    for (const { id, route } of WORLD_LIST) if (!route) expect([actsOf(id), realmOf(id, 1)]).toEqual([3, { world: id, look: 1, stage: 1 }])
  })

  it('航海中は、その幕の世界の、決められた顔ぶれだけが出る', () => {
    const tiers = [['shallow', 'deep'], ['outer'], ['abyss']] as const
    const bosses = ODYSSEY_ROUTE.map(() => new Set<string>())
    for (let seed = 1; seed <= 20; seed++) {
      autoPlay(seed, 'odyssey', ({ phase, battle, run }) => {
        run.map.bosses.forEach((id, act) => bosses[act].add(id))
        if (phase !== 'battle') return
        const { type, layer } = run.map.nodes[run.path.at(-1)!]
        const act = Math.floor(layer / ACT_LAYERS)
        const { world, stage } = ODYSSEY_ROUTE[act]
        const pools = ENCOUNTER_POOLS[world]
        const allowed = {
          battle: tiers[stage].flatMap((tier) => pools[tier]),
          elite: [...pools.elite, ...(act > 0 ? pools.champion : [])],
          boss: [run.map.bosses[act]],
        }[type as 'battle' | 'elite' | 'boss']
        if (!allowed.includes(battle!.encounterId)) throw new Error(`第${act + 1}幕に ${battle!.encounterId}`)
      })
    }
    expect(bosses.map((ids) => [...ids].sort())).toEqual(ODYSSEY_ROUTE.map((act) => act.bosses.map(({ id }) => id).sort()))
  })

  it('第1〜4幕のボスの後はボスレリックを選んで次の幕へ降り、第5幕だけが制覇になる', () => {
    let records: Records = EMPTY_RECORDS
    for (let act = 0; act < 5; act++) {
      const { before, after } = beatBoss(act)
      records = advanceRecords(records, before, after)
      expect(Object.keys(records.clears)).toEqual(act === 4 ? ['pirate/odyssey'] : [])
      if (act === 4) {
        expect(after.phase).toBe('victory')
        continue
      }
      expect(after.phase).toBe('reward')
      expect(after.reward!.boss!.healed).toBeGreaterThan(0)
      expect(after.reward!.relics).toHaveLength(3)
      for (const id of after.reward!.relics) expect(BOSS_RELICS).toContain(id)
      const next = reducer(reducer(after, { type: 'PICK_RELIC', relicId: after.reward!.relics[0] }), { type: 'PICK_REWARD', cardId: null })
      expect(next.phase).toBe('map')
      expect(mapAct(next.run)).toBe(act + 1)
      for (const id of reachableNodes(next.run)) expect(next.run.map.nodes[id].layer).toBe((act + 1) * ACT_LAYERS)
      const html = renderToStaticMarkup(createElement(MapScreen, { run: next.run, dispatch: () => {} }))
      expect(html).toContain(themeOf('odyssey', act + 1).acts[act + 1].name)
      expect(html).toContain('全5幕')
    }
  })

  it('敵は段階的に強くなり、第4幕と第5幕では、ほかの世界の最後より強い', () => {
    const tiers = Array.from({ length: 50 }, (_, layer) => enemyTier(layer, 'odyssey'))
    expect(new Set(tiers).size).toBe(ODYSSEY_TIERS.length)
    for (let i = 1; i < 50; i++) {
      expect(tiers[i].hp).toBeGreaterThanOrEqual(tiers[i - 1].hp)
      expect(tiers[i].attack).toBeGreaterThanOrEqual(tiers[i - 1].attack)
    }
    const others = enemyTier(29)
    expect(tiers[30].hp).toBeGreaterThan(others.hp)
    expect(tiers[30].attack).toBeGreaterThan(others.attack)
    const state = at(47)
    startBattle(state, 'gargoyle-pair')
    expect(state.battle!.enemies[0].maxHp).toBe(Math.round(ENEMIES.gargoyle.maxHp * tiers[47].hp))
    const bossHp = ODYSSEY_ROUTE.map(({ bosses }) => Math.max(...bosses.map(({ id, hp }) => ENEMIES[id].maxHp * hp)))
    for (let act = 1; act < 5; act++) expect(bossHp[act]).toBeGreaterThan(bossHp[act - 1])
  })
})

describe('何度でもできる強化', () => {
  const grown = (cardId: string, times: number) => {
    let card: CardInstance = { uid: 1, cardId }
    for (let i = 0; i < times; i++) card = upgradedCopy(card)
    return cardOf(card)
  }

  it('休憩所で同じカードを何度でも強化でき、ほかの世界では1回だけ', () => {
    let state = at(8)
    const { uid } = state.run.deck.find(({ cardId }) => cardId === 'harpoon')!
    const damage: number[] = []
    for (let i = 0; i < 4; i++) {
      state = reducer({ ...state, phase: 'rest' }, { type: 'UPGRADE_CARD', uid })
      expect(state.phase).toBe('map')
      const { effects } = cardOf(state.run.deck.find((card) => card.uid === uid)!)
      damage.push(effects[0].kind === 'damage' ? effects[0].amount : 0)
    }
    for (let i = 1; i < 4; i++) expect(damage[i]).toBeGreaterThan(damage[i - 1])
    const ocean = { ...structuredClone(setSail(1, 'ocean')), phase: 'rest' } as GameState
    const once = reducer(ocean, { type: 'UPGRADE_CARD', uid: ocean.run.deck[0].uid })
    const again = { ...once, phase: 'rest' } as GameState
    expect(reducer(again, { type: 'UPGRADE_CARD', uid: ocean.run.deck[0].uid })).toBe(again)
  })

  it('どのカードも、1回ごとに必ず何かが良くなり、名前に回数が出る', () => {
    for (const cardId of Object.keys(CARDS)) {
      if (!canUpgrade({ uid: 1, cardId })) continue
      expect(grown(cardId, 1)).toBe(UPGRADED_CARDS[cardId])
      for (const times of [2, 3, 8]) {
        expect(grown(cardId, times).name).toBe(`${UPGRADED_CARDS[cardId].name}${times}`)
        expect(describeCard(grown(cardId, times)), cardId).not.toEqual(describeCard(grown(cardId, times - 1)))
        expect(grown(cardId, times).cost).toBe(UPGRADED_CARDS[cardId].cost)
      }
    }
  })

  it('呪いカードは、超ロングモードでも強化できない', () => {
    expect(canUpgrade({ uid: 1, cardId: 'seasickness' }, true)).toBe(false)
  })
})

describe('深淵の創造主・アビスオーバーロード', () => {
  const fight = () => {
    const state = at(49, (s) => (s.run.relics = []))
    startBattle(state, state.run.map.bosses[4])
    state.battle!.player.hp = state.battle!.player.maxHp = 9999
    return state
  }

  it('50階層目で必ず待ち、全ボスでいちばん高いHPを持つ', () => {
    const boss = fight().battle!.enemies[0]
    expect(boss.enemyId).toBe('abyss-overlord')
    expect(boss.maxHp).toBe(ENEMIES['abyss-overlord'].maxHp)
    for (const { id, maxHp } of Object.values(ENEMIES)) if (id !== 'abyss-overlord') expect(maxHp * 3).toBeLessThan(boss.maxHp)
  })

  it('6ターンごとの大技を前もって知らせ、5種類以上の状態異常とやけどを使う', () => {
    let state = fight()
    const seen = new Set<string>()
    for (const turns of [5, 4, 3, 2, 1, 0, 5]) {
      expect(upcomingUltimate(state.battle!.enemies[0])).toEqual({ name: '万象終焉', turns })
      const hp = state.battle!.player.hp
      state = reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
      if (turns === 0) expect(hp - state.battle!.player.hp).toBeGreaterThanOrEqual(55)
      for (const [status, amount] of Object.entries(state.battle!.player.statuses)) if (amount) seen.add(status)
    }
    expect([...seen].sort()).toEqual(['curse', 'doom', 'poison', 'vulnerable', 'weak'])
    const { hand, drawPile, discardPile } = state.battle!
    expect([...hand, ...drawPile, ...discardPile].some(({ cardId }) => cardId === 'burn')).toBe(true)
  })
})

describe('超ロング制覇トロフィー', () => {
  const won: Records = { ...EMPTY_RECORDS, clears: { [clearKey('engineer', 'odyssey')]: 1 } }
  const other: Records = { ...EMPTY_RECORDS, clears: { [clearKey('engineer', 'wasteland')]: 1 } }
  const home = (records: Records) =>
    renderToStaticMarkup(createElement(HomeScreen, { records, dispatch: () => {} } as unknown as Parameters<typeof HomeScreen>[0]))

  it('制覇したときだけ、家の窓辺に飾られる', () => {
    expect(clearedRoles(won, 'odyssey').map(({ id }) => id)).toEqual(['engineer'])
    expect(home(won)).toContain('超ロング制覇トロフィー')
    for (const records of [EMPTY_RECORDS, other]) expect(home(records)).not.toContain('超ロング制覇トロフィー')
  })

  it('戦績にも、手に入れたかどうかが出る', () => {
    const html = (records: Records) => renderToStaticMarkup(createElement(RecordsModal, { records, onClose: () => {} }))
    expect(html(won)).toContain('🌌 超ロング制覇トロフィー')
    expect(html(won).match(/data-badge="earned"/g)).toHaveLength(1)
    expect(html(EMPTY_RECORDS)).not.toContain('data-badge="earned"')
  })
})
