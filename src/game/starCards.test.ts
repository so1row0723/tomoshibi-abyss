import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BattleScreen } from '../components/BattleScreen'
import { MapScreen } from '../components/MapScreen'
import { CARDS, rewardPool, UPGRADED_CARDS } from '../data/cards'
import { autoPlay, setSail } from './autoplay'
import { canPlay, scriedCards, startBattle } from './battle'
import { cardTerms } from './cardStatus'
import { describeCard, pickOutcome } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import { handCard } from './relicRules'
import type { CardInstance, GameState, WorldType } from './types'

type Battle = NonNullable<GameState['battle']>
type Hand = (string | Partial<CardInstance>)[]
const instance = (card: Hand[number], uid: number): CardInstance => (typeof card === 'string' ? { uid, cardId: card } : { cardId: '', uid, ...card })
const plus = (cardId: string) => ({ cardId, upgraded: true })

/** 手札とスターを決めた戦闘。レリックはなく、敵2体のHPは200、山札は身構え10枚 */
function fight(stars: number, hand: Hand, edit: (battle: Battle) => void = () => {}, world: WorldType = 'ocean') {
  const state = structuredClone(setSail(1, world, 'stargazer'))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'moray-pair')
  const battle = state.battle!
  battle.energy = 9
  battle.stars = stars
  battle.hand = hand.map((card, i) => instance(card, 9000 + i))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'brace' }))
  battle.discardPile = []
  for (const enemy of battle.enemies) Object.assign(enemy, { hp: 200, maxHp: 200, block: 0, statuses: {} })
  Object.assign(battle.player, { hp: 90, maxHp: 90, block: 0, statuses: {} })
  edit(battle)
  return state
}
const play = (state: GameState, uid = 9000, pick?: number) => {
  const next = reducer(state, { type: 'PLAY_CARD', uid, pick })
  if (next === state) throw new Error(`使えなかった: ${uid}`)
  return next
}
const endTurn = (state: GameState) => reducer(state, { type: 'END_TURN' })
const enemyTurn = (state: GameState) => reducer(endTurn(state), { type: 'ENEMY_ACT' })
const lost = ({ battle }: GameState) => battle!.enemies.map(({ hp }) => 200 - hp)
const text = ({ battle }: GameState, index = 0) => describeCard(handCard(battle!, battle!.hand[index]), { self: battle!.player, foe: battle!.enemies[battle!.target] })
/** 敵を1体だけにして、一撃で倒せるようにする */
const last = (b: Battle) => {
  b.enemies[0].hp = 1
  b.enemies[1].hp = 0
}

it('10種が、指定のコスト・種類・レア度でそろい、報酬に並ぶ', () => {
  const cards = [
    ['galactic-guard', '銀河の守護', 1, undefined, 'skill', 'common'],
    ['star-divination', '星詠みの占術', 1, undefined, 'skill', 'common'],
    ['astral-strike', '星辰の一撃', 1, undefined, 'attack', 'uncommon'],
    ['stardust-interest', '星屑の複利', 1, undefined, 'power', 'uncommon'],
    ['starlight-alchemy', '星光の錬金術', 0, undefined, 'skill', 'uncommon'],
    ['star-rain', '満天の星雨', 1, 2, 'attack', 'uncommon'],
    ['eclipse-price', '星蝕の代償', 0, undefined, 'skill', 'uncommon'],
    ['constellation-link', '星座の連結', 1, undefined, 'power', 'rare'],
    ['orion-verdict', 'オリオンの裁き', 2, 4, 'attack', 'rare'],
    ['astral-legacy', '星界の継承', 3, undefined, 'skill', 'rare'],
  ]
  for (const [id, ...rest] of cards) {
    const { name, cost, starCost, type, rarity, owner } = CARDS[id as string]
    expect([name, cost, starCost, type, rarity]).toEqual(rest)
    expect(owner).toBe('stargazer')
    expect(rewardPool('stargazer')).toContain(id)
    expect(cardTerms(CARDS[id as string])).toContain('star')
    const [before, after] = [CARDS, UPGRADED_CARDS].map((set) => [set[id as string].cost, describeCard(set[id as string])])
    expect(after).not.toEqual(before)
  }
  for (const id of ['starlight-alchemy', 'eclipse-price', 'astral-legacy']) expect(CARDS[id].exhaust).toBe(true)
  expect(UPGRADED_CARDS['astral-legacy'].cost).toBe(2)
})

