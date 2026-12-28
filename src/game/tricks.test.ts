import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FakeCard } from '../components/FakeCard'
import { HeroArt } from '../components/HeroArt'
import { Traps } from '../components/Traps'
import { CARDS, rewardPool } from '../data/cards'
import { FAKE, FAKES, fakeText } from '../data/fakes'
import { ROLES } from '../data/roles'
import { openChest, setSail } from './autoplay'
import { canPlay, canRetrieve, pickCandidates, retrievable, startBattle } from './battle'
import { cardTerms, madeCards } from './cardStatus'
import { cardOf } from './deck'
import { describeCard } from './describe'
import { reducer } from './engine'
import { jolts } from '../fx/camera'
import { lootOf } from './loot'
import { passiveOf } from './passives'
import { previewCard } from './preview'
import { handCard } from './relicRules'
import { nextEnemyMove } from './moves'
import { stampBadge } from './stampMath'
import { stampChoices } from './stamps'
import { effectDamage } from './statuses'
import { shines } from './synergy'
import type { CardInstance, GameState, Stamp, StampTarget } from './types'

type Battle = NonNullable<GameState['battle']>

/** 手札を決めた、道化師の戦闘。敵2体のHPは200、山札は身構え10枚。レリックは銀ハサミだけ */
function fight(hand: string[], edit: (battle: Battle, state: GameState) => void = () => {}, encounterId = 'moray-pair') {
  const state = structuredClone(setSail(1, 'ocean', 'trickster'))
  state.run.relics = ['silver-scissors']
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  const battle = state.battle!
  battle.energy = 5
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'brace' }))
  battle.discardPile = []
  for (const enemy of battle.enemies) Object.assign(enemy, { hp: 200, maxHp: 200, block: 0, statuses: {} })
  battle.player.hp = battle.player.maxHp = 90
  edit(battle, state)
  return state
}
const play = (state: GameState, uid = 9000, pick?: number, target?: number) => {
  const next = reducer(state, { type: 'PLAY_CARD', uid, pick, target })
  if (next === state) throw new Error(`使えなかった: ${uid}`)
  return next
}
/** 9000番のスタンプを押す */
const press = (state: GameState, stamp: StampTarget) => {
  const next = reducer(state, { type: 'PLAY_CARD', uid: 9000, stamp })
  if (next === state) throw new Error(`押せなかった: ${JSON.stringify(stamp)}`)
  return next
}
const onCard = (uid: number, part: 'number' | 'cost' = 'number'): StampTarget => ({ kind: 'card', uid, part })
const double: Stamp = { op: 'times', amount: 2 }
const enemyTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
const lost = ({ battle }: GameState) => battle!.enemies.map(({ hp }) => 200 - hp)
const hand = ({ battle }: GameState) => battle!.hand.map(({ cardId }) => cardId)
const ids = (cards: CardInstance[]) => cards.map(({ cardId }) => cardId)

describe('空間の道化師', () => {
  it('HP64と銀ハサミを持ち、13種のカードが、指定のコスト・種類・レア度でそろう', () => {
    const { run } = openChest(1, 'ocean', 'trickster')
    expect([run.maxHp, run.relics[0]]).toEqual([64, 'silver-scissors'])
    expect(ROLES.trickster.deck.filter((id) => CARDS[id].owner === 'trickster')).toEqual(['joker', 'concept-scissors'])
    const spec = [
      ['ジョーカー', 2, 'attack', 'common'],
      ['ジョーカーの分身', 1, 'skill', 'common'],
      ['概念のハサミ', 1, 'skill', 'common'],
      ['トラバサミの罠', 1, 'skill', 'common'],
      ['煙玉の罠', 1, 'skill', 'uncommon'],
      ['バフ強奪のマジックハンド', 1, 'skill', 'uncommon'],
      ['×2スタンプ', 1, 'skill', 'uncommon'],
      ['＋3スタンプ', 1, 'skill', 'uncommon'],
      ['－3スタンプ', 1, 'skill', 'uncommon'],
      ['記憶の総決算', 1, 'attack', 'uncommon'],
      ['HPバー入れ替えマジック', 2, 'skill', 'rare'],
      ['UI投げつけ', 1, 'attack', 'uncommon'],
      ['イリュージョン・フィナーレ', 4, 'attack', 'rare'],
    ]
    const cards = rewardPool('trickster').map((id) => CARDS[id]).filter(({ owner }) => owner === 'trickster')
    expect(cards.map(({ name, cost, type, rarity }) => [name, cost, type, rarity])).toEqual(spec)
    expect(CARDS['bar-swap'].exhaust).toBe(true)
    expect([CARDS.tsukau, CARDS.kiri].map(({ name, cost, type, exhaust }) => [name, cost, type, !!exhaust])).toEqual([
      ['つかう', 0, 'skill', true],
      ['切り', 0, 'attack', false],
    ])
  })

  it('専用の絵があり、罠の絵も出る', () => {
    const art = (role: string) => renderToStaticMarkup(createElement(HeroArt, { role, facingFoes: true }))
    expect(art('trickster')).not.toBe(art('いない役職'))
    expect(art('trickster')).toContain('art-mirrored')
    const traps = renderToStaticMarkup(createElement(Traps, { traps: play(fight(['bear-trap'])).battle!.traps }))
    expect(traps).toContain('設置中')
    expect(renderToStaticMarkup(createElement(Traps, { traps: [] }))).toBe('')
  })
})

