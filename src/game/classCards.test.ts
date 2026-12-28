import { describe, expect, it } from 'vitest'
import { CARDS, rewardPool, UPGRADED_CARDS } from '../data/cards'
import { ROLES } from '../data/roles'
import { setSail } from './autoplay'
import { startBattle } from './battle'
import { cardTerms, madeCards } from './cardStatus'
import { describeCard } from './describe'
import { reducer } from './engine'
import { handCard, willEcho } from './relicRules'
import type { CardInstance, GameState, Rarity } from './types'

/** 手札を決めた戦闘。レリックはなく、敵2体のHPは200、山札は身構え10枚 */
function fight(role: string, hand: string[], edit: (battle: NonNullable<GameState['battle']>) => void = () => {}) {
  const state = structuredClone(setSail(1, 'ocean', role))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'moray-pair')
  const battle = state.battle!
  battle.energy = 9
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'brace' }))
  battle.discardPile = []
  for (const enemy of battle.enemies) Object.assign(enemy, { hp: 200, maxHp: 200, block: 0, statuses: {} })
  battle.player.hp = battle.player.maxHp = 90
  edit(battle)
  return state
}
const play = (state: GameState, ...uids: number[]) =>
  (uids.length > 0 ? uids : [9000]).reduce((now, uid) => {
    const next = reducer(now, { type: 'PLAY_CARD', uid })
    if (next === now) throw new Error(`使えなかった: ${uid}`)
    return next
  }, state)
const nextTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
const lost = (state: GameState) => state.battle!.enemies.map(({ hp }) => 200 - hp)
const hand = (state: GameState) => state.battle!.hand.map(({ cardId }) => cardId)
const foes = (state: GameState) => state.battle!.enemies.map(({ statuses }) => statuses)

/** 役職ごとの、コスト・種類・レアリティ */
const ADDED: Record<string, [string, string, number, string, Rarity][]> = {
  pirate: [
    ['iron-deck', '甲板の鉄壁', 1, 'skill', 'common'],
    ['hull-ram', '船体体当たり', 1, 'attack', 'uncommon'],
    ['full-broadside', '一斉砲撃', 2, 'attack', 'uncommon'],
    ['blood-pledge', '血の誓い', 0, 'skill', 'uncommon'],
    ['conquerors-haki', '海賊王の覇気', 2, 'power', 'rare'],
    ['maelstrom', 'メイルストローム', 3, 'attack', 'rare'],
  ],
  assassin: [
    ['toxic-spray', '毒霧の散布', 1, 'skill', 'common'],
    ['smoke-screen', '煙幕の回避', 1, 'skill', 'common'],
    ['concentrate', '猛毒の触媒', 1, 'skill', 'rare'],
    ['nerve-burst', '神経毒の炸裂', 2, 'attack', 'uncommon'],
    ['endless-blades', '無限の刃', 1, 'power', 'uncommon'],
    ['shadow-clone', '影分身', 2, 'power', 'rare'],
  ],
  engineer: [
    ['spare-parts', '緊急パーツ生成', 1, 'skill', 'common'],
    ['mass-release', '一斉解放', 1, 'attack', 'uncommon'],
    ['perpetual-engine', '永久機関', 2, 'power', 'rare'],
    ['emp-pulse', '電磁パルス', 1, 'skill', 'uncommon'],
    ['armor-purge', '装甲パージ', 0, 'skill', 'uncommon'],
    ['omega-cannon', 'オメガキャノン', 3, 'attack', 'rare'],
  ],
  stargazer: [
    ['stardust-arrow', '星屑の矢', 0, 'attack', 'common'],
    ['rising-tide', '満ち潮の導き', 1, 'skill', 'common'],
    ['star-resonance', '星々の共鳴', 1, 'power', 'uncommon'],
    ['stargazing', '天体観測', 2, 'power', 'rare'],
    ['comet-fall', 'コメットフォール', 1, 'attack', 'uncommon'],
    ['big-bang', 'ビッグバン', 0, 'attack', 'rare'],
  ],
  summoner: [
    ['ghostly-howl', '亡霊の咆哮', 1, 'skill', 'common'],
    ['soul-shield', '魂の盾', 1, 'skill', 'common'],
    ['arm-flurry', '巨腕の連撃', 2, 'attack', 'uncommon'],
    ['deathly-pact', '死霊の契約', 1, 'power', 'uncommon'],
    ['call-of-abyss', '深淵の呼び声', 1, 'skill', 'rare'],
    ['apocalypse', 'アポカリプス', 3, 'skill', 'rare'],
  ],
}

