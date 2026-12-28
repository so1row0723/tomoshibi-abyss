import { describe, expect, it } from 'vitest'
import { CARDS, rewardPool, UPGRADED_CARDS } from '../data/cards'
import { setSail } from './autoplay'
import { canPlay, startBattle } from './battle'
import { cardTerms, madeCards } from './cardStatus'
import { cardOf } from './deck'
import { describeCard, pickOutcome } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import { handCard } from './relicRules'
import { shines } from './synergy'
import type { CardInstance, GameState } from './types'

type Battle = NonNullable<GameState['battle']>

/** 手札を決めた戦闘。レリックはなく、敵2体のHPは200、山札は身構え10枚 */
function fight(role: string, hand: string[], edit: (battle: Battle) => void = () => {}) {
  const state = structuredClone(setSail(1, 'ocean', role))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'moray-pair')
  const battle = state.battle!
  battle.energy = 5
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'brace' }))
  battle.discardPile = []
  for (const enemy of battle.enemies) Object.assign(enemy, { hp: 200, maxHp: 200, block: 0, statuses: {} })
  battle.player.hp = battle.player.maxHp = 90
  edit(battle)
  return state
}
const play = (state: GameState, uid = 9000, pick?: number, target?: number) => {
  const next = reducer(state, { type: 'PLAY_CARD', uid, pick, target })
  if (next === state) throw new Error(`使えなかった: ${uid}`)
  return next
}
const nextTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
const lost = ({ battle }: GameState) => battle!.enemies.map(({ hp }) => 200 - hp)
const lit = ({ battle }: GameState, index = 0) => shines(battle!, handCard(battle!, battle!.hand[index]))
const text = ({ battle }: GameState) => describeCard(handCard(battle!, battle!.hand[0]), { self: battle!.player, foe: battle!.enemies[battle!.target], forge: battle!.forge })

const ADDED = {
  pirate: [['blood-thirst', '血の渇望', 1, 'attack', 'uncommon'], ['iron-counter', '鉄壁の反撃', 1, 'attack', 'uncommon']],
  assassin: [['coated-dagger', '毒塗りの短剣', 0, 'attack', 'uncommon'], ['black-market-deal', '闇市場の取引', 1, 'skill', 'rare']],
  engineer: [['chain-reactor', '連鎖反応モジュール', 1, 'power', 'rare'], ['overcharge-shield', '過充電シールド', 1, 'skill', 'uncommon']],
  stargazer: [['stardust-forge', '星屑の鍛冶場', 1, 'power', 'uncommon'], ['star-sword-dance', '星剣乱舞', 2, 'attack', 'rare']],
  summoner: [['soul-resonance', '魂の共鳴', 1, 'skill', 'uncommon'], ['reapers-harvest', '死神の収穫祭', 2, 'attack', 'rare']],
}

it('5役職に2枚ずつあり、その役職の報酬に並ぶ', () => {
  for (const [role, cards] of Object.entries(ADDED)) {
    for (const [id, ...rest] of cards) {
      const { name, cost, type, rarity, owner } = CARDS[id]
      expect([name, cost, type, rarity, owner]).toEqual([...rest, role])
      expect(rewardPool(role)).toContain(id)
      expect(describeCard(UPGRADED_CARDS[id]).join() !== describeCard(CARDS[id]).join() || UPGRADED_CARDS[id].cost !== CARDS[id].cost, String(id)).toBe(true)
    }
  }
  expect(CARDS['star-sword-dance'].starCost).toBe(2)
})