describe('使い切りの回収', () => {
  const used = () => play(fight(['deep-breath', 'spare-oil']))
  it('1ターンに1回だけ、使い切りのカードを手札に戻し、仕掛けに数える', () => {
    const state = play(used(), 9001)
    expect(ids(state.battle!.exhaustPile)).toEqual(['deep-breath', 'spare-oil'])
    const back = reducer(state, { type: 'RETRIEVE_CARD', uid: 9000 })
    expect(hand(back)).toContain('deep-breath')
    expect(ids(back.battle!.exhaustPile)).toEqual(['spare-oil'])
    expect([back.battle!.tricks, back.battle!.activations[0].relicId]).toEqual([1, 'silver-scissors'])
    expect(reducer(back, { type: 'RETRIEVE_CARD', uid: 9001 })).toBe(back)
    const next = enemyTurn(back)
    expect(canRetrieve(next)).toBe(true)
    expect(hand(reducer(next, { type: 'RETRIEVE_CARD', uid: 9001 }))).toContain('spare-oil')
  })
  it('レリックがないとき、手札が10枚のとき、呪いと邪魔カードは戻せない', () => {
    const state = used()
    expect(reducer({ ...state, run: { ...state.run, relics: [] } }, { type: 'RETRIEVE_CARD', uid: 9000 }).battle!.hand).toHaveLength(state.battle!.hand.length)
    const full = fight(Array<string>(10).fill('brace'), (b) => (b.exhaustPile = [{ uid: 1, cardId: 'spare-oil' }]))
    expect(canRetrieve(full)).toBe(false)
    const junk = fight(['brace'], (b) => (b.exhaustPile = [{ uid: 1, cardId: 'burn', made: true }]))
    expect(reducer(junk, { type: 'RETRIEVE_CARD', uid: 1 })).toBe(junk)
  })
})

describe('概念のハサミと『つかう』『切り』', () => {
  it('使い切りのカードだけを選べて、2枚に分かれ、もとのカードは使い切りの山へ移る', () => {
    const state = fight(['concept-scissors', 'spare-oil', 'brace'])
    expect(pickCandidates(state.battle!, 9000)!.map(({ uid }) => uid)).toEqual([9001])
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000, pick: 9002 })).toBe(state)
    const after = play(state, 9000, 9001)
    expect(hand(after)).toEqual(['brace', 'tsukau', 'kiri'])
    expect(ids(after.battle!.exhaustPile)).toEqual(['spare-oil'])
    expect(after.battle!.tricks).toBe(1)
    expect(after.battle!.popups[0]).toMatchObject({ tone: 'snip' })
  })
  it('使い切りがなければ、選ばずに『つかう』を1枚加える。仕掛けには数えない', () => {
    const after = play(fight(['concept-scissors', 'brace']))
    expect([hand(after), after.battle!.tricks]).toEqual([['brace', 'tsukau'], 0])
  })
  it('手札が10枚でも、分けた2枚はどちらも加わる', () => {
    expect(play(fight(['concept-scissors', 'spare-oil', ...Array<string>(8).fill('brace')]), 9000, 9001).battle!.hand).toHaveLength(10)
  })
  it('『つかう』は、エナジー0でもほかの1枚を使い、足りる分だけ払う', () => {
    const at = (energy: number) => play(fight(['tsukau', 'anchor-drop'], (b) => (b.energy = energy)))
    expect([0, 1, 5].map((energy) => at(energy).battle!.energy)).toEqual([0, 0, 3])
    const { battle } = at(0)
    expect(200 - battle!.enemies[0].hp).toBe(17)
    expect([ids(battle!.exhaustPile), ids(battle!.discardPile), battle!.cardsThisTurn]).toEqual([['tsukau'], ['anchor-drop'], 2])
  })
  it('『つかう』は、使えるカードがないと使えない。手札を選ぶカードは、選ぶ札もランダムに決める', () => {
    expect(canPlay(fight(['tsukau']).battle!, 9000, 0)).toBe(false)
    expect(canPlay(fight(['tsukau', 'tsukau']).battle!, 9000, 0)).toBe(false)
    const after = play(fight(['tsukau', 'concept-scissors', 'spare-oil'], (b, s) => ((b.energy = 0), (s.rng = 5))))
    expect(after.battle!.hand.length + after.battle!.discardPile.length).toBeGreaterThan(0)
    expect(after.battle!.picked).toBe(null)
  })
  it('『つかう』で最後の敵を倒しても、正しく決着する', () => {
    const state = play(fight(['tsukau', 'harpoon'], (b) => b.enemies.forEach((e, i) => (e.hp = i ? 0 : 3))))
    expect(state.phase).toBe('reward')
  })
})

