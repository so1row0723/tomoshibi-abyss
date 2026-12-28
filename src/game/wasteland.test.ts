import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RecordsModal } from '../components/RecordsModal'
import { ENCOUNTER_POOLS, ENCOUNTERS, ENEMIES } from '../data/enemies'
import { PERSONALITY_LIST } from '../data/personalities'
import { ROLE_LIST } from '../data/roles'
import { ACT_LAYERS, BOSS_TIERS } from '../data/voyage'
import { WORLDS } from '../data/worlds'
import { autoPlay, setSail, winRate } from './autoplay'
import { nextEnemyMove, startBattle, upcomingUltimate } from './battle'
import { describeCard, describeIntent } from './describe'
import { reducer, repairAmount } from './engine'
import { previewCard } from './preview'
import { advanceRecords, clearedRoles, clearKey, EMPTY_RECORDS } from './records'
import type { CardInstance, GameState, WorldType } from './types'
import { CARDS } from '../data/cards'

/** 手札を決めて始める戦闘。レリックはなく、山札には銛が10枚ある */
function fight(encounterId: string, hand: string[], world: WorldType = 'wasteland', edit: (state: GameState) => void = () => {}) {
  const state = structuredClone(setSail(1, world))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  const battle = state.battle!
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'harpoon' }))
  battle.discardPile = []
  battle.player.hp = battle.player.maxHp = 999
  battle.energy = 9
  edit(state)
  return state
}
const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const finish = (state: GameState) => reducer(state, { type: 'END_TURN' })
const act = (state: GameState) => reducer(state, { type: 'ENEMY_ACT' })
const foe = (state: GameState) => state.battle!.enemies[0]
const lost = (state: GameState) => 999 - state.battle!.player.hp

describe('世紀末のハードモード', () => {
  it('敵の最大HPと攻撃のダメージが1.25倍になり、予告と実際のダメージが一致する', () => {
    const [easy, hard] = (['ocean', 'wasteland'] as const).map((world) => fight('war-machine', [], world, (s) => (foe(s).moveIndex = 2)))
    const base = ENEMIES['war-machine']
    expect([foe(easy).maxHp, foe(hard).maxHp]).toEqual([base.maxHp, Math.round(base.maxHp * 1.25)])
    const amount = Math.round(16 * 1.25)
    expect(nextEnemyMove(foe(hard)).effects).toContainEqual(expect.objectContaining({ kind: 'damage', amount }))
    expect([easy, hard].map((state) => lost(act(finish(state))))).toEqual([16, amount])
  })

  it('階層とボスの倍率に重なり、覇王が全ボスでいちばん高いHPになる', () => {
    const state = structuredClone(setSail(1, 'wasteland'))
    const boss = state.run.map.nodes.at(-1)!
    state.run.path = [boss.id]
    startBattle(state, state.run.map.bosses[2])
    const { maxHp } = foe(state)
    expect(maxHp).toBe(Math.round(ENEMIES.juggernaut.maxHp * BOSS_TIERS[2].hp * 1.25))
    for (const { boss: ids } of Object.values(ENCOUNTER_POOLS))
      for (const id of ids) if (id !== 'juggernaut') expect(ENEMIES[id].maxHp * BOSS_TIERS[2].hp, id).toBeLessThan(maxHp)
  })

  it('キャンプで回復する量は最大HPの15%で、ほかの世界は30%のまま', () => {
    const healed = (world: WorldType) => {
      const state = structuredClone(setSail(1, world))
      Object.assign(state, { phase: 'rest' })
      Object.assign(state.run, { hp: 10, maxHp: 80, relics: [] })
      expect(reducer(state, { type: 'REPAIR' }).run.hp).toBe(10 + repairAmount(state.run))
      return repairAmount(state.run)
    }
    expect([healed('wasteland'), healed('ocean'), healed('dungeon')]).toEqual([12, 24, 24])
  })

  it('説明文の数値がルールと合っている', () => {
    expect(WORLDS.wasteland.demerit).toContain('1.25倍')
    expect(WORLDS.wasteland.demerit).toContain('30%から15%')
  })
})

