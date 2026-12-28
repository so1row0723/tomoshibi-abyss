import { describe, expect, it } from 'vitest'
import { CARDS, rewardPool } from '../data/cards'
import { EVENTS } from '../data/events'
import { ORIGIN_LIST } from '../data/origins'
import { PERSONALITIES, PERSONALITY_LIST } from '../data/personalities'
import { relicPool, RELICS } from '../data/relics'
import { ROLE_LIST } from '../data/roles'
import { WORLD_LIST } from '../data/worlds'
import { autoPlay, openChest, setSail } from './autoplay'
import { startBattle } from './battle'
import { describeCard } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import { openShop } from './rewards'
import { handCard } from './relicRules'
import type { CardInstance, GameState } from './types'

/** 性格のレリックだけを持つ戦闘。敵のHPは60にそろえる */
function fight(personality: string, hand: string[], edit: (state: GameState) => void = () => {}, encounterId = 'lamp-jelly') {
  const state = structuredClone(setSail(1, 'ocean', 'pirate', personality))
  state.run.relics = [PERSONALITIES[personality].relic.id]
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  state.battle!.energy = 9
  state.battle!.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  for (const enemy of state.battle!.enemies) enemy.hp = 60
  edit(state)
  return state
}
const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const endTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
const foeHp = (state: GameState) => state.battle!.enemies[0].hp
const lit = (state: GameState) => state.battle!.activations.map(({ relicId }) => relicId)

describe('役職 × 性格 × 世界', () => {
  it('どの組み合わせでも、2つの初期レリックと特有カードを持って出航する', () => {
    for (const role of ROLE_LIST) {
      for (const own of PERSONALITY_LIST) {
        for (const world of WORLD_LIST) {
          const { run } = openChest(1, world.id, role.id, own.id)
          expect(run).toMatchObject({ role: role.id, personality: own.id, worldType: world.id, hp: run.maxHp })
          expect(run.relics).toEqual([role.relic.id, own.relic.id])
          expect(run.deck.map(({ cardId }) => cardId)).toEqual([...role.deck, own.cards[0].id, ...(world.rules.startingCards ?? [])])
          expect(run.maxHp).toBe(role.maxHp + (world.rules.maxHpChange ?? 0))
        }
      }
    }
  })

  it('データに書いただけで、カード・レリック・報酬の候補に登録される', () => {
    for (const { id, relic, cards } of ORIGIN_LIST) {
      expect(RELICS[relic.id].starterOf).toBe(id)
      for (const card of cards) {
        expect(CARDS[card.id].owner).toBe(id)
        expect(rewardPool(id).includes(card.id)).toBe(!card.starter && !card.generated)
        expect(rewardPool()).not.toContain(card.id)
      }
      expect(relicPool(id)).not.toContain(relic.id)
    }
    // 名前が重なると、あとのものに上書きされてしまう
    const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length)
    unique(ORIGIN_LIST.map(({ id }) => id))
    unique([...ORIGIN_LIST.flatMap(({ cards }) => cards.map(({ id }) => id)), ...rewardPool()])
    // 役職の id は文字列なので、書き間違いはここで見つける
    const roles = ROLE_LIST.map(({ id }) => id)
    for (const { deck } of ROLE_LIST) for (const id of deck) expect(CARDS[id], id).toBeTruthy()
    for (const { choices } of Object.values(EVENTS)) for (const { role } of choices) if (role) expect(roles).toContain(role)
    for (const { notFor } of Object.values(RELICS)) if (notFor) expect(roles).toContain(notFor)
  })

  it('報酬には、自分の性格のカードだけが混ざる', () => {
    for (const { id, cards } of PERSONALITY_LIST) {
      const seen = new Set<string>()
      for (let seed = 1; seed <= 25; seed++) {
        autoPlay(seed, 'ocean', ({ reward, shop }) => {
          for (const cardId of [...(reward?.cards ?? []), ...(shop?.cards ?? []).map((item) => item.id)]) seen.add(cardId)
        }, 'pirate', id)
      }
      const own = [...seen].filter((cardId) => PERSONALITIES[CARDS[cardId].owner])
      expect(own.sort()).toEqual(cards.map((card) => card.id).sort())
    }
  }, 120_000)
})