describe('強奪', () => {
  const rob = (edit: (battle: Battle) => void, encounter?: string) => play(fight(['magic-hand'], edit, encounter))
  it('筋力を奪うと、自分に付ける0コストの使い切りになる', () => {
    const state = rob((b) => Object.assign(b.enemies[0], { statuses: { strength: 4, weak: 1 }, block: 9 }))
    expect(state.battle!.enemies[0]).toMatchObject({ statuses: { strength: 0, weak: 1 }, block: 9 })
    const def = cardOf(state.battle!.hand[0])
    expect([def.name, def.cost, def.exhaust, describeCard(def)]).toEqual(['奪った筋力', 0, true, ['自分に筋力4', '使い切り']])
    const after = play(state, state.battle!.hand[0].uid)
    expect([after.battle!.player.statuses.strength, after.battle!.tricks]).toEqual([4, 1])
  })
  it('ブロック、デバフの順に奪い、デバフは敵全体に付ける', () => {
    const shield = rob((b) => (b.enemies[0].block = 9))
    expect(shield.battle!.enemies[0].block).toBe(0)
    expect(play(shield, shield.battle!.hand[0].uid).battle!.player.block).toBe(9)
    const venom = rob((b) => (b.enemies[0].statuses.poison = 6))
    expect(play(venom, venom.battle!.hand[0].uid).battle!.enemies.map(({ statuses }) => statuses.poison)).toEqual([6, 6])
  })
  it('奪うものがなければ1枚引き、仕掛けには数えない', () => {
    const { battle } = rob(() => {})
    expect([ids(battle!.hand), battle!.tricks]).toEqual([['brace'], 0])
  })
  it('トゲを奪うと敵の特性が消え、使えば自分が攻撃を刺し返す', () => {
    const state = rob(() => {}, 'scrap-sentry')
    const [enemy] = state.battle!.enemies
    expect([passiveOf(enemy), lootOf(enemy)]).toEqual([undefined, null])
    const armed = play(state, state.battle!.hand[0].uid)
    expect(armed.battle!.powers['stolen-thorns']).toBe(2)
    let now = armed
    for (let i = 0; i < 4 && lost(now)[0] === 0; i++) now = enemyTurn(now)
    const hits = now.battle!.popups.filter(({ unit, tone, by }) => unit === 'player' && by === 0 && (tone === 'damage' || tone === 'guard')).length
    expect(hits).toBeGreaterThan(0)
    expect(lost(now)[0]).toBe(hits * 2)
  })
})

describe('強化したマジックハンド', () => {
  const armed = (edit: (b: Battle) => void = () => {}, more: string[] = []) =>
    fight(['magic-hand', ...more], (b) => {
      b.hand[0].upgraded = true
      edit(b)
    })
  const icon = (unit: 'player' | number, mark: 'strength' | 'weak' | 'poison' | 'ruin' | 'block' | 'thorns'): StampTarget => ({ kind: 'icon', unit, mark })
  const marks = (state: GameState) => stampChoices(state.battle!, 9000)?.map(({ target }) => (target.kind === 'icon' ? `${target.unit}:${target.mark}` : target.kind)) ?? null

  it('敵と自分の、すべてのアイコンから選べる。未強化は今までどおり敵からだけ', () => {
    const edit = (b: Battle) => {
      Object.assign(b.player, { block: 6, statuses: { strength: 3, weak: 2, poison: 4 } })
      Object.assign(b.enemies[1], { block: 5, statuses: { ruin: 7 } })
    }
    expect(marks(armed(edit))!.sort()).toEqual(['1:block', '1:ruin', 'player:block', 'player:poison', 'player:strength', 'player:weak'])
    const plain = fight(['magic-hand'], edit)
    expect(marks(plain)).toBeNull()
    expect(play(plain, 9000, undefined, 1).battle!.enemies[1].block).toBe(0)
    expect(reducer(armed(edit), { type: 'PLAY_CARD', uid: 9000 }).battle!.hand[0].uid).toBe(9000)
  })
  it('自分のデバフを引っこ抜くと、その場で解け、敵全体に押し付けるカードになる', () => {
    const after = press(armed((b) => (b.player.statuses = { weak: 2, poison: 4 })), icon('player', 'poison'))
    expect(after.battle!.player.statuses).toMatchObject({ weak: 2, poison: 0 })
    const [card] = after.battle!.hand
    expect([cardOf(card).name, cardOf(card).cost, after.battle!.tricks]).toEqual(['奪った毒', 0, 1])
    expect(play(after, card.uid).battle!.enemies.map(({ statuses }) => statuses.poison)).toEqual([4, 4])
  })
  it('自分の筋力をカードにして、×2スタンプで倍にしてから戻せる。ハサミなら半分になる', () => {
    const taken = (stamp: string) => {
      const state = armed((b) => (b.player.statuses.strength = 5), [stamp])
      const after = press(state, icon('player', 'strength'))
      expect(after.battle!.player.statuses.strength).toBe(0)
      after.battle!.hand[0].upgraded = true
      const { uid } = after.battle!.hand[1]
      const inked = reducer(after, { type: 'PLAY_CARD', uid: 9001, stamp: onCard(uid) })
      return play(inked, uid).battle!.player.statuses.strength
    }
    expect(taken('double-stamp')).toBe(10)
    expect(taken('plus-stamp')).toBe(8)
    expect(taken('concept-scissors')).toBe(2)
  })
  it('ふつうのカードの状態異常は、スタンプで変わらない', () => {
    expect(cardOf({ cardId: 'bear-trap', stamps: [double] }).effects).toMatchObject([{ effects: [{ amount: 20 }, { status: 'vulnerable', amount: 2 }] }])
  })
  it('自分のブロックも引っこ抜ける。アイコンが1つもなければ、選ばずに1枚引く', () => {
    const after = press(armed((b) => (b.player.block = 9)), icon('player', 'block'))
    expect(after.battle!.player.block).toBe(0)
    expect(play(after, after.battle!.hand[0].uid).battle!.player.block).toBe(9)
    expect(hand(play(armed()))).toEqual(['brace'])
  })
})

