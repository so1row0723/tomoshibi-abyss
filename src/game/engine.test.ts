import { describe, expect, it } from 'vitest'
import { CARDS, UPGRADED_CARDS } from '../data/cards'
import { ENCOUNTER_POOLS, ENCOUNTERS, ENEMIES } from '../data/enemies'
import { relicPool } from '../data/relics'

import { ACT_LAYERS, ACTS, actOf, LAYERS, MIN_FORKS } from '../data/voyage'
import { autoPlay, openChest, setSail as start } from './autoplay'
import { startBattle, upcomingUltimate } from './battle'
import { initialState, reducer } from './engine'
import { currentNode, reachableNodes } from './map'
import { removalPrice } from './rewards'
import { attackDamage, blockGain, effectDamage, tickStatuses } from './statuses'
import type { Action, CardInstance, Combatant, GameState, NodeType } from './types'

const unit = (statuses: Combatant['statuses'] = {}): Combatant => ({ hp: 50, maxHp: 50, block: 0, statuses })
const foe = (state: GameState, index = 0) => state.battle!.enemies[index]

/** レリックなしで、指定した相手との戦闘を始める */
function battleWith(encounterId = 'lamp-jelly', relics: string[] = []): GameState {
  const state = structuredClone(start())
  state.run.relics = relics
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  return state
}

/** 手札を決めた戦闘を作る。敵のHPは40にそろえ、edit で一部を変えられる。 */
function withHand(cardIds: string[], edit: (state: GameState) => void = () => {}, encounterId?: string): GameState {
  const state = battleWith(encounterId)
  state.battle!.hand = cardIds.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  for (const enemy of state.battle!.enemies) enemy.hp = 40
  edit(state)
  return state
}

const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const endTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
const fired = (state: GameState) => state.battle!.activations.map((a) => a.relicId)

/** 現在地を指定した種類のマスにする */
function standOn(state: GameState, type: NodeType) {
  state.run.path = [state.run.map.nodes.find((node) => node.type === type)!.id]
}

describe('山札', () => {
  it('初期デッキ11枚から5枚引き、エナジー3で始まる', () => {
    const { battle, run } = battleWith()
    expect(run.deck).toHaveLength(11)
    expect(battle!.hand).toHaveLength(5)
    expect(battle!.drawPile).toHaveLength(6)
    expect(battle!.energy).toBe(3)
  })

  it('山札が足りなければ捨て札を混ぜて引き直し、カードは増減しない', () => {
    let state = battleWith()
    for (let turn = 0; turn < 3; turn++) {
      state = reducer(state, { type: 'END_TURN' })
      expect(state.battle!.hand).toHaveLength(0)
      state = reducer(state, { type: 'ENEMY_ACT' })
      const { hand, drawPile, discardPile } = state.battle!
      expect(hand).toHaveLength(5)
      expect(new Set([...hand, ...drawPile, ...discardPile].map((c) => c.uid)).size).toBe(11)
    }
  })

  it('手札は10枚を超えない', () => {
    const state = play(withHand(['deep-breath', ...Array<string>(9).fill('brace')]))
    expect(state.battle!.hand).toHaveLength(10)
  })
})