describe('スターを使わずに強くなるカード', () => {
  it('銀河の守護は4+スター×3ブロック。説明文も、今の数で計算される', () => {
    const state = fight(5, ['galactic-guard'])
    expect(text(state)).toEqual(['19ブロック（スター5×3を含む）'])
    const { battle } = play(state)
    expect([battle!.player.block, battle!.stars]).toEqual([19, 5])
    expect(text(fight(0, ['galactic-guard']))[0]).toContain('4ブロック')
    expect(describeCard(CARDS['galactic-guard'])).toEqual(['4ブロック（スター1につき+3）'])
  })
  it('星辰の一撃は6+スター×2、強化すると×3。弱体なども含めた最後の数字を書く', () => {
    const state = fight(5, ['astral-strike', plus('astral-strike')])
    expect([text(state)[0], text(state, 1)[0]]).toEqual(['16ダメージ（スター5×2を含む）', '21ダメージ（スター5×3を含む）'])
    expect([lost(play(state)), lost(play(state, 9001)), play(state).battle!.stars]).toEqual([[16, 0], [21, 0], 5])
    const weak = fight(5, ['astral-strike'], (b) => (b.enemies[0].statuses.vulnerable = 1))
    expect(text(weak)[0]).toContain('24ダメージ')
    expect(lost(play(weak))).toEqual([24, 0])
  })
  it('ほかのカードでスターが増えると、手札の数字もすぐ変わる', () => {
    const state = fight(2, ['eclipse-price', 'astral-strike'])
    expect(text(state, 1)[0]).toContain('10ダメージ')
    expect(text(play(state))[0]).toContain('16ダメージ')
  })
})

describe('星詠みの占術', () => {
  const deck = (...ids: string[]) => (b: Battle) => (b.drawPile = ids.map((cardId, i) => ({ uid: 9200 + i, cardId })))
  it('山札の上の3枚を見て、捨てた枚数だけスターを得る。残したカードの順番は変わらない', () => {
    // 山札は、最後のものから引く
    const state = play(fight(1, ['star-divination'], deck('brace', 'harpoon', 'brace', 'harpoon')))
    expect(scriedCards(state.battle!).map(({ uid }) => uid)).toEqual([9203, 9202, 9201])
    const done = reducer(state, { type: 'SCRY', uids: [9203, 9201] })
    expect(done.battle!.stars).toBe(3)
    expect(done.battle!.drawPile.map(({ uid }) => uid)).toEqual([9200, 9202])
    expect(done.battle!.discardPile.map(({ uid }) => uid).sort()).toEqual([9000, 9201, 9203])
    expect(reducer(state, { type: 'SCRY', uids: [] }).battle).toMatchObject({ stars: 1, scry: 0 })
  })
  it('選ぶまでは、ほかのカードもターン終了も受け付けない。見ていないカードは捨てられない', () => {
    const state = play(fight(1, ['star-divination', 'harpoon'], deck('brace', 'harpoon', 'brace', 'harpoon')))
    expect(canPlay(state.battle!, 9001, 0)).toBe(false)
    for (const action of [{ type: 'END_TURN' }, { type: 'SCRY', uids: [9200] }, { type: 'SCRY', uids: [9203, 9203] }] as const) {
      expect(reducer(state, action as Parameters<typeof reducer>[1])).toBe(state)
    }
    const idle = fight(1, ['harpoon'])
    expect(reducer(idle, { type: 'SCRY', uids: [] })).toBe(idle)
  })
  it('山札が足りなければ捨て札を切り直して下に足し、どちらもなければ何も起きない', () => {
    const short = play(fight(0, ['star-divination'], (b) => {
      deck('harpoon')(b)
      b.discardPile = [1, 2, 3].map((n) => ({ uid: 9300 + n, cardId: 'brace' }))
    }))
    expect(scriedCards(short.battle!).map(({ cardId }) => cardId)).toEqual(['harpoon', 'brace', 'brace'])
    const none = play(fight(0, ['star-divination'], (b) => (b.drawPile = [])))
    expect(none.battle!.scry).toBe(0)
    expect(endTurn(none)).not.toBe(none)
  })
  it('使うと選ぶ窓が出る', () => {
    const html = renderToStaticMarkup(createElement(BattleScreen, { state: play(fight(0, ['star-divination'])), dispatch: () => {} }))
    expect(html).toContain('捨てずに、このまま残す')
  })
})