describe('嵐の海賊船長', () => {
  it('血の渇望は、このターンにHPを失っていれば16ダメージとエナジー+1になる', () => {
    const calm = fight('pirate', ['blood-thirst', 'blood-pledge'])
    expect(lit(calm)).toBe(false)
    expect(text(calm)).toEqual(['8ダメージ', 'HPを失ったターンは16ダメージ、エナジー+1'])
    expect(lost(play(calm))).toEqual([8, 0])

    const hurt = play(calm, 9001)
    expect(lit(hurt)).toBe(true)
    expect(text(hurt)).toEqual(['16ダメージ', 'エナジー+1'])
    const after = play(hurt)
    expect(lost(after)).toEqual([16, 0])
    expect(after.battle!.energy).toBe(hurt.battle!.energy)
    // 次のターンには持ち越さない。敵のターンに受けた分も数えない
    expect(nextTurn(hurt).battle!.hurtThisTurn).toBe(false)
  })
  it('ターンの初めに毒で失ったHPも数える', () => {
    const state = nextTurn(fight('pirate', [], (b) => (b.player.statuses.poison = 5)))
    expect(state.battle!.hurtThisTurn).toBe(true)
  })
  it('鉄壁の反撃は、ブロック10以上のときだけ弱体2と1枚ドローが付く', () => {
    const at = (block: number) => fight('pirate', ['iron-counter'], (b) => (b.player.block = block))
    expect([lit(at(9)), lit(at(10))]).toEqual([false, true])
    const weak = play(at(9)).battle!
    expect([weak.enemies[0].statuses.vulnerable, weak.hand.length]).toEqual([undefined, 0])
    const strong = play(at(10))
    expect([lost(strong)[0], strong.battle!.enemies[0].statuses.vulnerable, strong.battle!.hand.length]).toEqual([6, 2, 1])
  })
})

describe('深海の暗殺者', () => {
  it('毒塗りの短剣は、狙った敵が弱体なら毒4と1枚ドローが付く', () => {
    const state = fight('assassin', ['coated-dagger'], (b) => (b.enemies[1].statuses.vulnerable = 2))
    expect(lit(state)).toBe(false)
    expect(lit({ ...state, battle: { ...state.battle!, target: 1 } })).toBe(true)
    expect(play(state, 9000, undefined, 0).battle!.hand).toHaveLength(0)
    const { battle } = play(state, 9000, undefined, 1)
    expect([200 - battle!.enemies[1].hp, battle!.enemies[1].statuses.poison, battle!.hand.length]).toEqual([4, 4, 1])
    expect(cardTerms(CARDS['coated-dagger'])).toEqual(['poison', 'vulnerable'])
  })
  it('闇市場の取引は、ナイフだけを捨てて、枚数×6の全体ダメージと同じ枚数のドローにする', () => {
    const state = fight('assassin', ['black-market-deal', 'light-knife', 'harpoon', 'light-knife', 'light-knife'])
    expect(lit(state)).toBe(true)
    expect(text(state)).toEqual(['『軽量ナイフ』3枚を捨てる', '全体に18ダメージ', '3枚引く'])
    const after = play(state)
    expect(lost(after)).toEqual([18, 18])
    expect(after.battle!.hand.map(({ cardId }) => cardId)).toEqual(['harpoon', 'brace', 'brace', 'brace'])
    expect(after.battle!.discardPile).toHaveLength(4)

    const none = fight('assassin', ['black-market-deal', 'harpoon'])
    expect(lit(none)).toBe(false)
    expect(lost(play(none))).toEqual([0, 0])
    expect(madeCards(CARDS['black-market-deal'])).toEqual(['light-knife'])
  })
  it('前からある神経毒の炸裂も、毒の敵を狙っていると光る', () => {
    expect(lit(fight('assassin', ['nerve-burst']))).toBe(false)
    expect(lit(fight('assassin', ['nerve-burst'], (b) => (b.enemies[0].statuses.poison = 1)))).toBe(true)
  })
})

