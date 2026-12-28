import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EnemyUnit } from '../components/EnemyUnit'
import { CARDS, rewardPool } from '../data/cards'
import { CURSES } from '../data/curses'
import { ENCOUNTER_POOLS, ENCOUNTERS, ENEMIES } from '../data/enemies'
import { PASSIVE_LIST, PASSIVES } from '../data/passives'
import { ROLES } from '../data/roles'
import { SNARES } from '../data/snares'
import { ACT_LAYERS } from '../data/voyage'
import { autoPlay, setSail } from './autoplay'
import { canPlay, startBattle, upcomingUltimate } from './battle'
import { canUpgrade } from './deck'
import { describeCard, describeIntent } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import type { BaseWorld, CardInstance, GameState } from './types'

const WORLDS: BaseWorld[] = ['ocean', 'dungeon', 'fantasy']

/** 手札を決めて始める戦闘。レリックはなく、山札には銛が10枚ある */
function fight(encounterId: string, hand: string[], edit: (state: GameState) => void = () => {}) {
  const state = structuredClone(setSail(1, 'ocean'))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  const battle = state.battle!
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'harpoon' }))
  battle.discardPile = []
  battle.player.hp = battle.player.maxHp = 999
  battle.enemies[0].hp = battle.enemies[0].maxHp = 500
  battle.enemies[0].block = 0
  battle.energy = 9
  edit(state)
  return state
}
const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const finish = (state: GameState) => reducer(state, { type: 'END_TURN' })
const act = (state: GameState) => reducer(state, { type: 'ENEMY_ACT' })
const foe = (state: GameState) => state.battle!.enemies[0]
const inHand = (state: GameState) => state.battle!.hand.map(({ cardId }) => cardId)

describe('魅惑の歌声', () => {
  it('手札にある間はほかのカードを使えず、先に使えば解ける', () => {
    const state = fight('siren', ['siren-song', 'harpoon', 'harpoon'])
    expect([9000, 9001, 9002].map((uid) => canPlay(state.battle!, uid, state.run.gold))).toEqual([true, false, false])
    expect(play(state, 9001)).toBe(state)
    const sung = play(state)
    expect(sung.battle!.energy).toBe(9)
    expect(sung.battle!.exhaustPile.map(({ cardId }) => cardId)).toEqual(['siren-song'])
    // 誘われて、手札を1枚失う
    expect(inHand(sung)).toEqual(['harpoon'])
    expect(sung.battle!.discardPile).toHaveLength(1)
    expect(canPlay(sung.battle!, sung.battle!.hand[0].uid, sung.run.gold)).toBe(true)
  })

  it('残したまま終えると自動で使い切りになり、次のターンだけエナジーが1減る', () => {
    const ended = finish(fight('siren', ['siren-song', 'harpoon']))
    expect(ended.battle!.exhaustPile.map(({ cardId }) => cardId)).toContain('siren-song')
    expect(ended.battle!.discardPile.map(({ cardId }) => cardId)).toEqual(['harpoon'])
    foe(ended).moveIndex = 1
    const next = act(ended)
    expect(next.battle!.energy).toBe(2)
    expect(act(finish(next)).battle!.energy).toBe(3)
  })
})

describe('粘着の糸', () => {
  it('手札にある間は効果で引けず、払うと引けるようになる', () => {
    const drawer = Object.values(CARDS).find(({ id, cost, effects }) => id !== 'siren-song' && cost <= 1 && effects.length === 1 && effects[0].kind === 'draw')
    const id = drawer?.id ?? Object.values(CARDS).find(({ effects }) => effects.some(({ kind }) => kind === 'draw'))!.id
    const stuck = play(fight('curse-weaver', [id, 'sticky-thread']))
    expect(inHand(stuck)).toEqual(['sticky-thread'])
    expect(stuck.battle!.popups.some(({ text }) => text === 'ドロー無効')).toBe(true)
    const state = fight('curse-weaver', [id, 'sticky-thread'])
    const paid = play(state, 9001)
    expect(paid.battle!.energy).toBe(8)
    expect(paid.battle!.exhaustPile.map(({ cardId }) => cardId)).toEqual(['sticky-thread'])
    expect(inHand(play(paid)).length).toBeGreaterThan(0)
  })

  it('ターンの初めの手札は、糸が混ざっていてもいつもどおり引ける', () => {
    const state = fight('curse-weaver', [], (s) => (s.battle!.drawPile = Array.from({ length: 5 }, (_, i) => ({ uid: 9100 + i, cardId: 'sticky-thread', made: true }))))
    foe(state).moveIndex = 1
    expect(inHand(act(finish(state)))).toHaveLength(5)
  })
})