describe('スターを増やすカード', () => {
  it('星屑の複利は、ターン終了時にスター2個につき1個。重ねると2個ずつ', () => {
    expect(endTurn(play(fight(5, ['stardust-interest']))).battle!.stars).toBe(7)
    expect(endTurn(play(play(fight(4, ['stardust-interest', 'stardust-interest'])), 9001)).battle!.stars).toBe(8)
    expect(endTurn(play(fight(1, ['stardust-interest']))).battle!.stars).toBe(1)
    expect(endTurn(play(fight(90, ['stardust-interest']))).battle!.stars).toBe(99)
    expect(enemyTurn(enemyTurn(play(fight(4, ['stardust-interest'])))).battle!.stars).toBe(9)
  })
  it('星光の錬金術は、選んだ手札を使い切りにして、コスト×2のスターを得る', () => {
    const state = fight(1, ['starlight-alchemy', 'orion-verdict', 'stardust-arrow'])
    expect(pickOutcome(CARDS['starlight-alchemy'], CARDS['orion-verdict'])).toBe('スター+4')
    const { battle } = play(state, 9000, 9001)
    expect([battle!.stars, battle!.exhaustPile.map(({ cardId }) => cardId).sort()]).toEqual([5, ['orion-verdict', 'starlight-alchemy']])
    expect(play(state, 9000, 9002).battle!.stars).toBe(1)
    expect(reducer(state, { type: 'PLAY_CARD', uid: 9000 })).toBe(state)
    expect(play(fight(1, [plus('starlight-alchemy'), 'orion-verdict']), 9000, 9001).battle!.stars).toBe(7)
  })
  it('星蝕の代償は、HP4を払ってスター3', () => {
    const { battle } = play(fight(0, ['eclipse-price']))
    expect([battle!.player.hp, battle!.stars]).toEqual([86, 3])
  })
})

describe('スターを使うカード', () => {
  it('満天の星雨は、ランダムに6ダメージを3回。倒したときだけスター2が戻る', () => {
    const state = play(fight(3, ['star-rain']))
    expect(lost(state)[0] + lost(state)[1]).toBe(18)
    expect(state.battle!.stars).toBe(1)
    const killed = play(fight(3, ['star-rain'], (b) => b.enemies.forEach((e) => (e.hp = 6))))
    expect([killed.phase, killed.battle!.stars]).toEqual(['reward', 3])
    expect(canPlay(fight(1, ['star-rain']).battle!, 9000, 0)).toBe(false)
  })
  it('星座の連結は、スターを使うカードだけに反応して、2枚引き全体に5ダメージ', () => {
    const linked = play(fight(4, ['constellation-link', 'comet-fall', 'harpoon']))
    const comet = play(linked, 9001)
    expect(lost(comet)).toEqual([19, 5])
    expect(comet.battle!.hand).toHaveLength(3)
    expect(play(linked, 9002).battle!.hand).toHaveLength(1)
  })
  it('オリオンの裁きは30ダメージで、次のターンだけエナジー+2', () => {
    const state = play(fight(4, ['orion-verdict']))
    expect([lost(state), state.battle!.stars, state.battle!.energy]).toEqual([[30, 0], 0, 7])
    const next = enemyTurn(state)
    expect(next.battle!.energy).toBe(5)
    expect(enemyTurn(next).battle!.energy).toBe(3)
  })
})