describe('強化した概念のハサミ', () => {
  const sharp = (more: string[] = [], edit: (b: Battle) => void = () => {}) =>
    fight(['concept-scissors', ...more], (b) => {
      b.hand[0].upgraded = true
      edit(b)
    })
  it('使い切りのカードを選べば、これまでどおり2枚に分かれる', () => {
    const after = play(sharp(['spare-oil', 'brace']), 9000, 9001)
    expect([hand(after), ids(after.battle!.exhaustPile), after.battle!.tricks]).toEqual([['brace', 'tsukau', 'kiri'], ['spare-oil'], 1])
    expect(reducer(sharp(['spare-oil', 'brace']), { type: 'PLAY_CARD', uid: 9000, pick: 9002 }).battle!.hand).toHaveLength(3)
  })
  it('未強化では、画面の数字は切れない', () => {
    const state = fight(['concept-scissors', 'spare-oil'])
    expect(stampChoices(state.battle!, 9000)).toBeNull()
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000, stamp: { kind: 'hp', unit: 0 } })).toBe(state)
  })
  it('HP・ブロック・状態異常・予告・エナジー・使い切りの枚数・カードの数字とコストを、切り捨てで半分にする', () => {
    const state = sharp(['harpoon', 'anchor-drop'], (b) => {
      b.enemies[0].hp = 151
      b.enemies[0].block = 9
      b.enemies[1].statuses.poison = 5
      b.exhaustPile = Array.from({ length: 5 }, (_, i) => ({ uid: 9200 + i, cardId: 'spare-oil' }))
    })
    const cut = (target: StampTarget) => press(state, target).battle!
    expect(cut({ kind: 'hp', unit: 0 }).enemies[0].hp).toBe(75)
    expect(cut({ kind: 'hp', unit: 'player' }).player.hp).toBe(45)
    expect(cut({ kind: 'block', unit: 0 }).enemies[0].block).toBe(4)
    expect(cut({ kind: 'status', unit: 1, status: 'poison' }).enemies[1].statuses.poison).toBe(2)
    // 5エナジーから4を払った、残りの1を切る
    expect(cut({ kind: 'energy' }).energy).toBe(0)
    expect([CARDS['concept-scissors'].cost, cardOf(state.battle!.hand[0]).cost]).toEqual([1, 4])
    expect(cut({ kind: 'exhaust' }).exhaustPile).toHaveLength(2)
    expect(cardOf(cut(onCard(9001)).hand[0]).effects[0]).toMatchObject({ amount: 3 })
    expect(cut(onCard(9002, 'cost')).costs[9002]).toBe(1)
    for (const { target, from, to } of stampChoices(state.battle!, 9000)!) {
      expect(to, JSON.stringify(target)).toBe(Math.floor(from / 2))
      expect(stampChoices(state.battle!, 9000)!.some((choice) => choice.target === target)).toBe(false)
    }
    expect(stampBadge([{ op: 'divide', amount: 2 }, { op: 'divide', amount: 2 }])).toBe('÷4')
  })
  it('予告を切ると、実際の攻撃も半分になる', () => {
    const state = sharp()
    const choice = stampChoices(state.battle!, 9000)!.find(({ target }) => target.kind === 'intent')!
    const { enemy, at } = choice.target as Extract<StampTarget, { kind: 'intent' }>
    state.battle!.enemies[1 - enemy].hp = 0
    state.battle!.target = enemy
    const { times = 1 } = nextEnemyMove(state.battle!.enemies[enemy]).effects[at] as { times?: number }
    expect(90 - enemyTurn(press(state, choice.target)).battle!.player.hp).toBe(Math.floor(choice.from / 2) * times)
  })
  it('敵のHPを切ると、減った分だけ画面が大きく揺れる。小さな数字では揺れない', () => {
    const state = sharp([], (b) => (b.enemies[0].statuses.poison = 8))
    const { popups } = press(state, { kind: 'hp', unit: 0 }).battle!
    expect(popups[0]).toMatchObject({ tone: 'slice', amount: 100, unit: 0, text: 'HP 200→100' })
    expect(jolts(popups)[0].power).toBeGreaterThan(1.5)
    expect(jolts(press(state, { kind: 'status', unit: 0, status: 'poison' }).battle!.popups)).toEqual([])
  })
  it('HP1の敵を切ると倒せる。自分は1より減らない', () => {
    const last = sharp([], (b) => {
      b.enemies[0].hp = 1
      b.enemies[1].hp = 0
      b.player.hp = 1
    })
    expect(stampChoices(last.battle!, 9000)!.some(({ target }) => target.kind === 'hp' && target.unit === 'player')).toBe(false)
    expect(press(last, { kind: 'hp', unit: 0 }).phase).toBe('reward')
  })
  it('『つかう』で使うと、分解か切断のどちらかになる', () => {
    const tones = new Set<string>()
    for (let seed = 1; seed < 40; seed++) {
      const { popups, picked, stampOn } = play(
        fight(['tsukau', 'concept-scissors', 'spare-oil'], (b, s) => {
          b.energy = 0
          b.hand[1].upgraded = true
          s.rng = seed
        }),
      ).battle!
      expect([picked, stampOn]).toEqual([null, null])
      for (const { tone } of popups) tones.add(tone)
    }
    expect([tones.has('snip'), tones.has('slice')]).toEqual([true, true])
  })
})