describe('熱血', () => {
  it('魂の解放を使ったターンは、他の攻撃カード1枚ごとに、魂のフルスイングが2ダメージ増える', () => {
    const swing = (others: string[]) =>
      200 - foeHp(play(play(fight('passionate', ['soul-release', 'soul-swing', ...others], (s) => (s.battle!.enemies[0].hp = 200))), 9001))
    expect(swing([])).toBe(8)
    expect(swing(['brace'])).toBe(8)
    expect(swing(['harpoon', 'brace', 'harpoon'])).toBe(12)
    expect(swing(['harpoon', 'soul-swing', 'harpoon'])).toBe(14)
    expect(swing(Array<string>(8).fill('harpoon'))).toBe(24)
  })

  it('魂の解放は、使ったターンの終わりに消える', () => {
    const used = play(fight('passionate', ['soul-release', 'soul-swing', 'harpoon', 'extreme-drive']))
    expect(used.battle!.powers).toEqual({ 'soul-release': 2 })
    const next = endTurn(play(used, 9003))
    expect(next.battle!.powers).toEqual({ 'extreme-drive': 2 })
    next.battle!.hand = ['soul-swing', 'harpoon'].map((cardId, i) => ({ uid: 9500 + i, cardId }))
    const before = foeHp(next)
    expect(before - foeHp(play(next, 9500))).toBe(8)
  })

  it('極限のやる気を使うたび、1枚ごとの上がり幅が2増える', () => {
    let state = fight('passionate', ['extreme-drive', 'extreme-drive', 'soul-swing', 'harpoon', 'harpoon', 'soul-release'])
    state = play(play(state), 9005)
    expect(foeHp(play(state, 9002))).toBe(60 - (8 + 4 * 2))
    state = play(state, 9001)
    expect(state.battle!.powers).toEqual({ 'extreme-drive': 4, 'soul-release': 2 })
    expect(foeHp(play(state, 9002))).toBe(60 - (8 + 6 * 2))
    // ほかの攻撃カードには乗らない
    expect(foeHp(play(state, 9003))).toBe(54)
  })

  it('魂の解放を使わなければ、増えない', () => {
    expect(foeHp(play(fight('passionate', ['soul-swing', 'harpoon'])))).toBe(52)
  })

  it('燃える闘魂は、1ターン目から5ターンに1回、手札の攻撃カード1枚をそのターンだけ1.5倍にする', () => {
    let state = fight('passionate', [])
    const turns: number[] = []
    for (let i = 0; i < 11; i++) {
      const { battle } = state
      if (battle!.hotCard) {
        turns.push(battle!.turn)
        expect(lit(state)).toContain('burning-spirit')
      }
      Object.assign(battle!, { player: { ...battle!.player, hp: 60, block: 0, statuses: {} } })
      battle!.discardPile = Array.from({ length: 12 }, (_, n) => ({ uid: 8000 + n, cardId: n % 2 ? 'harpoon' : 'brace' }))
      battle!.drawPile = []
      state = endTurn(state)
    }
    expect(turns).toEqual([1, 6, 11])
  })

  it('1.5倍は、選ばれた1枚だけに、すべての補正のあとで掛かる', () => {
    const state = fight('passionate', ['harpoon', 'twin-harpoon', 'harpoon'], (s) => {
      s.battle!.player.statuses.strength = 1
      s.battle!.hotCard = { uid: 9000, rate: 1.5 }
    })
    expect(foeHp(play(state))).toBe(60 - 10)
    expect(foeHp(play(state, 9002))).toBe(60 - 7)
    expect(foeHp(play({ ...state, battle: { ...state.battle!, hotCard: { uid: 9001, rate: 1.5 } } }, 9001))).toBe(60 - 7 * 2)
  })

  it('手札に攻撃カードがなければ、次のターンに持ち越す', () => {
    const state = structuredClone(setSail(1, 'ocean', 'pirate', 'passionate'))
    state.run.relics = ['burning-spirit']
    state.run.path = [state.run.map.nodes[0].id]
    state.run.deck = Array.from({ length: 5 }, (_, i) => ({ uid: 8000 + i, cardId: 'brace' }))
    startBattle(state, 'lamp-jelly')
    expect(state.battle!.hotCard).toBeNull()
    state.battle!.drawPile = [{ uid: 9000, cardId: 'harpoon' }]
    expect(endTurn(state).battle!.hotCard).toEqual({ uid: 9000, rate: 1.5 })
  })

  it('カードの数字と予告も、同じだけ増える', () => {
    const state = play(fight('passionate', ['soul-release', 'soul-swing', 'harpoon', 'harpoon']))
    const { player, enemies, hand } = state.battle!
    expect(describeCard(handCard(state.battle!, hand[0]), { self: player, foe: enemies[0] })).toEqual(['12ダメージ'])
    expect(previewCard(state, 9001)!.enemies[0].hp).toBe(60 - 12)
  })

  it('情熱は攻撃カードを3枚、オーラは魂のフルスイングを、この戦闘の間だけ手札に加える', () => {
    const mad = play(fight('passionate', ['mad-passion']))
    expect(mad.battle!.hand).toHaveLength(3)
    for (const { cardId, made } of mad.battle!.hand) {
      expect([CARDS[cardId].type, made]).toEqual(['attack', true])
      expect(rewardPool('pirate', 'passionate')).toContain(cardId)
    }
    expect(play(fight('passionate', ['full-aura'])).battle!.hand).toMatchObject([{ cardId: 'soul-swing', made: true }])
    expect(mad.run.deck).toHaveLength(ROLE_LIST[0].deck.length + 1)
  })
})