describe('星界の継承', () => {
  it('ターンの終わりに一度だけスターが2倍になる。複利の分も合わせる', () => {
    const once = endTurn(play(fight(6, ['astral-legacy'])))
    expect(once.battle!.stars).toBe(12)
    expect(enemyTurn(reducer(once, { type: 'ENEMY_ACT' })).battle!.stars).toBe(12)
    expect(endTurn(play(play(fight(6, ['stardust-interest', 'astral-legacy'])), 9001)).battle!.stars).toBe(18)
  })
  const win = (stars: number, ...cards: Hand) => {
    let state = fight(stars, [...cards, 'harpoon'], last)
    cards.forEach((_, i) => (state = play(state, 9000 + i)))
    return play(state, 9000 + cards.length)
  }
  it('勝つと残ったスターの半分、強化していれば全部を、次の戦闘の初めに引き継ぐ', () => {
    expect([win(9, 'astral-legacy').run.stars, win(9, plus('astral-legacy')).run.stars, win(9).run.stars]).toEqual([4, 9, 0])
    const won = win(9, plus('astral-legacy'))
    expect(won.phase).toBe('reward')
    const next = structuredClone(won)
    next.run.relics = ['star-compass']
    startBattle(next, 'moray-pair')
    // 羅針盤の2も加わり、引き継いだ分は使い終わる
    expect([next.battle!.stars, next.run.stars]).toEqual([11, 0])
    expect(next.battle!.popups[0].text).toBe('引き継いだスター +9')
    // その次へは、もう一度使わないと引き継がない
    startBattle(next, 'moray-pair')
    expect(next.battle!.stars).toBe(2)
  })
  it('マップの画面に、引き継ぐ数が出る。なければ出ない', () => {
    const map = (stars: number) => {
      const state = structuredClone(setSail(1, 'ocean', 'stargazer'))
      state.run.stars = stars
      return renderToStaticMarkup(createElement(MapScreen, { state, run: state.run, dispatch: () => {} } as unknown as Parameters<typeof MapScreen>[0]))
    }
    expect(map(7)).toContain('次の戦闘へ引き継ぐスター 7')
    expect(map(0)).not.toContain('次の戦闘へ引き継ぐスター')
  })
  it('ダブルボス戦の1体目に勝ったときも、2体目へ引き継ぐ', () => {
    const state = fight(8, [plus('astral-legacy'), 'harpoon'], last, 'purgatory')
    state.battle!.encounterId = state.run.map.bosses.at(-1)!
    const encore = play(play(state), 9001)
    expect([encore.phase, encore.run.stars]).toEqual(['encore', 8])
    expect(reducer(encore, { type: 'FACE_ENCORE' }).battle!.stars).toBe(8)
  })
})

it('使う前の予告が、実際の結果と一致する', () => {
  for (const id of ['galactic-guard', 'astral-strike', 'eclipse-price', 'orion-verdict']) {
    const state = fight(5, [id])
    expect(previewCard(state, 9000)).toEqual(play(state).battle)
  }
})

it('10種を入れたデッキで、矛盾なく最後まで進み、どのカードも使われる', () => {
  const ids = rewardPool('stargazer').filter((id) => CARDS[id].owner === 'stargazer').slice(-10)
  const used = new Set<string>()
  for (let seed = 1; seed <= 12; seed++) {
    let added = false
    autoPlay(
      seed,
      'ocean',
      (state) => {
        if (!added) state.run.deck.push(...ids.map((cardId) => ({ uid: state.nextId++, cardId })))
        added = true
        state.battle?.discardPile.concat(state.battle.exhaustPile).forEach(({ cardId }) => used.add(cardId))
      },
      'stargazer',
    )
  }
  expect(ids).toHaveLength(10)
  for (const id of ids) expect(used).toContain(id)
}, 60_000)