describe('深海の機械技師', () => {
  it('連鎖反応モジュールは、一斉解放で取り外した数だけエナジーとカードになる', () => {
    const state = play(fight('engineer', ['chain-reactor', 'mass-release'], (b) => (b.powers = { 'auto-turret': 2, 'defense-drone': 1 })))
    expect(lit(state)).toBe(true)
    const { battle } = play(state, 9001)
    // 5 - 1（モジュール） - 1（解放） + 3
    expect([battle!.energy, battle!.hand.length]).toEqual([6, 3])
    expect(battle!.powers).toEqual({ 'chain-reactor': 1 })
  })
  it('設置がなければ、一斉解放は光らず、何も得ない', () => {
    const state = play(fight('engineer', ['chain-reactor', 'mass-release']))
    expect(lit(state)).toBe(false)
    expect(play(state, 9001).battle!.hand).toHaveLength(0)
    expect(lit(fight('engineer', ['mass-release'], (b) => (b.powers = { 'auto-turret': 2 })))).toBe(false)
  })
  it('過充電シールドは、設置が2基以上なら14ブロックになる', () => {
    const at = (powers: Record<string, number>) => fight('engineer', ['overcharge-shield'], (b) => (b.powers = powers))
    expect(text(at({}))).toEqual(['7ブロック', '設置2基以上なら14ブロック'])
    expect([lit(at({ 'auto-turret': 1 })), play(at({ 'auto-turret': 1 })).battle!.player.block]).toEqual([false, 7])
    expect([lit(at({ 'auto-turret': 1, 'defense-drone': 1 })), play(at({ 'auto-turret': 1, 'defense-drone': 1 })).battle!.player.block]).toEqual([true, 14])
  })
})

describe('鍛冶の研磨', () => {
  const HAND = ['blade-honing', 'blade-honing', 'light-knife', 'harpoon', 'light-knife']
  const names = ({ battle }: GameState) => battle!.hand.map((card) => cardOf(card).name)
  it('暗殺者のレアのスキルで、3エナジー、研磨後は2エナジー', () => {
    const { name, owner, type, rarity, cost } = CARDS['blade-honing']
    expect([name, owner, type, rarity, cost, UPGRADED_CARDS['blade-honing'].cost]).toEqual(['鍛冶の研磨', 'assassin', 'skill', 'rare', 3, 2])
    expect(rewardPool('assassin')).toContain('blade-honing')
    expect(describeCard(CARDS['blade-honing'])).toEqual(['手札の『軽量ナイフ』をすべて強化', 'ダメージ+3（上限なし）'])
    expect(madeCards(CARDS['blade-honing'])).toEqual(['light-knife'])
  })
  it('手札のナイフだけを、使うたびに+3し、名前に段階が出る', () => {
    const state = fight('assassin', HAND, (b) => (b.energy = 6))
    expect(lit(state)).toBe(true)
    const once = play(state)
    expect(names(once)).toEqual(['鍛冶の研磨', '軽量ナイフ+1', '銛突き', '軽量ナイフ+1'])
    expect(once.battle!.popups.map(({ tone }) => tone)).toEqual(['whet'])
    const twice = play(once, 9001)
    expect(names(twice)).toEqual(['軽量ナイフ+2', '銛突き', '軽量ナイフ+2'])
    expect(twice.battle!.energy).toBe(0)
    expect(lost(play(twice, 9002))[0]).toBe(9)
    expect(cardOf(twice.battle!.hand[1])).toBe(CARDS.harpoon)
  })
  it('何度でも研げ、研磨済みのナイフも研げる', () => {
    const state = fight('assassin', [...Array<string>(8).fill('blade-honing'), 'light-knife'], (b) => {
      b.energy = 99
      b.hand[8].upgraded = true
    })
    const done = Array.from({ length: 8 }, (_, i) => 9000 + i).reduce((now, uid) => play(now, uid), state)
    expect(names(done)).toEqual(['軽量ナイフ＋+8'])
    expect(lost(play(done, 9008))[0]).toBe(5 + 24)
  })
  it('研いだあとに作ったナイフと、手札にないナイフは強くならない', () => {
    const state = play(fight('assassin', [...HAND, 'blade-dance'], (b) => (b.drawPile[0] = { uid: 9200, cardId: 'light-knife' })))
    expect(names(play(state, 9005)).filter((name) => name.startsWith('軽量'))).toEqual(['軽量ナイフ+1', '軽量ナイフ+1', '軽量ナイフ', '軽量ナイフ', '軽量ナイフ'])
    expect(state.battle!.drawPile[0].honed).toBeUndefined()
    // カードのもとの内容は変わらない
    expect(CARDS['light-knife'].name).toBe('軽量ナイフ')
  })
  it('ナイフがなければ光らず、使っても音や光は出ない', () => {
    const state = fight('assassin', ['blade-honing', 'harpoon'])
    expect(lit(state)).toBe(false)
    expect(play(state).battle!.popups).toEqual([])
  })
})