describe('神秘', () => {
  it('弱体を与えるカードを、各ターンの最初に使った時だけ1枚引く', () => {
    const first = play(fight('mystic', ['twist-of-fate', 'probe', 'probe']))
    expect(first.battle!.hand).toHaveLength(3)
    expect(lit(first)).toEqual(['stardust-tome'])
    expect(play(first, 9001).battle!.hand).toHaveLength(2)
    const next = endTurn(first)
    next.battle!.hand = [{ uid: 9500, cardId: 'probe' }]
    expect(play(next, 9500).battle!.hand).toHaveLength(1)
    // 弱体のほかの状態異常では引かない
    expect(play(fight('mystic', ['abyss-curse'])).battle!.hand).toHaveLength(0)
  })

  it('運命の歪曲は、敵全体に弱体と脱力を付けて使い切りになる', () => {
    const { battle } = play(fight('mystic', ['twist-of-fate'], undefined, 'moray-pair'))
    for (const { statuses } of battle!.enemies) expect(statuses).toMatchObject({ vulnerable: 1, weak: 1 })
    expect(battle!.exhaustPile).toHaveLength(1)
  })
})

describe('冷静', () => {
  /** 手札を空にしてターンを終え、敵の攻撃を受けたあと */
  const after = (block: number, personality = 'calm') =>
    endTurn(
      fight(
        personality,
        [],
        (s) => {
          Object.assign(s.battle!.player, { block, hp: 60 })
          // 6枚引けるだけの札を残しておく
          s.battle!.discardPile = Array.from({ length: 9 }, (_, i) => ({ uid: 8000 + i, cardId: 'brace' }))
        },
        'moray-pair',
      ),
    )
  const breaths = (state: GameState) => state.battle!.hand.filter(({ made }) => made).map(({ cardId }) => cardId)

  it('毎ターン6枚引く', () => {
    const state = structuredClone(setSail(1, 'ocean', 'pirate', 'calm'))
    state.run.relics = ['clear-crystal']
    state.run.path = [state.run.map.nodes[0].id]
    startBattle(state, 'lamp-jelly')
    expect(state.battle!.hand).toHaveLength(6)
    expect(after(0).battle!.hand).toHaveLength(6)
  })

  it('防ぎきった攻撃1つにつき、深呼吸が1枚加わる。HPが減ると加わらない', () => {
    expect(breaths(after(50))).toEqual(['calm-breath', 'calm-breath'])
    expect(breaths(after(1))).toEqual([])
    expect(breaths(after(0))).toEqual([])
    expect(breaths(after(50, 'careful'))).toEqual([])
  })

  it('深呼吸は、次のターンだけエナジーを1増やす', () => {
    const used = play(fight('calm', ['calm-breath']))
    expect(used.battle!.energy).toBe(9)
    const next = endTurn(used)
    expect(next.battle!.energy).toBe(4)
    expect(next.battle!.powers).toEqual({})
    expect(endTurn(next).battle!.energy).toBe(3)
  })
})