describe('邪魔カードの扱い', () => {
  it('戦利品にも呪いにも混ざらず、強化もできない', () => {
    for (const { id } of SNARES) {
      for (const role of Object.keys(ROLES)) expect(rewardPool(role)).not.toContain(id)
      expect(CURSES.map((card) => card.id)).not.toContain(id)
      expect(canUpgrade({ uid: 1, cardId: id })).toBe(false)
      expect(describeCard(CARDS[id]).join()).toContain('使い切り')
    }
  })

  it('セイレーンは次の手札に歌声を、大蜘蛛は山札に糸を送り込む。デッキは変わらない', () => {
    const siren = fight('siren', [])
    foe(siren).moveIndex = 0
    const sung = act(finish(siren))
    expect(inHand(sung).filter((id) => id === 'siren-song')).toHaveLength(1)
    expect(inHand(sung)).toHaveLength(6)
    const spider = fight('curse-weaver', [])
    foe(spider).moveIndex = 0
    const { battle, run } = act(finish(spider))
    const mixed = [...battle!.hand, ...battle!.drawPile].filter(({ cardId }) => cardId === 'sticky-thread')
    expect(mixed).toHaveLength(2)
    expect(mixed.every(({ made }) => made)).toBe(true)
    for (const { id } of SNARES) expect([...run.deck, ...sung.run.deck].map(({ cardId }) => cardId)).not.toContain(id)
  })

  it('行動予告に、混ぜてくるカードの名前が出る', () => {
    const state = fight('siren', [])
    const texts = (id: string) => describeIntent(ENEMIES[id].moves[0].effects, { self: foe(state), foe: state.battle!.player }).map(({ text }) => text)
    expect(texts('siren')).toContain('手札に魅惑の歌声')
    expect(texts('curse-weaver')).toContain('山札に粘着の糸×2')
  })
})