describe('カード', () => {
  it('エナジー不足のカードは使えない', () => {
    const state = withHand(['hullbreaker'], (s) => (s.battle!.energy = 1))
    expect(play(state)).toBe(state)
  })

  it('ダメージはブロックから先に減り、防いだ分と通った分を別々に通知する', () => {
    const state = play(withHand(['harpoon'], (s) => (foe(s).block = 4)))
    expect(foe(state)).toMatchObject({ block: 0, hp: 38 })
    expect(state.battle!.popups.map((p) => [p.unit, p.tone, p.amount])).toEqual([
      [0, 'guard', 4],
      [0, 'damage', 2],
    ])
  })

  it('使い切りカードは捨て札に行かない', () => {
    const { battle } = play(withHand(['bonfire']))
    expect(battle!.player.statuses.strength).toBe(2)
    expect(battle!.exhaustPile).toHaveLength(1)
    expect(battle!.discardPile).toHaveLength(0)
  })

  it('毒脈穿ちは敵の毒の値だけダメージが増える', () => {
    expect(foe(play(withHand(['venom-vein'], (s) => (foe(s).statuses.poison = 5)))).hp).toBe(40 - 12)
  })

  it('全カードに研磨後の姿があり、戦闘でも研磨後の効果になる', () => {
    for (const [id, card] of Object.entries(CARDS)) {
      // 呪いカードは強化できない
      if (card.type === 'curse' || card.type === 'snare') continue
      const { cost, goldCost, effects } = UPGRADED_CARDS[id]
      expect({ cost, goldCost, effects }, id).not.toEqual({ cost: card.cost, goldCost: card.goldCost, effects: card.effects })
    }
    const state = withHand(['harpoon', 'bonfire'], (s) => {
      for (const card of s.battle!.hand) card.upgraded = true
      s.battle!.energy = 1
    })
    const after = play(play(state, 9000), 9001)
    expect(foe(after).hp).toBe(40 - 9)
    expect(after.battle!.player.statuses.strength).toBe(2)
  })
})

describe('状態異常', () => {
  it('筋力は加算、弱体は1.5倍、脱力は0.75倍で、端数は切り捨てる', () => {
    expect(attackDamage(6, unit({ strength: 3 }), unit())).toBe(9)
    expect(attackDamage(7, unit(), unit({ vulnerable: 1 }))).toBe(10)
    expect(attackDamage(6, unit({ weak: 1 }), unit())).toBe(4)
    expect(attackDamage(6, unit({ strength: 2 }), unit({ vulnerable: 1 }))).toBe(12)
  })

  it('呪いは得るブロックを0.75倍にする', () => {
    expect(blockGain(5, unit({ curse: 1 }))).toBe(3)
    expect(play(withHand(['coral-shield'], (s) => (s.battle!.player.statuses.curse = 1))).battle!.player.block).toBe(6)
  })

  it('筋力は攻撃の1回ごとに乗り、レリックの固定ダメージには乗らない', () => {
    expect(foe(play(withHand(['twin-harpoon'], (s) => (s.battle!.player.statuses.strength = 2)))).hp).toBe(40 - 12)
    const fixed = { kind: 'damage', amount: 3, fixed: true } as const
    expect(effectDamage(fixed, unit({ strength: 9 }), unit({ vulnerable: 1 }))).toBe(3)
  })

  it('弱体・脱力・呪いは持ち主のターン終了時に1減り、筋力と毒は減らない', () => {
    const target = unit({ strength: 2, vulnerable: 2, weak: 1, curse: 2, poison: 4 })
    expect(tickStatuses(target, 'turnEnd')).toEqual([])
    expect(target.statuses).toEqual({ strength: 2, vulnerable: 1, weak: 0, curse: 1, poison: 4 })
  })

  it('毒は敵のターン開始時にブロックを無視してHPを減らし、1減る', () => {
    const state = endTurn(
      withHand([], (s) => {
        foe(s).statuses.poison = 5
        foe(s).block = 20
      }),
    )
    expect(foe(state)).toMatchObject({ hp: 35, statuses: { poison: 4 } })
  })

  it('毒で倒れた敵は行動せず、勝利になる', () => {
    const before = withHand([], (s) => Object.assign(foe(s), { hp: 3, statuses: { poison: 3 } }))
    const after = endTurn(before)
    expect(after.phase).toBe('reward')
    expect(after.run.hp).toBe(before.battle!.player.hp)
  })

  it('プレイヤーの毒は自分のターン開始時に効き、倒れれば敗北する', () => {
    const poisoned = (hp: number) =>
      endTurn(withHand([], (s) => Object.assign(s.battle!.player, { hp, block: 99, statuses: { poison: 4 } })))
    expect(poisoned(50).battle!.player).toMatchObject({ hp: 46, statuses: { poison: 3 } })
    expect(poisoned(4).phase).toBe('defeat')
  })
})