describe('工作', () => {
  const rich = (gold: number, upgraded = false, energy = 5) => {
    const state = fight('engineer', ['construction'], (b) => {
      b.energy = energy
      b.hand[0].upgraded = upgraded
    })
    state.run.gold = gold
    return state
  }
  it('機械技師のレアのスキルで、報酬に並ぶ', () => {
    const { name, owner, type, rarity, cost, goldCost } = CARDS.construction
    expect([name, owner, type, rarity, cost, goldCost]).toEqual(['工作', 'engineer', 'skill', 'rare', 3, 30])
    expect(rewardPool('engineer')).toContain('construction')
    expect(describeCard(CARDS.construction)).toEqual(['30Gを払う', '自動砲台1基と', '防衛ドローン1機を設置'])
    expect(describeCard(UPGRADED_CARDS.construction)[0]).toBe('15Gを払う')
    expect(cardTerms(CARDS.construction)).toContain('device')
  })
  it('3エナジーと30Gを払い、砲台とドローンを1つずつ置く', () => {
    const state = rich(50)
    const after = play(state)
    expect([after.battle!.energy, after.run.gold, after.battle!.powers]).toEqual([2, 20, { 'auto-turret': 1, 'defense-drone': 1 }])
    // 使い切りではなく、捨て札に入る。予告では所持金が減らない
    expect(after.battle!.discardPile).toHaveLength(1)
    previewCard(state, 9000)
    expect(state.run.gold).toBe(50)
  })
  it('金貨かエナジーが足りなければ使えず、何も減らない', () => {
    for (const state of [rich(29), rich(14, true), rich(50, false, 2)]) {
      expect(canPlay(state.battle!, 9000, state.run.gold)).toBe(false)
      expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 })).toBe(state)
    }
    expect([play(rich(30)).run.gold, play(rich(15, true)).run.gold]).toEqual([0, 0])
  })
})

describe('潮読みの星詠み', () => {
  it('星屑の鍛冶場があると、スターを使うカードが光り、使うたびに聖剣が+4される', () => {
    const state = play(fight('stargazer', ['stardust-forge', 'comet-fall', 'harpoon'], (b) => (b.stars = 4)))
    expect([lit(state, 0), lit(state, 1)]).toEqual([true, false])
    const after = play(state, 9001)
    expect(after.battle!.forge).toBe(4)
    expect(play(after, 9002).battle!.forge).toBe(4)
  })
  it('星剣乱舞は、鍛えた聖剣のダメージで、ランダムな敵に2回当たる', () => {
    const state = fight('stargazer', ['star-sword-dance'], (b) => Object.assign(b, { stars: 2, forge: 7 }))
    expect(lit(state)).toBe(true)
    expect(text(state)[0]).toBe('ランダムな敵に15ダメージを2回')
    const patterns = new Set<string>()
    for (let seed = 1; seed <= 20; seed++) {
      const after = play({ ...state, rng: seed * 7919 })
      expect(lost(after)[0] + lost(after)[1]).toBe(30)
      expect(after.battle!.stars).toBe(0)
      patterns.add(lost(after).join())
    }
    // 1回ごとに選び直すので、2体に分かれることもある
    expect([...patterns].sort()).toEqual(['0,30', '15,15', '30,0'])
  })
  it('星剣乱舞のもとのダメージは、潮の聖剣と同じ', () => {
    const amount = (id: string) => CARDS[id].effects.flatMap((e) => (e.kind === 'damage' ? [e.amount] : []))
    expect(amount('star-sword-dance')).toEqual(amount('holy-sword'))
  })
  it('1回目で1体を倒しても、2回目は残りの敵に当たり、全滅したら止まる', () => {
    const last = fight('stargazer', ['star-sword-dance'], (b) => {
      b.stars = 2
      b.enemies[0].hp = 0
      b.enemies[1].hp = 5
      b.target = 1
    })
    expect(play(last).phase).toBe('reward')
  })
})