describe('世紀末の敵', () => {
  const pools = ENCOUNTER_POOLS.wasteland
  const idsIn = (ids: string[]) => new Set(ids.flatMap((id) => ENCOUNTERS[id].enemies.map((enemy) => enemy.id)))

  it('通常5種・強敵1種・ボス3種がいて、ほかの世界とは重ならない', () => {
    expect(idsIn([...pools.shallow, ...pools.deep]).size).toBe(5)
    expect(pools.elite).toEqual(['war-machine'])
    expect([pools.gate.length, pools.boss.length]).toEqual([1, 2])
    const { wasteland: _, ...others } = ENCOUNTER_POOLS
    const known = idsIn(Object.values(others).flatMap((pool) => Object.values(pool).flat()))
    for (const id of idsIn(Object.values(pools).flat())) expect(known.has(id), id).toBe(false)
  })

  it('航海中はこの世界の敵だけが、幕ごとの顔ぶれで出て、最後は必ず覇王が待つ', () => {
    const allowed = [[...pools.shallow, ...pools.deep], pools.outer, pools.abyss]
    for (let seed = 1; seed <= 30; seed++) {
      autoPlay(seed, 'wasteland', ({ phase, battle, run }) => {
        expect(run.map.bosses).toEqual(['junk-baron', 'rad-behemoth', 'juggernaut'])
        if (phase !== 'battle') return
        const { type, layer } = run.map.nodes[run.path.at(-1)!]
        const now = Math.floor(layer / ACT_LAYERS)
        if (type === 'battle') expect(allowed[now]).toContain(battle!.encounterId)
        else if (type === 'elite') expect([...pools.elite, ...(now > 0 ? pools.champion : [])]).toContain(battle!.encounterId)
        else expect(battle!.encounterId).toBe(run.map.bosses[now])
      })
    }
  })

  it('略奪者は筋力を上げながら連続攻撃をしてくる', () => {
    let state = fight('waste-raider', [])
    const strength: number[] = []
    for (let turn = 0; turn < 6; turn++) strength.push(foe((state = act(finish(state)))).statuses.strength ?? 0)
    expect(strength).toEqual([1, 1, 2, 3, 3, 4])
    expect(ENEMIES['waste-raider'].moves.filter(({ effects }) => effects.some((e) => e.kind === 'damage' && (e.times ?? 1) > 1))).toHaveLength(2)
  })

  it('ミュータントは、毒と弱体を同時に与えてくる', () => {
    const { statuses } = act(finish(fight('rad-mutant', []))).battle!.player
    expect(statuses.poison).toBeGreaterThan(0)
    expect(statuses.vulnerable).toBeGreaterThan(0)
  })

  it('装甲車は毎ターン装甲を張り、主砲を前もって知らせる', () => {
    let state = fight('war-machine', [])
    for (const turns of [2, 1, 0, 2, 1, 0]) {
      expect(upcomingUltimate(foe(state))).toEqual({ name: '主砲斉射', turns })
      state = act(finish(state))
      expect(foe(state).block).toBeGreaterThanOrEqual(8)
    }
  })

  it('覇王は、超特大の一撃を4ターンごとに、3ターン前から知らせる', () => {
    let state = fight('juggernaut', [])
    for (const turns of [3, 2, 1, 0, 3, 2, 1, 0]) {
      expect(upcomingUltimate(foe(state))).toEqual({ name: '終末の鉄槌', turns })
      const before = state.battle!.player.hp
      state = act(finish(state))
      if (turns === 0) expect(before - state.battle!.player.hp).toBeGreaterThanOrEqual(34)
    }
  })
})