describe('罠', () => {
  /** 2体とも、次は攻撃してくる */
  const facing = (cards: string[], edit?: (b: Battle) => void) => {
    const base = fight(cards, edit)
    const moves = (index: number, step: number) => {
      const probe = structuredClone(base)
      probe.battle!.enemies[index].moveIndex = step
      probe.battle!.enemies[1 - index].hp = 0
      probe.battle!.target = index
      return enemyTurn(probe).battle!.player.hp < 90
    }
    base.battle!.enemies.forEach((enemy, i) => (enemy.moveIndex = [0, 1, 2, 3].find((step) => moves(i, step))!))
    return base
  }
  it('トラバサミは、当たる前に10ダメージと弱体2を与えて消える', () => {
    const set = play(facing(['bear-trap']))
    expect(set.battle!.traps).toMatchObject([{ trap: 'bear' }])
    const after = enemyTurn(set)
    expect([lost(after), after.battle!.traps, after.battle!.tricks]).toEqual([[10, 0], [], 1])
    // 敵のターンの終わりに、いつもどおり1減る
    expect(after.battle!.enemies[0].statuses.vulnerable).toBe(1)
    const texts = after.battle!.popups.map(({ text }) => text)
    expect(texts[0]).toBe('パチンッ！')
    expect(after.battle!.popups.findIndex(({ unit }) => unit === 'player')).toBeGreaterThan(texts.indexOf('-10'))
  })
  it('煙玉は、その敵の攻撃だけを避けて、2枚多く引く', () => {
    const bare = enemyTurn(facing([]))
    const dodged = enemyTurn(play(facing(['smoke-trap'])))
    expect(dodged.battle!.player.hp).toBeGreaterThan(bare.battle!.player.hp)
    expect(dodged.battle!.popups.some(({ text, unit }) => text === 'MISS！' && unit === 'player')).toBe(true)
    expect(dodged.battle!.popups.some(({ unit, by }) => unit === 'player' && by === 0)).toBe(false)
    expect(dodged.battle!.hand).toHaveLength(7)
  })
  it('攻撃1回につき1つずつ働き、3つまで仕掛けられる', () => {
    let state = facing(['smoke-trap', 'smoke-trap', 'bear-trap', 'bear-trap'])
    for (const uid of [9000, 9001, 9002]) state = play(state, uid)
    expect(canPlay(state.battle!, 9003, 0)).toBe(false)
    const after = enemyTurn(state)
    expect([after.battle!.player.hp, after.battle!.traps.map(({ trap }) => trap), after.battle!.tricks]).toEqual([90, ['bear'], 2])
  })
  it('攻撃してこないターンには働かず、罠で倒れた敵は攻撃できない', () => {
    const calm = fight(['bear-trap'], (b) => b.enemies.forEach((e) => (e.hp = 200)), 'hermit-king')
    const quiet = [0, 1, 2, 3, 4, 5].map((step) => {
      const probe = play(calm)
      probe.battle!.enemies[0].moveIndex = step
      return enemyTurn(probe).battle!
    })
    for (const { traps, player, popups } of quiet) {
      const attacked = popups.some(({ unit, by, tone }) => unit === 'player' && by === 0 && (tone === 'damage' || tone === 'guard'))
      expect([traps.length, player.hp <= 90]).toEqual([attacked ? 0 : 1, true])
    }
    const doomed = play(facing(['bear-trap'], (b) => (b.enemies[0].hp = 8)))
    const after = enemyTurn(doomed)
    expect(after.battle!.enemies[0].hp).toBe(0)
    expect(after.battle!.popups.some(({ unit, by }) => unit === 'player' && by === 0)).toBe(false)
  })
})

describe('ジョーカーのペア', () => {
  const look = (state: GameState, index = 0) => {
    const def = handCard(state.battle!, state.battle!.hand[index])
    return [def.cost, describeCard(def, { self: state.battle!.player, foe: state.battle!.enemies[0] })[0], shines(state.battle!, def)]
  }
  it('1枚なら2コスト5ダメージ、2枚そろうとどちらも1コスト10ダメージで光る', () => {
    expect(look(fight(['joker']))).toEqual([2, '5ダメージ', false])
    const pair = fight(['joker', 'joker'])
    expect([look(pair), look(pair, 1)]).toEqual([[1, '10ダメージ', true], [1, '10ダメージ', true]])
    const after = play(pair)
    expect([lost(after)[0], after.battle!.energy]).toEqual([10, 4])
    expect(look(after)).toEqual([2, '5ダメージ', false])
  })
  it('分身は、強化とスタンプごと写す。なければ、引いたカードをこの戦闘だけ書き換える', () => {
    const copied = play(fight(['joker-double', 'joker'], (b) => Object.assign(b.hand[1], { upgraded: true, stamps: [double] })))
    expect(copied.battle!.hand).toMatchObject([{ cardId: 'joker' }, { cardId: 'joker', upgraded: true, stamps: [double], made: true }])
    const state = fight(['joker-double'], (b, s) => (b.drawPile = [{ ...s.run.deck.find(({ cardId }) => cardId === 'brace')! }]))
    const { uid } = state.battle!.drawPile[0]
    const turned = play(state)
    expect(turned.battle!.hand).toMatchObject([{ uid, cardId: 'joker' }])
    expect(turned.run.deck.find((card) => card.uid === uid)!.cardId).toBe('brace')
  })
})