describe('複数の敵', () => {
  it('狙った敵だけに当たり、倒すと次の敵に狙いが移る', () => {
    let state = withHand(['harpoon', 'harpoon'], (s) => (foe(s, 1).hp = 6), 'moray-pack')
    state = reducer(state, { type: 'SET_TARGET', target: 1 })
    state = play(state)
    expect(state.battle!.enemies.map((e) => e.hp)).toEqual([40, 0, 40])
    expect(state.phase).toBe('battle')
    expect(state.battle!.target).toBe(0)
    // 倒れた敵は狙えない
    expect(reducer(state, { type: 'SET_TARGET', target: 1 })).toBe(state)
    expect(foe(play(state, 9001)).hp).toBe(34)
  })

  it('カードを直接落とした敵に使える', () => {
    const state = withHand(['harpoon'], undefined, 'moray-pack')
    expect(foe(reducer(state, { type: 'PLAY_CARD', uid: 9000, target: 2 }), 2).hp).toBe(34)
  })

  it('生きている敵だけが全員行動し、全滅で勝利になる', () => {
    const state = withHand(['harpoon'], (s) => (foe(s, 0).hp = 0), 'moray-pack')
    state.battle!.target = 1
    const after = endTurn(state)
    expect(state.battle!.player.hp - after.battle!.player.hp).toBe(2 * 3 + 3)
    expect(after.battle!.enemies.map((e) => e.moveIndex)).toEqual([0, 2, 3])
    const last = withHand(['harpoon'], (s) => s.battle!.enemies.forEach((e, i) => (e.hp = i === 0 ? 1 : 0)), 'moray-pack')
    expect(play(last).phase).toBe('reward')
  })

  it('敵を倒しても、同じカードの残りの効果（ドローなど）は起こる', () => {
    const state = play(withHand(['ripple-thrust'], (s) => (foe(s).hp = 1), 'moray-pair'))
    expect(state.battle!.hand).toHaveLength(1)
  })
})

describe('敵の行動', () => {
  it('出現候補の敵はすべて定義されている', () => {
    for (const ids of Object.values(ENCOUNTER_POOLS).flatMap((pools) => Object.values(pools))) {
      for (const id of ids) for (const enemy of ENCOUNTERS[id].enemies) expect(ENEMIES[enemy.id], enemy.id).toBeDefined()
    }
    // 世紀末の強敵は装甲車だけ（wasteland.test.ts）
    const { wasteland: _, ...worlds } = ENCOUNTER_POOLS
    for (const { elite, gate, boss } of Object.values(worlds)) expect([elite.length, gate.length, boss.length]).toEqual([2, 1, 2])
  })

  it('クラーケンは大津波までのターン数を予告し、その通りに撃つ', () => {
    let state = withHand([], (s) => Object.assign(s.battle!.player, { hp: 999 }), 'kraken')
    for (const turns of [4, 3, 2, 1, 0]) {
      expect(upcomingUltimate(foe(state))).toEqual({ name: '大津波', turns })
      if (turns > 0) state = endTurn(state)
    }
    const before = state.battle!.player.hp
    // 墨の渦で得た筋力1が乗る
    expect(before - endTurn(state).battle!.player.hp).toBe(31)
  })
})