describe('トゲ', () => {
  it('攻撃が1回当たるたびに2ダメージを返し、ブロックで防げる', () => {
    const state = fight('scrap-sentry', ['harpoon', 'thousand-cuts'], 'wasteland', (s) => (foe(s).hp = foe(s).maxHp = 500))
    expect(lost(play(state))).toBe(2)
    const hits = CARDS['thousand-cuts'].effects.reduce((sum, e) => sum + (e.kind === 'damage' ? (e.times ?? 1) : 0), 0)
    expect(hits).toBeGreaterThan(2)
    expect(lost(play(state, 9001))).toBe(hits * 2)
    state.battle!.player.block = 5
    const guarded = play(state)
    expect([lost(guarded), guarded.battle!.player.block]).toEqual([0, 3])
  })

  it('防壁に阻まれても返し、守りのカード・とどめ・毒には返さない', () => {
    const state = fight('scrap-sentry', ['harpoon', 'brace'])
    foe(state).block = 99
    expect(lost(play(state))).toBe(2)
    expect(lost(play(state, 9001))).toBe(0)
    Object.assign(foe(state), { block: 0, hp: 3 })
    const won = play(state)
    expect(won.phase).toBe('reward')
    expect(won.battle!.player.hp).toBe(999)
    const toxic = fight('scrap-sentry', [], 'wasteland', (s) => (foe(s).statuses.poison = 5))
    foe(toxic).moveIndex = 0
    expect(lost(act(finish(toxic)))).toBe(0)
  })

  it('返されたダメージで倒れると、その場で敗北になる。残りの連続攻撃は続かない', () => {
    const state = fight('scrap-sentry', ['thousand-cuts'], 'wasteland', (s) => {
      foe(s).hp = foe(s).maxHp = 500
      s.battle!.player.hp = 3
    })
    const fallen = play(state)
    expect(fallen.phase).toBe('defeat')
    expect(fallen.battle!.popups.filter(({ unit, tone }) => unit === 0 && tone === 'damage')).toHaveLength(2)
    // カードを使う前の見通しにも出る
    expect(previewCard(state, 9000)!.player.hp).toBe(0)
  })

  it('召喚士の巨腕は、返ってきたダメージもかばう', () => {
    const state = fight('scrap-sentry', ['harpoon'], 'wasteland', (s) => (s.battle!.arm = { hp: 10, maxHp: 10 }))
    const { arm, player } = play(state).battle!
    expect([arm!.hp, player.hp]).toEqual([8, 999])
  })
})

describe('やけど', () => {
  it('火炎放射兵が山札に2枚混ぜ、予告に名前が出る', () => {
    const state = fight('flame-trooper', [])
    expect(describeIntent(nextEnemyMove(foe(state)).effects, { self: foe(state), foe: state.battle!.player }).map(({ text }) => text)).toContain('山札にやけど×2')
    const { battle, run } = act(finish(state))
    expect([...battle!.hand, ...battle!.drawPile].filter(({ cardId }) => cardId === 'burn')).toHaveLength(2)
    expect(run.deck.some(({ cardId }) => cardId === 'burn')).toBe(false)
  })

  it('手札に残すとターン終了時に1枚2ダメージを受け、払うと使い切りになって消える', () => {
    const state = fight('flame-trooper', ['burn', 'burn'])
    expect(lost(finish(state))).toBe(4)
    const paid = play(state)
    expect(paid.battle!.energy).toBe(8)
    expect(paid.battle!.exhaustPile.map(({ cardId }) => cardId)).toEqual(['burn'])
    expect(lost(finish(paid))).toBe(2)
    expect(describeCard(CARDS.burn).join()).toContain('ターン終了時')
  })
})

describe('世紀末制覇バッジ', () => {
  const html = (records: typeof EMPTY_RECORDS) => renderToStaticMarkup(createElement(RecordsModal, { records, onClose: () => {} }))

  it('世紀末を制覇した役職が1つでもあれば、戦績に付く', () => {
    const fighting = { ...setSail(1, 'wasteland', 'engineer'), phase: 'battle' } as GameState
    const won = { ...fighting, phase: 'victory', battle: { encounterId: 'juggernaut', hand: [] } } as unknown as GameState
    const records = advanceRecords(EMPTY_RECORDS, fighting, won)
    expect(clearedRoles(records, 'wasteland').map(({ id }) => id)).toEqual(['engineer'])
    expect(html(records)).toContain('data-badge="earned"')
  })

  it('ほかの世界の制覇では付かない', () => {
    const records = { ...EMPTY_RECORDS, clears: { [clearKey('pirate', 'dungeon')]: 3 } }
    expect(clearedRoles(records, 'wasteland')).toEqual([])
    expect(html(records)).toContain('data-badge="locked"')
  })
})

it('すべての役職と性格で、矛盾なく最後まで進める', () => {
  const runs = ROLE_LIST.flatMap(({ id: role }) =>
    PERSONALITY_LIST.flatMap(({ id }) => [1, 2, 3].map((seed) => autoPlay(seed * 31, 'wasteland', undefined, role, id))),
  )
  for (const { phase } of runs) expect(['victory', 'defeat']).toContain(phase)
  const falls: Record<string, number> = {}
  for (const { phase, battle } of runs) if (phase === 'defeat') falls[battle!.encounterId] = (falls[battle!.encounterId] ?? 0) + 1
  console.log(`勝率 世紀末 ${Math.round(winRate(runs) * 100)}% 敗北した相手`, JSON.stringify(falls))
}, 60_000)