describe('敵の特性', () => {
  it('硬い殻は、各ターン最初の攻撃だけを1ダメージにする', () => {
    const state = fight('hermit-king', ['harpoon', 'harpoon'])
    expect(previewCard(state, 9000)!.enemies[0].hp).toBe(499)
    const first = play(state)
    expect(foe(first).hp).toBe(499)
    expect(foe(play(first, 9001)).hp).toBe(493)
    // ターンが変わると閉じ直す
    expect(foe(first).shell).toBe(false)
    expect(foe(act(finish(first))).shell).toBe(true)
  })

  it('硬い殻は、毒では割れず、毒もそのまま通る', () => {
    const state = fight('hermit-king', [], (s) => (foe(s).statuses.poison = 7))
    const next = act(finish(state))
    expect(foe(next).hp).toBe(493)
    expect(foe(next).shell).toBe(true)
  })

  it('鏡写しは、攻撃カードのたびに筋力を得て、技カードには反応しない', () => {
    const state = fight('mirror-mage', ['harpoon', 'harpoon', 'brace'])
    const strength = foe(state).statuses.strength ?? 0
    const twice = play(play(state), 9001)
    expect(foe(twice).statuses.strength).toBe(strength + 2)
    expect(foe(play(twice, 9002)).statuses.strength).toBe(strength + 2)
  })

  it('魂の天秤は、手札が3枚以上残ると枚数×5のダメージを与える', () => {
    const lost = (cards: number) => 999 - finish(fight('soul-warden', Array(cards).fill('harpoon'))).battle!.player.hp
    expect([0, 2, 3, 5].map(lost)).toEqual([0, 0, 15, 25])
  })

  it('砂時計ゴーレムは3ターンごとに、全体への大技と回復を行う', () => {
    let state = fight('hourglass-golem', [])
    for (let turn = 1; turn <= 6; turn++) {
      const left = upcomingUltimate(foe(state))!.turns
      expect(left).toBe(2 - ((turn - 1) % 3))
      const before = { hp: foe(state).hp, player: state.battle!.player.hp }
      if (left === 0) foe(state).hp = before.hp -= 40
      state = act(finish(state))
      expect(foe(state).hp).toBe(before.hp + (left === 0 ? 15 : 0))
      if (left === 0) expect(before.player - state.battle!.player.hp).toBeGreaterThanOrEqual(22)
    }
  })

  it('大技の全体攻撃は、相棒と主人公の両方に当たる', () => {
    const state = fight('hourglass-golem', [], (s) => {
      foe(s).moveIndex = 2
      s.battle!.arm = { ...s.battle!.arm, hp: 10, maxHp: 10 } as NonNullable<GameState['battle']>['arm']
    })
    const { player, arm } = act(finish(state)).battle!
    expect(arm?.hp ?? 0).toBe(0)
    expect(999 - player.hp).toBeGreaterThanOrEqual(22)
  })

  it('特性を持つ敵は、HPの下の印と、読める説明を持つ', () => {
    for (const { id, passive } of Object.values(ENEMIES)) {
      if (!passive) continue
      expect(PASSIVES[passive], id).toBeDefined()
      const encounterId = Object.keys(ENCOUNTERS).find((key) => ENCOUNTERS[key].enemies[0].id === id)!
      const { battle } = fight(encounterId, [])
      const props = { battle, enemy: battle!.enemies[0], index: 0 } as unknown as Parameters<typeof EnemyUnit>[0]
      const html = renderToStaticMarkup(createElement(EnemyUnit, props))
      expect(html, id).toContain(`data-passive="${passive}"`)
      expect(html, id).toContain(PASSIVES[passive].name)
    }
    for (const { id } of PASSIVE_LIST) expect(Object.values(ENEMIES).some(({ passive }) => passive === id), id).toBe(true)
  })
})

describe('特別な敵の現れる場所', () => {
  it('第1幕には出ず、第2幕からの強敵は、まず特別な1体が出る', () => {
    // 世紀末だけは、通常の敵も特性を持つ（wasteland.test.ts）。創造主は超ロングモードだけに出る（odyssey.test.ts）
    const wasteland = Object.values(ENCOUNTER_POOLS.wasteland).flat().flatMap((id) => ENCOUNTERS[id].enemies.map((enemy) => enemy.id))
    const special = Object.values(ENEMIES).filter(({ id, passive }) => passive && !wasteland.includes(id) && id !== 'abyss-overlord').map(({ id }) => id)
    expect(special).toHaveLength(6)
    for (const world of WORLDS) {
      const pools = ENCOUNTER_POOLS[world]
      expect(pools.champion).toHaveLength(1)
      const met = new Set<string>()
      for (let seed = 1; seed <= 12; seed++) {
        let late = 0
        let last = ''
        autoPlay(seed, world, ({ phase, battle, run }) => {
          const node = run.map.nodes[run.path.at(-1)!]
          if (phase !== 'battle' || last === node.id.toString()) return
          last = node.id.toString()
          const ids = ENCOUNTERS[battle!.encounterId].enemies.map(({ id }) => id).filter((id) => special.includes(id))
          if (node.layer < ACT_LAYERS) expect(ids).toEqual([])
          if (node.type === 'elite' && node.layer >= ACT_LAYERS && late++ === 0) expect(pools.champion).toContain(battle!.encounterId)
          ids.forEach((id) => met.add(id))
        })
      }
      expect(met.size, world).toBe(2)
    }
  })
})