describe('幽霊船の召喚士', () => {
  const hand = ['soul-resonance', 'harpoon', 'brace']
  it('魂の共鳴は、選んだ1枚が攻撃なら全体に破滅7、ほかなら巨腕を10回復する', () => {
    const state = fight('summoner', hand, (b) => (b.arm!.hp = 2))
    const attack = play(state, 9000, 9001).battle!
    expect(attack.enemies.map(({ statuses }) => statuses.ruin)).toEqual([7, 7])
    expect([attack.arm!.hp, attack.exhaustPile.map(({ uid }) => uid), attack.hand.map(({ uid }) => uid)]).toEqual([2, [9001], [9002]])
    const other = play(state, 9000, 9002).battle!
    expect([other.arm!.hp, other.enemies[0].statuses.ruin, other.exhaustPile.map(({ uid }) => uid)]).toEqual([12, undefined, [9002]])
    expect([pickOutcome(CARDS['soul-resonance'], CARDS.harpoon), pickOutcome(CARDS['soul-resonance'], CARDS.brace)]).toEqual(['全体に破滅7', '巨腕を10回復'])
  })
  it('選ばないとき、自分自身や手札にないカードを選んだときは、使われない', () => {
    const state = fight('summoner', hand)
    for (const pick of [undefined, 9000, 12345]) expect(reducer(state, { type: 'PLAY_CARD', uid: 9000, pick })).toBe(state)
    expect(previewCard(state, 9000)).toBeNull()
    expect(previewCard(state, 9000, undefined, 9001)!.enemies[0].statuses.ruin).toBe(7)
    expect(canPlay(fight('summoner', ['soul-resonance']).battle!, 9000, 0)).toBe(false)
  })
  it('粘着の糸を使い切りにすると、死霊の契約ですぐに引ける', () => {
    const state = fight('summoner', ['soul-resonance', 'sticky-thread'], (b) => (b.powers = { 'deathly-pact': 1 }))
    expect(play(state, 9000, 9001).battle!.hand).toHaveLength(1)
  })
  it('攻撃カードが手札にほかにあるときだけ光る', () => {
    expect([lit(fight('summoner', hand)), lit(fight('summoner', ['soul-resonance', 'brace']))]).toEqual([true, false])
  })
  it('死神の収穫祭は、破滅の数値だけダメージが増え、破滅は残る', () => {
    const state = fight('summoner', ['reapers-harvest'], (b) => (b.enemies[0].statuses.ruin = 25))
    expect(lit(state)).toBe(true)
    const after = play(state)
    expect([lost(after)[0], after.battle!.enemies[0].statuses.ruin]).toEqual([35, 25])
    expect(lost(play(fight('summoner', ['reapers-harvest'])))).toEqual([10, 0])
  })
})

it('光っているかどうかで、手札やデッキのカードそのものは変わらない', () => {
  const state = fight('pirate', ['blood-thirst'], (b) => (b.hurtThisTurn = true))
  handCard(state.battle!, state.battle!.hand[0])
  expect(cardOf(state.battle!.hand[0]).lit).toBeUndefined()
})