describe('追加した専用カード', () => {
  it('5役職に6枚ずつあり、その役職の報酬にだけ並ぶ', () => {
    for (const role of Object.keys(ADDED)) expect(ROLES[role], role).toBeTruthy()
    for (const [role, cards] of Object.entries(ADDED)) {
      expect(cards).toHaveLength(6)
      for (const [id, ...rest] of cards) {
        const { name, cost, type, rarity, owner } = CARDS[id]
        expect([name, cost, type, rarity]).toEqual(rest)
        expect(owner).toBe(role)
        for (const other of Object.keys(ROLES)) expect(rewardPool(other).includes(id), `${id} ${other}`).toBe(other === role)
      }
    }
    expect(CARDS['comet-fall'].starCost).toBe(2)
    expect(CARDS['big-bang'].starCost).toBe(5)
  })

  it('同じ名前のカードはない', () => {
    const names = Object.values(CARDS).map(({ name }) => name)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('嵐の海賊船長', () => {
  it('鉄壁で固めたブロックが、そのまま体当たりの威力になる', () => {
    const state = play(fight('pirate', ['iron-deck', 'hull-ram']), 9000, 9001)
    expect(state.battle!.player.block).toBe(11)
    expect(lost(state)).toEqual([11, 0])
  })
  it('一斉砲撃は全体に12ダメージと弱体2、メイルストロームは7ダメージを3回', () => {
    const state = play(fight('pirate', ['full-broadside']))
    expect(lost(state)).toEqual([12, 12])
    expect(foes(state).map(({ vulnerable }) => vulnerable)).toEqual([2, 2])
    expect(lost(play(fight('pirate', ['maelstrom'])))).toEqual([21, 21])
  })
  it('血の誓いはHP4でエナジー2を得て、使い切りになる', () => {
    const { battle } = play(fight('pirate', ['blood-pledge']))
    expect([battle!.player.hp, battle!.energy, battle!.exhaustPile.length]).toEqual([86, 11, 1])
  })
  it('覇気は、毎ターンの初めに筋力2を得る', () => {
    const state = play(fight('pirate', ['conquerors-haki']))
    expect(state.battle!.player.statuses.strength ?? 0).toBe(0)
    expect(nextTurn(state).battle!.player.statuses.strength).toBe(2)
    expect(nextTurn(nextTurn(state)).battle!.player.statuses.strength).toBe(4)
  })
})

describe('深海の暗殺者', () => {
  it('毒霧は全体に毒4、煙幕は7ブロックと2枚ドロー', () => {
    expect(foes(play(fight('assassin', ['toxic-spray']))).map(({ poison }) => poison)).toEqual([4, 4])
    const { battle } = play(fight('assassin', ['smoke-screen']))
    expect([battle!.player.block, battle!.hand.length]).toEqual([7, 2])
  })
  it('神経毒の炸裂は、毒の相手にだけ毒のダメージも与える', () => {
    expect(lost(play(fight('assassin', ['nerve-burst'])))).toEqual([10, 0])
    expect(lost(play(fight('assassin', ['nerve-burst'], (b) => (b.enemies[0].statuses.poison = 9))))).toEqual([19, 0])
  })
  it('無限の刃は、毎ターン手札にナイフを加える', () => {
    const next = nextTurn(play(fight('assassin', ['endless-blades'])))
    expect(hand(next).filter((id) => id === 'light-knife')).toHaveLength(1)
    expect(next.battle!.hand).toHaveLength(6)
    expect(madeCards(CARDS['endless-blades'])).toEqual(['light-knife'])
  })
  it('影分身は、毎ターン最初の攻撃カードだけを2回発動させる', () => {
    const cloned = play(fight('assassin', ['shadow-clone', 'brace', 'harpoon', 'harpoon']))
    const defended = play(cloned, 9001)
    expect(defended.battle!.player.block).toBe(5)
    expect(willEcho(defended.battle!, CARDS.harpoon)).toBe(true)
    const first = play(defended, 9002)
    expect(lost(first)).toEqual([12, 0])
    expect(willEcho(first.battle!, CARDS.harpoon)).toBe(false)
    expect(lost(play(first, 9003))).toEqual([18, 0])
    expect(first.battle!.attacksThisBattle).toBe(1)
    expect(willEcho(nextTurn(first).battle!, CARDS.harpoon)).toBe(true)
  })
  it('影分身の1回目で狙いを倒したら、2回目は残った敵に当たる', () => {
    const state = fight('assassin', ['shadow-clone', 'harpoon'], (b) => (b.enemies[0].hp = 3))
    expect(play(state, 9000, 9001).battle!.enemies.map(({ hp }) => hp)).toEqual([0, 194])
  })
})

describe('深海の機械技師', () => {
  it('緊急パーツ生成は、砲台かドローンのどちらか1基を置く', () => {
    const placed = new Set<string>()
    for (let seed = 1; seed <= 20; seed++) {
      const { battle } = play({ ...fight('engineer', ['spare-parts']), rng: seed * 7919 })
      expect(battle!.player.block).toBe(5)
      expect(Object.values(battle!.powers)).toEqual([1])
      placed.add(Object.keys(battle!.powers)[0])
    }
    expect([...placed].sort()).toEqual(['auto-turret', 'defense-drone'])
  })
  it('一斉解放は、設置の数×12を全体に与え、装置だけがなくなる', () => {
    const state = fight('engineer', ['mass-release'], (b) => (b.powers = { 'auto-turret': 2, 'defense-drone': 1, 'perpetual-engine': 1 }))
    expect(describeCard(handCard(state.battle!, state.battle!.hand[0]), { self: state.battle!.player, foe: state.battle!.enemies[0] })[0]).toContain('36ダメージ')
    const after = play(state)
    expect(lost(after)).toEqual([36, 36])
    expect(after.battle!.powers).toEqual({ 'perpetual-engine': 1 })
  })
  it('永久機関は、毎ターンの初めにエナジー+1と1枚ドロー', () => {
    const { battle } = nextTurn(play(fight('engineer', ['perpetual-engine'])))
    expect([battle!.energy, battle!.hand.length]).toEqual([4, 6])
  })
  it('電磁パルスは全体に脱力2と、砲台の数×3ダメージ。ドローンは数えない', () => {
    const state = play(fight('engineer', ['emp-pulse'], (b) => (b.powers = { 'auto-turret': 3, 'defense-drone': 2 })))
    expect(lost(state)).toEqual([9, 9])
    expect(foes(state).map(({ weak }) => weak)).toEqual([2, 2])
  })
  it('装甲パージは、失ったブロック10につきエナジー1になる', () => {
    const purge = (block: number) => play(fight('engineer', ['armor-purge'], (b) => (b.player.block = block))).battle!
    expect([9, 10, 27].map((n) => [purge(n).player.block, purge(n).energy])).toEqual([[0, 9], [0, 10], [0, 11]])
  })
  it('オメガキャノンは28ダメージ', () => expect(lost(play(fight('engineer', ['omega-cannon'])))).toEqual([28, 0]))
})

describe('潮読みの星詠み', () => {
  it('星屑の矢は4ダメージとスター1。共鳴があれば3ブロックも得る', () => {
    const state = play(fight('stargazer', ['star-resonance', 'stardust-arrow']), 9000, 9001)
    expect([lost(state)[0], state.battle!.stars, state.battle!.player.block]).toEqual([4, 1, 3])
  })
  it('満ち潮の導きは2枚引き、手札の1枚が0コストになる。同じカードは0コストにしない', () => {
    const { battle } = play(fight('stargazer', ['rising-tide', 'rising-tide']))
    expect(battle!.hand).toHaveLength(3)
    const free = battle!.hand.filter((card) => handCard(battle!, card).cost === 0)
    expect(free.map(({ cardId }) => cardId)).toEqual(['brace'])
  })
  it('天体観測は、毎ターンの初めにスター2と、聖剣のダメージ+3', () => {
    const { battle } = nextTurn(play(fight('stargazer', ['stargazing'])))
    expect([battle!.stars, battle!.forge]).toEqual([2, 3])
  })
  it('コメットフォールとビッグバンは、スターを払って大きなダメージを与える', () => {
    const comet = play(fight('stargazer', ['comet-fall'], (b) => (b.stars = 3)))
    expect([lost(comet), comet.battle!.stars, foes(comet)[0].vulnerable]).toEqual([[14, 0], 1, 2])
    const bang = play(fight('stargazer', ['big-bang'], (b) => (b.stars = 5)))
    expect([lost(bang), bang.battle!.stars, bang.battle!.energy]).toEqual([[35, 35], 0, 9])
    expect(() => play(fight('stargazer', ['big-bang'], (b) => (b.stars = 4)))).toThrow()
  })
})

describe('幽霊船の召喚士', () => {
  it('咆哮とアポカリプスは、全体に破滅を与える', () => {
    expect(foes(play(fight('summoner', ['ghostly-howl'])))).toEqual([{ ruin: 5, weak: 1 }, { ruin: 5, weak: 1 }])
    const state = play(fight('summoner', ['apocalypse']))
    expect(foes(state)).toEqual([{ ruin: 18 }, { ruin: 18 }])
    expect(state.battle!.exhaustPile).toHaveLength(1)
  })
  it('魂の盾は自分に6ブロック、巨腕を6回復。連撃は巨腕が7ダメージを2回', () => {
    const state = play(fight('summoner', ['soul-shield', 'arm-flurry'], (b) => (b.arm!.hp = 4)), 9000, 9001)
    expect([state.battle!.player.block, state.battle!.arm!.hp]).toEqual([6, 10])
    expect(lost(state)).toEqual([14, 0])
    expect(state.battle!.popups.filter(({ tone, by }) => tone === 'damage' && by === 'arm')).toHaveLength(2)
  })
  it('死霊の契約は、カードが使い切りになるたびに引く', () => {
    const state = play(fight('summoner', ['deathly-pact', 'shared-life', 'harpoon']))
    // 契約自身も使い切りになるので、すぐに1枚引く
    expect(hand(state)).toEqual(['shared-life', 'harpoon', 'brace'])
    expect(play(state, 9001).battle!.hand).toHaveLength(3)
  })
  it('契約があっても、ターンの終わりに引いたカードが次の手札に残らない', () => {
    const state = play(fight('summoner', ['deathly-pact', 'harpoon']))
    state.battle!.hand.push({ uid: 9900, cardId: 'siren-song', made: true })
    const ended = reducer(state, { type: 'END_TURN' })
    expect(ended.battle!.hand).toEqual([])
    expect(reducer(ended, { type: 'ENEMY_ACT' }).battle!.hand).toHaveLength(5)
  })
  it('深淵の呼び声で来たカードは、0コストの使い切りになる。デッキのカードは変わらない', () => {
    const state = play(fight('summoner', ['call-of-abyss']))
    const { battle, run } = state
    expect([battle!.hand.length, battle!.drawPile.length]).toEqual([2, 8])
    for (const card of battle!.hand) expect(handCard(battle!, card)).toMatchObject({ cost: 0, exhaust: true })
    expect(describeCard(handCard(battle!, battle!.hand[0]))).toContain('使い切り')
    const used = play(state, battle!.hand[0].uid)
    expect(used.battle!.energy).toBe(8)
    expect(used.battle!.exhaustPile).toHaveLength(1)
    // 使わずに捨てても、この戦闘の間は変わらない
    expect(nextTurn(state).battle!.fleeting).toEqual(battle!.fleeting)
    expect(run.deck.every((card) => !('exhaust' in card))).toBe(true)
  })
  it('深淵の呼び声は、使えないカードを選ばず、山札が空なら捨て札から探す', () => {
    const state = fight('summoner', ['call-of-abyss'], (b) => {
      b.drawPile = []
      b.discardPile = [{ uid: 1, cardId: Object.values(CARDS).find((c) => c.unplayable)!.id }, { uid: 2, cardId: 'harpoon' }]
    })
    expect(hand(play(state))).toEqual(['harpoon'])
  })
})

it('追加したカードは、研磨すると強くなり、関わる用語の補足が付く', () => {
  for (const [id] of Object.values(ADDED).flat()) {
    const { upgrade } = CARDS[id]
    expect(UPGRADED_CARDS[id], id).toMatchObject(upgrade)
    expect(describeCard(UPGRADED_CARDS[id]).join() !== describeCard(CARDS[id]).join() || upgrade.cost !== undefined, id).toBe(true)
  }
  for (const id of ['spare-parts', 'mass-release', 'emp-pulse']) expect(cardTerms(CARDS[id])).toContain('device')
  for (const id of ['stardust-arrow', 'star-resonance', 'stargazing', 'comet-fall', 'big-bang']) expect(cardTerms(CARDS[id])).toContain('star')
  expect(cardTerms(CARDS.stargazing)).toContain('forge')
})