describe('慎重', () => {
  const kept = (personality: string, block: number) =>
    endTurn(fight(personality, [], (s) => Object.assign(s.battle!.player, { block, hp: 60 })))

  it('敵の攻撃のあとに残ったブロックを、6まで持ち越す', () => {
    const many = kept('careful', 60)
    expect(many.battle!.player.block).toBe(6)
    expect(lit(many)).toEqual(['veteran-watch'])
    expect(kept('careful', 0).battle!.player.block).toBe(0)
    expect(kept('mystic', 60).battle!.player.block).toBe(0)
  })

  it('万全の布陣は、7ブロックを得て1枚引く', () => {
    const { battle } = play(fight('careful', ['full-formation']))
    expect(battle!.player.block).toBe(7)
    expect(battle!.hand).toHaveLength(1)
  })
})

describe('強欲', () => {
  const win = (personality: string, card = 'harpoon') =>
    play(fight(personality, [card], (s) => (s.battle!.enemies[0].hp = 1)))

  it('戦闘の金貨が25%増える', () => {
    const [greedy, other] = [win('greedy'), win('careful')]
    expect(greedy.reward!.cards).toHaveLength(3)
    expect(greedy.reward!.gold).toBe(Math.round(other.reward!.gold * 1.25))
  })

  it('店のカードとレリックが15%安くなる', () => {
    const prices = (relics: string[]) => {
      const state = structuredClone(setSail(4, 'ocean', 'pirate', 'careful'))
      state.run.relics = relics
      openShop(state)
      return [...state.shop!.cards, ...state.shop!.relics].map(({ price }) => price)
    }
    const normal = prices([])
    prices(['golden-dice']).forEach((price, i) => expect(Math.abs(price - normal[i] * 0.85)).toBeLessThanOrEqual(1))
  })

  it('黄金の一撃は、倒したときだけ15Gを得る', () => {
    const won = win('greedy', 'golden-strike')
    expect(won.run.gold - won.reward!.gold - win('greedy').run.gold + win('greedy').reward!.gold).toBe(15)
    const alive = fight('greedy', ['golden-strike'])
    expect(play(alive).run.gold).toBe(alive.run.gold)
  })
})

describe('せっかち', () => {
  it('0コストのカードを使うたび、ランダムな敵に2ダメージ', () => {
    const start = fight('hasty', ['calm-breath', 'harpoon'], undefined, 'moray-pair')
    const total = (state: GameState) => state.battle!.enemies.reduce((sum, { hp }) => sum + hp, 0)
    expect(total(play(start))).toBe(118)
    expect(total(play(start, 9001))).toBe(114)
    const struck = new Set(Array.from({ length: 30 }, (_, i) => play({ ...start, rng: i * 7919 + 1 }).battle!.enemies.findIndex(({ hp }) => hp < 60)))
    expect(struck).toEqual(new Set([0, 1]))
    // 倒れた敵は選ばれない
    const alone = structuredClone(start)
    alone.battle!.enemies[0].hp = 0
    alone.battle!.target = 1
    for (let i = 0; i < 10; i++) expect(play({ ...alone, rng: i * 7919 + 1 }).battle!.enemies[1].hp).toBe(58)
  })

  it('電光石火は、4ダメージを与えて1枚引く使い切り', () => {
    const { battle } = play(fight('careful', ['lightning-dash']))
    expect(battle!.enemies[0].hp).toBe(56)
    expect([battle!.hand.length, battle!.exhaustPile.length]).toEqual([1, 1])
  })
})