describe('数字の書き換え・入れ替え・投げつけ', () => {
  it('×2スタンプは、数字のあるカードだけを選べて、この戦闘の間だけ2倍になる', () => {
    const state = fight(['double-stamp', 'harpoon', 'spare-oil', 'brace', 'joker', 'bear-trap'])
    expect(stampChoices(state.battle!, 9000)!.flatMap(({ target }) => (target.kind === 'card' && target.part === 'number' ? [target.uid] : []))).toEqual([9001, 9003, 9004, 9005])
    expect(lost(play(press(state, onCard(9001)), 9001))[0]).toBe(12)
    expect(play(press(state, onCard(9003)), 9003).battle!.player.block).toBe(10)
    expect(describeCard(cardOf(press(state, onCard(9004)).battle!.hand[3])).join()).toMatch(/^10ダメージ.*20ダメージ/)
    expect(describeCard(cardOf(press(state, onCard(9005)).battle!.hand[4])).join()).toContain('20ダメージ、敵に弱体2')
  })
  it('戦闘中の書き換えは、デッキのカードに残らない', () => {
    const state = structuredClone(setSail(1, 'ocean', 'trickster'))
    state.run.path = [state.run.map.nodes[0].id]
    startBattle(state, 'lamp-jelly')
    for (const card of [...state.battle!.hand, ...state.battle!.drawPile]) card.stamps = [double]
    expect(state.run.deck.some(({ stamps }) => stamps)).toBe(false)
  })
  it('入れ替えマジックは、狙った敵とブロックを丸ごと交換して使い切りになる', () => {
    const { battle } = play(fight(['bar-swap'], (b) => ((b.player.block = 3), (b.enemies[1].block = 18))), 9000, undefined, 1)
    expect([battle!.player.block, battle!.enemies[1].block, ids(battle!.exhaustPile)]).toEqual([18, 3, ['bar-swap']])
  })
  it('UI投げつけは、レリックの数×5ダメージで、すべてのレリックが光る', () => {
    const state = fight(['ui-throw'], (b, s) => {
      s.run.relics = ['silver-scissors', 'old-lantern', 'whalebone-flute', 'salted-chart']
      b.relicCount = 4
    })
    const after = play(state)
    expect([lost(after), new Set(after.battle!.activations.map(({ relicId }) => relicId)).size]).toEqual([[20, 0], 4])
  })
  it('フィナーレは、仕掛けの回数×6を全体に与え、予告とも一致する', () => {
    const state = fight(['illusion-finale'], (b) => (b.tricks = 4))
    expect(describeCard(handCard(state.battle!, state.battle!.hand[0]), { self: state.battle!.player, foe: state.battle!.enemies[0] })).toEqual(['全体に24ダメージ（仕掛け4回×6）'])
    expect(lost(play(state))).toEqual([24, 24])
    expect(previewCard(state, 9000)!.enemies.map(({ hp }) => hp)).toEqual([176, 176])
  })
})

it('カードの補足に、作られるカードと、罠・強奪・仕掛けの説明が付く', () => {
  expect(madeCards(CARDS['concept-scissors'])).toEqual(['tsukau', 'kiri'])
  expect(cardTerms(CARDS['bear-trap'])).toEqual(['vulnerable', 'trap'])
  expect(cardTerms(CARDS['magic-hand'])).toEqual(['steal'])
  expect(cardTerms(cardOf({ cardId: 'concept-scissors', upgraded: true }))).toEqual(['halve', 'exhaust'])
  expect(cardTerms(CARDS['illusion-finale'])).toEqual(['trick'])
})