describe('レリック', () => {
  const withRelics = (relics: string[], hand: string[], edit: (s: GameState) => void = () => {}, encounterId?: string) =>
    withHand(
      hand,
      (s) => {
        s.run.relics = relics
        edit(s)
      },
      encounterId,
    )

  it('出航前の宝箱で、違う2つから1つだけ選んで海図に進む', () => {
    const chest = openChest()
    expect(chest.phase).toBe('treasure')
    expect(chest.run.relics).toEqual(['pirate-compass', 'veteran-watch'])
    const offered = chest.reward!.relics
    expect(new Set(offered).size).toBe(2)
    // 選ぶまで出航できず、中にないレリックは選べない
    expect(reducer(chest, { type: 'TRAVEL', nodeId: reachableNodes(chest.run)[0] })).toBe(chest)
    const missing = relicPool('pirate').find((id) => !offered.includes(id))!
    expect(reducer(chest, { type: 'PICK_RELIC', relicId: missing })).toBe(chest)
    for (const relicId of offered) {
      const sailed = reducer(chest, { type: 'PICK_RELIC', relicId })
      expect(sailed).toMatchObject({ phase: 'map', reward: null, run: { relics: ['pirate-compass', 'veteran-watch', relicId] } })
      expect(reducer(sailed, { type: 'PICK_RELIC', relicId })).toBe(sailed)
    }
  })

  it('宝箱の中身は seed によって変わる', () => {
    const firsts = Array.from({ length: 200 }, (_, i) => start(i + 1).run.relics)
    expect(firsts.every((relics) => relics.length === 3 && relics[0] === 'pirate-compass')).toBe(true)
    expect(new Set(firsts.map((relics) => relics[2])).size).toBe(relicPool('pirate').length)
  })

  it('戦闘開始時：ランタン・笛・海図', () => {
    const state = battleWith('lamp-jelly', ['old-lantern', 'whalebone-flute', 'salted-chart'])
    expect(state.battle!.player).toMatchObject({ block: 6, statuses: { strength: 1 } })
    expect(state.battle!.hand).toHaveLength(7)
    expect(fired(state)).toEqual(['old-lantern', 'whalebone-flute', 'salted-chart'])
  })

  it('ターン開始時：小瓶は3ターン目だけ', () => {
    let state = withRelics(['tide-bottle'], [], (s) => Object.assign(s.battle!.player, { hp: 999 }))
    expect([2, 3, 4].map(() => (state = endTurn(state)).battle!.energy)).toEqual([3, 4, 3])
  })

  it('カード使用時：貝は3枚目、錨鎖は攻撃3枚ごと', () => {
    let state = withRelics(['spiral-shell', 'rusty-chain'], ['probe', 'probe', 'probe'])
    state = play(play(state, 9000), 9001)
    expect(fired(state)).toEqual([])
    state = play(state, 9002)
    expect(fired(state)).toEqual(['spiral-shell', 'rusty-chain'])
    expect(state.battle!.player.block).toBe(5)
  })

  it('ブロック獲得時・毒付与時・弱体付与時に発動する', () => {
    expect(foe(play(withRelics(['urchin-buckle'], ['brace']))).hp).toBe(38)
    expect(foe(play(withRelics(['sea-snake-fang'], ['venom-needle']))).statuses.poison).toBe(6)
    expect(foe(play(withRelics(['cracked-lens'], ['undertow-sweep']))).hp).toBe(37)
  })

  it('別のレリックには連鎖するが、自分自身では繰り返さない', () => {
    const state = play(
      withRelics(['rusty-chain', 'urchin-buckle'], ['harpoon'], (s) => (s.battle!.attacksThisBattle = 2)),
    )
    expect(fired(state)).toEqual(['rusty-chain', 'urchin-buckle'])
    expect(foe(state).hp).toBe(40 - 6 - 2)
  })

  it('カードで狙いを倒したら、続くレリックは残っている敵に当たる', () => {
    const state = play(
      withRelics(
        ['rusty-chain', 'urchin-buckle'],
        ['harpoon'],
        (s) => {
          s.battle!.attacksThisBattle = 2
          foe(s).hp = 1
        },
        'moray-pair',
      ),
    )
    expect(state.battle!.enemies.map((e) => e.hp)).toEqual([0, 38])
  })

  it('敵のブロックや、プレイヤーが受けた弱体には反応しない', () => {
    expect(fired(endTurn(withRelics(['urchin-buckle', 'cracked-lens'], [], undefined, 'ink-octopus')))).toEqual([])
  })

  it('勝利時の回復は最大HPを超えない', () => {
    const win = (hp: number) =>
      play(
        withRelics(['pearl-of-dawn'], ['harpoon'], (s) => {
          foe(s).hp = 1
          s.battle!.player.hp = hp
        }),
      ).run.hp
    expect(win(30)).toBe(38)
    expect(win(72)).toBe(75)
  })
})