describe('画面の数字の改ざん', () => {
  const kinds = (state: GameState) => [...new Set(stampChoices(state.battle!, 9000)!.map(({ target }) => target.kind))].sort()
  const upgraded = (cardId: string, edit: (b: Battle) => void = () => {}) =>
    fight([cardId, 'harpoon'], (b) => {
      b.hand[0].upgraded = true
      b.player.hp = 40
      edit(b)
    })
  const pile = (n: number) => (b: Battle) => void (b.exhaustPile = Array.from({ length: n }, (_, i) => ({ uid: 9200 + i, cardId: 'spare-oil' })))
  /** 敵の予告のうち、攻撃の数字 */
  const attackOf = ({ battle }: GameState) => {
    const found = stampChoices(battle!, 9000)!.flatMap(({ target, to }) =>
      target.kind === 'intent' && nextEnemyMove(battle!.enemies[target.enemy]).effects[target.at].kind === 'damage' ? [{ target, to }] : [],
    )
    if (found.length === 0) throw new Error('攻撃してくる敵がいない')
    return found[0]
  }

  it('エナジーとHPは、強化した3種のスタンプだけが選べて、説明にも書いてある', () => {
    for (const id of ['double-stamp', 'plus-stamp', 'minus-stamp']) {
      const edit = (b: Battle) => {
        pile(2)(b)
        b.player.statuses.poison = 2
        b.player.hp = 40
        b.enemies[0].hp = 90
      }
      const plain = fight([id, 'harpoon'], edit)
      expect(kinds(plain), id).toEqual(['card', 'exhaust', 'intent', 'status'])
      expect(kinds(upgraded(id, edit)), id).toEqual(['card', 'energy', 'exhaust', 'hp', 'intent', 'status'])
      const forbidden: StampTarget[] = [{ kind: 'energy' }, { kind: 'hp', unit: 'player' }, { kind: 'hp', unit: 0 }]
      for (const stamp of forbidden) expect(reducer(plain, { type: 'PLAY_CARD', uid: 9000, stamp })).toBe(plain)
      expect(describeCard(CARDS[id]).join()).toContain('強化するとマナやHPも書き換え可能になる！')
      expect(describeCard(cardOf({ cardId: id, upgraded: true })).join()).toContain('マナとHPまで書き換え可能！')
    }
  })
  it('押す場所を選ばなければ使えない', () => {
    const state = fight(['plus-stamp', 'harpoon'])
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 })).toBe(state)
  })
  it('カードの数字とコストを、この戦闘の間書き換える。重ねると、押した順に効く', () => {
    expect(lost(play(press(fight(['plus-stamp', 'harpoon']), onCard(9001)), 9001))[0]).toBe(9)
    expect(play(press(fight(['minus-stamp', 'anchor-drop']), onCard(9001, 'cost')), 9001).battle!.energy).toBe(4)
    expect(cardOf({ cardId: 'harpoon', stamps: [{ op: 'plus', amount: 3 }, double] }).effects[0]).toMatchObject({ amount: 18 })
    expect(stampBadge([double, double, { op: 'plus', amount: 3 }])).toBe('×4 ＋3')
  })
  it('予告の書き換えは、実際の攻撃と一致し、行動したら消える', () => {
    const state = fight(['double-stamp'])
    const { target, to } = attackOf(state)
    state.battle!.enemies[1 - target.enemy].hp = 0
    state.battle!.target = target.enemy
    const after = press(state, target)
    const foe = after.battle!.enemies[target.enemy]
    const shown = nextEnemyMove(foe).effects[target.at] as Parameters<typeof effectDamage>[0]
    expect(effectDamage(shown, foe, after.battle!.player)).toBe(to)
    const done = enemyTurn(after)
    expect(90 - done.battle!.player.hp).toBe(to * (shown.times ?? 1))
    expect(done.battle!.enemies[target.enemy].stamps).toBeUndefined()
  })
  it('予告を0にした攻撃は起きない', () => {
    const state = fight(['minus-stamp'])
    const { target } = attackOf(state)
    state.battle!.enemies[1 - target.enemy].hp = 0
    state.battle!.target = target.enemy
    state.battle!.enemies[target.enemy].stamps = { [target.at]: [{ op: 'plus', amount: -99 }] }
    const done = enemyTurn(state)
    expect([done.battle!.player.hp, done.battle!.popups.some(({ unit, by }) => unit === 'player' && by === target.enemy)]).toEqual([90, false])
  })
  it('状態異常の数を書き換える。0になれば消える', () => {
    const state = fight(['minus-stamp'], (b) => (b.player.statuses.poison = 2))
    expect(press(state, { kind: 'status', unit: 'player', status: 'poison' }).battle!.player.statuses.poison).toBe(0)
    const venom = fight(['double-stamp'], (b) => (b.enemies[1].statuses.poison = 7))
    expect(press(venom, { kind: 'status', unit: 1, status: 'poison' }).battle!.enemies[1].statuses.poison).toBe(14)
  })
  it('エナジーは、コストを払った残りを書き換える', () => {
    expect(press(upgraded('double-stamp'), { kind: 'energy' }).battle!.energy).toBe(8)
    expect(press(upgraded('plus-stamp'), { kind: 'energy' }).battle!.energy).toBe(7)
  })
  it('HPは最大HPを超えず、自分は1より減らない。敵は倒せる', () => {
    const mine: StampTarget = { kind: 'hp', unit: 'player' }
    expect(press(upgraded('plus-stamp'), mine).battle!.player.hp).toBe(43)
    expect(press(upgraded('double-stamp', (b) => (b.player.hp = 60)), mine).battle!.player.hp).toBe(90)
    expect(press(upgraded('minus-stamp', (b) => (b.player.hp = 3)), mine).battle!.player.hp).toBe(1)
    const last = upgraded('minus-stamp', (b) => {
      b.enemies[0].hp = 3
      b.enemies[1].hp = 0
    })
    expect(press(last, { kind: 'hp', unit: 0 }).phase).toBe('reward')
  })
  it('使い切りの枚数を増やすと、同じ数の偽物が紛れ込み、総決算の火力になる', () => {
    const after = press(fight(['double-stamp', 'memory-tally'], pile(3)), { kind: 'exhaust' })
    const { exhaustPile, hand: left, player, enemies } = after.battle!
    const fakes = exhaustPile.filter(({ fake }) => fake)
    expect([exhaustPile.length, fakes.length]).toEqual([6, 3])
    for (const { fake } of fakes) expect(FAKE[fake!.id].lines[fake!.line]).toBeTruthy()
    expect(describeCard(handCard(after.battle!, left[0]), { self: player, foe: enemies[0] }).join()).toContain('現在：6枚 → 合計24ダメージ')
    expect(lost(play(after, 9001))[0]).toBe(24)
    expect(retrievable(after.battle!).some(({ fake }) => fake)).toBe(false)
    expect(reducer(after, { type: 'RETRIEVE_CARD', uid: fakes[0].uid })).toBe(after)
  })
  describe('概念のハサミ＋に巻き込まれる偽物', () => {
    const junk = (b: Battle) =>
      void (b.exhaustPile = [{ uid: 9200, cardId: 'spare-oil' }, ...FAKES.map(({ id }, i) => ({ uid: 9201 + i, cardId: 'fake', made: true, fake: { id, line: 0 } }))])
    /** 乱数を変えて何度も使い、真っ二つになった偽物を集める */
    const tries = (card: { cardId: string; upgraded?: boolean }, use: (state: GameState) => GameState, edit: (b: Battle) => void = junk) =>
      Array.from({ length: 400 }, (_, seed) => {
        const state = fight([card.cardId, 'spare-oil'], (b, s) => {
          b.hand[0].upgraded = card.upgraded
          edit(b)
          s.rng = seed * 7919 + 1
        })
        const { exhaustPile, strayCuts } = use(state).battle!
        return { cut: exhaustPile.filter(({ fake }) => fake?.halved), strayCuts, exhaustPile }
      })
    const sharp = { cardId: 'concept-scissors', upgraded: true }
    const slash = (state: GameState) => press(state, { kind: 'hp', unit: 0 })

    it('数字を切ると、約7割で1つだけ真っ二つになり、どの文も出る', () => {
      const runs = tries(sharp, slash)
      const hits = runs.filter(({ cut }) => cut.length > 0)
      expect(runs.every(({ cut, strayCuts }) => cut.length === strayCuts && strayCuts <= 1)).toBe(true)
      expect(hits.length / runs.length).toBeGreaterThan(0.62)
      expect(hits.length / runs.length).toBeLessThan(0.78)
      const seen = new Set(hits.map(({ cut }) => fakeText(cut[0].fake!).text))
      expect([...seen].sort()).toEqual(FAKES.flatMap(({ cutLines }) => cutLines).sort())
      // 枚数も、本物のカードも変わらない
      expect(runs.every(({ exhaustPile }) => exhaustPile.length === 6 && exhaustPile[0].cardId === 'spare-oil')).toBe(true)
    })
    it('強化したハサミでカードを分解したときも巻き込まれる。未強化では起きない', () => {
      const split = (state: GameState) => play(state, 9000, 9001)
      expect(tries(sharp, split).some(({ cut }) => cut.length === 1)).toBe(true)
      expect(tries({ cardId: 'concept-scissors' }, split).every(({ cut }) => cut.length === 0)).toBe(true)
    })
    it('偽物がないか、もう全部切れていれば、何も起きない', () => {
      expect(tries(sharp, slash, pile(3)).every(({ strayCuts }) => strayCuts === 0)).toBe(true)
      const done = (b: Battle) => {
        junk(b)
        for (const { fake } of b.exhaustPile) if (fake) Object.assign(fake, { halved: true })
      }
      expect(tries(sharp, slash, done).every(({ strayCuts }) => strayCuts === 0)).toBe(true)
    })
    it('割れた絵と、変わった名前と文が一覧に出る', () => {
      for (const { id, name, cutLines } of FAKES)
        cutLines.forEach((text, line) => {
          const html = renderToStaticMarkup(createElement(FakeCard, { id, line, halved: true, onClick: () => {} }))
          for (const part of ['fake-half-top', 'fake-half-bottom', `${name}（真っ二つ）`, text]) expect(html).toContain(part)
        })
    })
  })
  it('偽物は、どれにも絵と文がある', () => {
    for (const { id, name, lines } of FAKES) {
      lines.forEach((text, line) => {
        const html = renderToStaticMarkup(createElement(FakeCard, { id, line, onClick: () => {} }))
        for (const part of ['<svg', name, ...text.split('|')]) expect(html).toContain(part)
      })
    }
  })
  it('0枚からでも、＋3なら3枚になる。×2は選べない', () => {
    expect(press(fight(['plus-stamp']), { kind: 'exhaust' }).battle!.exhaustPile).toHaveLength(3)
    expect(kinds(fight(['double-stamp']))).not.toContain('exhaust')
  })
  it('使い切りの枚数を減らすと、一覧の後ろから消える。デッキからは消えない', () => {
    const state = fight(['minus-stamp'], pile(5))
    const after = press(state, { kind: 'exhaust' })
    expect(after.battle!.exhaustPile.map(({ uid }) => uid)).toEqual([9200, 9201])
    expect(after.battle!.vanished.map(({ uid }) => uid)).toEqual([9202, 9203, 9204])
    expect(after.run.deck).toEqual(state.run.deck)
    expect(press(fight(['minus-stamp'], pile(2)), { kind: 'exhaust' }).battle!.exhaustPile).toEqual([])
  })
  it('『つかう』でスタンプを使うと、押す場所もランダムに決まる', () => {
    const texts = new Set<string>()
    for (let seed = 1; seed < 30; seed++) {
      const after = play(
        fight(['tsukau', 'plus-stamp', 'harpoon'], (b, s) => {
          b.energy = 0
          b.hand[2].cardId = 'brace'
          s.rng = seed
        }),
      )
      expect(after.battle!.stampOn).toBeNull()
      for (const { text } of after.battle!.popups) texts.add(text)
    }
    expect(texts.size).toBeGreaterThan(2)
  })
})