describe('航海図', () => {
  const maps = Array.from({ length: 300 }, (_, i) => start(i + 1).run.map)

  it('行き止まりも、たどり着けないマスもない', () => {
    for (const { nodes } of maps) {
      const reached = new Set(nodes.filter((n) => n.layer === 0).map((n) => n.id))
      expect(reached.size).toBeGreaterThanOrEqual(3)
      for (const node of nodes) {
        expect(reached.has(node.id)).toBe(true)
        expect(node.next.length > 0).toBe(node.layer !== LAYERS - 1)
        for (const id of node.next) {
          expect(nodes[id].layer).toBe(node.layer + 1)
          reached.add(id)
        }
      }
    }
  })

  it('航路が交差しない', () => {
    for (const { nodes } of maps) {
      for (const a of nodes.filter((n) => n.layer % ACT_LAYERS < ACT_LAYERS - 2)) {
        for (const b of nodes.filter((n) => n.layer === a.layer && n.lane > a.lane)) {
          const right = Math.max(...a.next.map((id) => nodes[id].lane))
          const left = Math.min(...b.next.map((id) => nodes[id].lane))
          expect(right).toBeLessThanOrEqual(left)
        }
      }
    }
  })

  it('全3幕30階層で、ボス以外の層には3〜4個のマスがあり、どの幕も枝分かれしている', () => {
    expect([ACTS, ACT_LAYERS, LAYERS]).toEqual([3, 10, 30])
    for (const { nodes } of maps) {
      for (let layer = 0; layer < LAYERS; layer++) {
        if (layer % ACT_LAYERS === ACT_LAYERS - 1) continue
        const row = nodes.filter((n) => n.layer === layer)
        expect(row.length).toBeGreaterThanOrEqual(3)
        expect(row.length).toBeLessThanOrEqual(4)
        for (const { next } of row) expect(new Set(next).size).toBe(next.length)
      }
      for (let act = 0; act < ACTS; act++) {
        const forks = nodes.filter((n) => actOf(n.layer) === act && n.type !== 'boss' && n.next.length >= 2).length
        expect(forks).toBeGreaterThanOrEqual(MIN_FORKS)
      }
    }
  })

  it('宝箱は各幕の5層目だけに並び、戦闘以外の同じマスは続かず、固定の層以外は2種類以上から選べる', () => {
    for (const { nodes } of maps) {
      expect(nodes.every((n) => (n.type === 'chest') === (n.layer % ACT_LAYERS === 4))).toBe(true)
      expect(nodes.every((n) => n.type !== 'elite' || n.layer % ACT_LAYERS >= 3)).toBe(true)
      for (const node of nodes.filter((n) => n.type !== 'battle'))
        for (const id of node.next) expect(nodes[id].type).not.toBe(node.type)
      for (let layer = 1; layer < LAYERS; layer++) {
        if ([0, 4, ACT_LAYERS - 2, ACT_LAYERS - 1].includes(layer % ACT_LAYERS)) continue
        expect(new Set(nodes.filter((n) => n.layer === layer).map((n) => n.type)).size).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it('各幕の最後にボス、その手前は無人島、どの幕にも7種類すべてがある', () => {
    for (const { nodes, bosses } of maps) {
      expect(nodes.every((n, i) => n.id === i)).toBe(true)
      expect(nodes.filter((n) => n.type === 'boss').map((n) => n.layer)).toEqual([9, 19, 29])
      for (let act = 0; act < ACTS; act++) {
        const own = nodes.filter((n) => actOf(n.layer) === act)
        const row = (layer: number) => own.filter((n) => n.layer % ACT_LAYERS === layer)
        expect(row(0).every((n) => n.type === 'battle')).toBe(true)
        expect(row(ACT_LAYERS - 2).every((n) => n.type === 'rest')).toBe(true)
        expect(new Set(own.map((n) => n.type)).size).toBe(7)
        // ボスの次は、次の幕の最初の層のどこへでも行ける
        if (act > 0) expect(nodes.find((n) => n.layer === act * ACT_LAYERS - 1)!.next).toEqual(row(0).map((n) => n.id))
      }
      expect(new Set(bosses).size).toBe(3)
      expect(ENCOUNTER_POOLS.ocean.gate).toContain(bosses[0])
    }
    // 第2幕と第3幕のボスは、航海ごとに入れ替わる
    expect(new Set(maps.map((m) => m.bosses[2])).size).toBe(2)
  })

  it('線でつながった次のマスにだけ進める', () => {
    const state = start()
    const far = state.run.map.nodes.find((n) => n.layer === 1)!
    expect(reducer(state, { type: 'TRAVEL', nodeId: far.id })).toBe(state)
    const [first] = reachableNodes(state.run)
    const entered = reducer(state, { type: 'TRAVEL', nodeId: first })
    expect(entered.phase).toBe('battle')
    expect(currentNode(entered.run)!.id).toBe(first)
    expect(reachableNodes(entered.run)).toEqual(currentNode(entered.run)!.next)
  })
})

describe('戦利品', () => {
  const win = (type: NodeType, edit: (s: GameState) => void = () => {}) =>
    play(
      withHand(['harpoon'], (s) => {
        standOn(s, type)
        foe(s).hp = 1
        edit(s)
      }),
    )

  it('遭遇戦は金貨とカード、危険海域はさらにレリックが必ず出る', () => {
    const normal = win('battle')
    expect(normal.reward!.gold).toBeGreaterThan(0)
    expect(normal.run.gold).toBe(initialState.run.gold + normal.reward!.gold)
    expect(new Set(normal.reward!.cards).size).toBe(3)
    expect(normal.reward!.relics).toEqual([])

    const hard = win('elite')
    expect(hard.reward!.relics).toHaveLength(2)
    // レリックを選ぶまではカードを選べない
    expect(reducer(hard, { type: 'PICK_REWARD', cardId: null })).toBe(hard)
    const picked = reducer(hard, { type: 'PICK_RELIC', relicId: hard.reward!.relics[1] })
    expect(picked.run.relics).toEqual([hard.reward!.relics[1]])
    const back = reducer(picked, { type: 'PICK_REWARD', cardId: hard.reward!.cards[0] })
    expect(back).toMatchObject({ phase: 'map', battle: null, reward: null, shop: null })
    expect(back.run.deck.at(-1)!.cardId).toBe(hard.reward!.cards[0])
  })

  it('最後の幕のボスに勝つと踏破、HPが0になると敗北', () => {
    const last = (s: GameState) => (s.run.path = [s.run.map.nodes.at(-1)!.id])
    expect(win('boss', last).phase).toBe('victory')
    expect(endTurn(withHand([], (s) => (s.battle!.player.hp = 1))).phase).toBe('defeat')
  })

  it('レアリティが高いほど出にくい', () => {
    const seen = { common: 0, uncommon: 0, rare: 0 }
    for (let seed = 1; seed <= 1000; seed++) {
      for (const id of win('battle', (s) => (s.rng = seed)).reward!.cards) seen[CARDS[id].rarity]++
    }
    console.log('報酬3000枚の内訳', JSON.stringify(seen))
    expect(seen.common).toBeGreaterThan(seen.uncommon)
    expect(seen.uncommon).toBeGreaterThan(seen.rare)
    expect(seen.rare).toBeGreaterThan(0)
  })
})

describe('無人島', () => {
  const island = (hp: number) => {
    const state = structuredClone(start())
    state.phase = 'rest'
    state.run.hp = hp
    return state
  }

  it('修理は最大HPの30%を回復し、最大HPを超えない', () => {
    expect(reducer(island(20), { type: 'REPAIR' })).toMatchObject({ phase: 'map', run: { hp: 43 } })
    expect(reducer(island(60), { type: 'REPAIR' }).run.hp).toBe(75)
  })

  it('研磨したカードは、その後の戦闘でも強化されたまま', () => {
    const state = island(20)
    const { uid } = state.run.deck[0]
    const after = structuredClone(reducer(state, { type: 'UPGRADE_CARD', uid }))
    expect(after.phase).toBe('map')
    expect(after.run.hp).toBe(20)
    startBattle(after, 'lamp-jelly')
    const { hand, drawPile } = after.battle!
    expect([...hand, ...drawPile].filter((c) => c.upgraded).map((c) => c.uid)).toEqual([uid])
    // 同じカードは2度研磨できない
    after.phase = 'rest'
    expect(reducer(after, { type: 'UPGRADE_CARD', uid })).toBe(after)
  })
})

describe('闇市', () => {
  const market = (gold: number) => {
    const state = structuredClone(start())
    const shop = state.run.map.nodes.find((n) => n.type === 'shop')!
    const parent = state.run.map.nodes.find((n) => n.next.includes(shop.id))!
    state.run.path = [parent.id]
    state.run.gold = gold
    return reducer(state, { type: 'TRAVEL', nodeId: shop.id })
  }

  it('カードとレリックを買うと金貨が減り、同じ品は2度買えない', () => {
    let state = market(500)
    const { cards, relics } = state.shop!
    expect(relics.some((r) => state.run.relics.includes(r.id))).toBe(false)
    state = reducer(state, { type: 'BUY_CARD', index: 1 })
    expect(state.run.deck.at(-1)!.cardId).toBe(cards[1].id)
    state = reducer(state, { type: 'BUY_RELIC', index: 0 })
    expect(state.run.relics.at(-1)).toBe(relics[0].id)
    expect(state.run.gold).toBe(500 - cards[1].price - relics[0].price)
    expect(reducer(state, { type: 'BUY_CARD', index: 1 })).toBe(state)
    expect(reducer(state, { type: 'LEAVE_SHOP' })).toMatchObject({ phase: 'map', shop: null })
  })

  it('金貨が足りなければ何も買えない', () => {
    const state = market(5)
    for (const action of [
      { type: 'BUY_CARD', index: 0 },
      { type: 'BUY_RELIC', index: 0 },
      { type: 'REMOVE_CARD', uid: state.run.deck[0].uid },
    ] satisfies Action[]) {
      expect(reducer(state, action)).toBe(state)
    }
  })

  it('破棄は1店につき1回で、料金は使うたびに上がる', () => {
    const state = market(500)
    const { uid } = state.run.deck[3]
    const price = removalPrice(state.run)
    const after = reducer(state, { type: 'REMOVE_CARD', uid })
    expect(after.run.deck).toHaveLength(state.run.deck.length - 1)
    expect(after.run.deck.some((c) => c.uid === uid)).toBe(false)
    expect(after.run.gold).toBe(500 - price)
    expect(removalPrice(after.run)).toBeGreaterThan(price)
    expect(reducer(after, { type: 'REMOVE_CARD', uid: after.run.deck[0].uid })).toBe(after)
  })
})

it('自動プレイで最後まで航海でき、勝ち負けの両方が起こる難易度である', () => {
  const runs = Array.from({ length: 600 }, (_, i) => autoPlay(i + 1))
  const rate = (list: GameState[]) =>
    `${Math.round((list.filter((s) => s.phase === 'victory').length / list.length) * 100)}%(${list.length})`
  const defeats = new Map<string, number>()
  for (const { phase, battle } of runs) {
    if (phase === 'defeat') defeats.set(battle!.encounterId, (defeats.get(battle!.encounterId) ?? 0) + 1)
  }
  const average = (value: (s: GameState) => number) => (runs.reduce((sum, s) => sum + value(s), 0) / runs.length).toFixed(1)
  console.log(
    `勝率 ${rate(runs)}`,
    ...ENCOUNTER_POOLS.ocean.boss.map((id) => `最後が${id} ${rate(runs.filter((s) => s.run.map.bosses[2] === id))}`),
  )
  console.log('敗北した相手', JSON.stringify(Object.fromEntries([...defeats].sort((a, b) => b[1] - a[1]))))
  console.log(
    `最後の平均 デッキ${average((s) => s.run.deck.length)}枚 研磨${average((s) => s.run.deck.filter((c) => c.upgraded).length)}枚`,
    `レリック${average((s) => s.run.relics.length)}個 残り${average((s) => s.run.gold)}G`,
  )
  const wins = runs.filter((s) => s.phase === 'victory').length
  expect(wins).toBeGreaterThan(runs.length * 0.15)
  expect(wins).toBeLessThan(runs.length * 0.88)
}, 120_000)
