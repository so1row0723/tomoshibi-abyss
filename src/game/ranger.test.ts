import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Card } from '../components/Card'
import { HeroArt } from '../components/HeroArt'
import { HitEffects } from '../components/HitEffects'
import { UnitStatus } from '../components/UnitStatus'
import { CARDS, rewardPool, UPGRADED_CARDS } from '../data/cards'
import { PERSONALITY_LIST } from '../data/personalities'
import { AWAKENING } from '../data/powers'
import { ROLES } from '../data/roles'
import { WORLD_LIST } from '../data/worlds'
import { awakenAt, hitAt } from '../fx/impact'
import { openChest, setSail } from './autoplay'
import { startBattle } from './battle'
import { cardTerms } from './cardStatus'
import { describeCard } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import { handCard } from './relicRules'
import { shines } from './synergy'
import type { CardInstance, GameState, WorldType } from './types'

type Battle = NonNullable<GameState['battle']>
const nothing = () => {}

/** 手札を決めた戦闘。敵2体のHPは200、自分のHPは100、山札は身構え10枚。最初の脱力は消してある */
function fight(hand: string[], edit: (battle: Battle, state: GameState) => void = nothing, world: WorldType = 'ocean', encounterId = 'moray-pair') {
  const state = structuredClone(setSail(1, world, 'ranger'))
  state.run.relics = ['dying-bracelet']
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  const battle = state.battle!
  battle.energy = 9
  battle.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  battle.drawPile = Array.from({ length: 10 }, (_, i) => ({ uid: 9100 + i, cardId: 'brace' }))
  battle.discardPile = []
  for (const enemy of battle.enemies) Object.assign(enemy, { hp: 200, maxHp: 200, block: 0, statuses: {} })
  Object.assign(battle.player, { hp: 100, maxHp: 100, statuses: {} })
  edit(battle, state)
  return state
}
const play = (state: GameState, ...uids: number[]) =>
  (uids.length > 0 ? uids : [9000]).reduce((now, uid) => {
    const next = reducer(now, { type: 'PLAY_CARD', uid })
    if (next === now) throw new Error(`使えなかった: ${uid}`)
    return next
  }, state)
const awake = ({ battle }: GameState) => !!battle!.powers[AWAKENING]
const strength = ({ battle }: GameState) => battle!.player.statuses.strength ?? 0
const lost = ({ battle }: GameState) => battle!.enemies.map(({ hp }) => 200 - hp)
const awakened = (battle: Battle) => {
  battle.powers[AWAKENING] = 1
}
const endTurn = (state: GameState) => reducer(state, { type: 'END_TURN' })
const enemyTurn = (state: GameState) => reducer(endTurn(state), { type: 'ENEMY_ACT' })

describe('ヤサグレ元戦隊グリーン', () => {
  it('HP75と変身ブレスを持ち、8種のカードが、指定のコスト・種類・レア度でそろう', () => {
    const { run } = openChest(1, 'ocean', 'ranger')
    expect([run.maxHp, run.relics[0]]).toEqual([75, 'dying-bracelet'])
    expect(ROLES.ranger.deck.filter((id) => CARDS[id].owner === 'ranger')).toEqual(['lazy-chop', 'past-glory'])
    const cards = rewardPool('ranger').map((id) => CARDS[id]).filter(({ owner }) => owner === 'ranger')
    expect(cards.map(({ name, cost, type, rarity }) => [name, cost, type, rarity])).toEqual([
      ['気だるげなチョップ', 0, 'attack', 'common'],
      ['有給休暇の申請', 1, 'skill', 'common'],
      ['過去の栄光へのぼやき', 1, 'skill', 'common'],
      ['レッドへの嫉妬', 1, 'power', 'uncommon'],
      ['忘れた頃のヒーロー着地', 1, 'attack', 'uncommon'],
      ['戦隊名乗り「…いちおう、グリーン」', 1, 'skill', 'uncommon'],
      ['一人ぼっちの合体バズーカ', 3, 'attack', 'rare'],
      ['伝説のグリーン・スパーク', 2, 'attack', 'rare'],
    ])
  })
  it('どのカードにもひとことがあり、大きいカードには直接、書いてある。強化しても残る', () => {
    for (const card of Object.values(CARDS).filter(({ owner }) => owner === 'ranger')) {
      expect(card.flavor, card.id).toBeTruthy()
      expect(UPGRADED_CARDS[card.id].flavor).toBe(card.flavor)
      expect(renderToStaticMarkup(createElement(Card, { card, large: true }))).toContain(card.flavor)
    }
  })
  it('左向きに描いた専用の絵があり、戦闘では敵のほうを向く', () => {
    const art = (role: string, facingFoes: boolean) => renderToStaticMarkup(createElement(HeroArt, { role, facingFoes }))
    expect(art('ranger', true)).toContain('art-mirrored')
    expect(art('ranger', false)).not.toBe(art('いない役職', false))
  })
  it('どの性格・世界とも組み合わせて出航でき、覚醒の仕組みも持っていける', () => {
    for (const { id: personality } of PERSONALITY_LIST)
      for (const { id: world } of WORLD_LIST) {
        const { run } = openChest(1, world, 'ranger', personality)
        expect([run.role, run.personality, run.worldType, run.relics[0]]).toEqual(['ranger', personality, world, 'dying-bracelet'])
      }
  })
})

describe('ヒーロー覚醒', () => {
  it('戦闘の初めは脱力1。まだ覚醒していない', () => {
    const state = structuredClone(setSail(1, 'ocean', 'ranger'))
    startBattle(state, 'moray-pair')
    expect(state.battle!.player.statuses.weak).toBe(1)
    expect(awake(state)).toBe(false)
  })
  it('1ターンに6枚目のカードを使うと覚醒し、筋力4を得る。7枚目では重ならない', () => {
    const state = play(fight(Array<string>(7).fill('lazy-chop')), 9000, 9001, 9002, 9003, 9004)
    expect([awake(state), strength(state)]).toEqual([false, 0])
    const woke = play(state, 9005)
    expect([awake(woke), strength(woke)]).toEqual([true, 4])
    // 6枚目までは素の4ダメージ、7枚目に筋力が乗る
    expect(lost(woke)).toEqual([24, 0])
    const more = play(woke, 9006)
    expect([strength(more), more.battle!.powers[AWAKENING], lost(more)[0]]).toEqual([4, 1, 32])
  })
  it('枚数は、ターンをまたいで数えない', () => {
    let state = play(fight(Array<string>(5).fill('lazy-chop')), 9000, 9001, 9002, 9003, 9004)
    state = enemyTurn(state)
    expect(awake(state)).toBe(false)
    expect(awake(play(state, state.battle!.hand[0].uid))).toBe(false)
  })
  it('敵の攻撃や、自分で払ったHPで50%以下になると、すぐに覚醒する', () => {
    const paid = (hp: number) => play(fight(['blood-oath'], (b) => (b.player.hp = hp)))
    const cost = 100 - paid(100).battle!.player.hp
    expect(cost).toBeGreaterThan(0)
    expect(awake(paid(51 + cost))).toBe(false)
    expect(awake(paid(50 + cost))).toBe(true)
    // 敵の攻撃
    const hit = enemyTurn(fight([], (b) => (b.player.hp = 51)))
    expect(hit.battle!.player.hp).toBeLessThanOrEqual(50)
    expect([awake(hit), strength(hit)]).toEqual([true, 4])
  })
  it('毒で50%以下になっても覚醒する', () => {
    const poisoned = enemyTurn(fight([], (b) => {
      Object.assign(b.player, { hp: 52, block: 99, statuses: { poison: 5 } })
    }))
    expect(awake(poisoned)).toBe(true)
  })
  it('HPが半分以下で戦闘に入ると、最初から覚醒している', () => {
    const state = structuredClone(setSail(1, 'ocean', 'ranger'))
    state.run.hp = 30
    startBattle(state, 'moray-pair')
    expect([awake(state), strength(state)]).toEqual([true, 4])
  })
  it('ターンが終わるたび5ブロックを得て、HPが回復しても続く。次の戦闘には残らない', () => {
    const state = fight(['brace'], (b) => {
      awakened(b)
      b.player.hp = 100
    })
    expect(endTurn(state).battle!.player.block).toBe(5)
    expect(awake(enemyTurn(state))).toBe(true)
    startBattle(state, 'moray-pair')
    expect(awake(state)).toBe(false)
  })
  it('ブレスがなければ、自然には覚醒しない。倒れたときも覚醒しない', () => {
    const plain = play(fight(Array<string>(6).fill('lazy-chop'), (b, s) => {
      s.run.relics = []
      b.player.hp = 10
    }), 9000, 9001, 9002, 9003, 9004, 9005)
    expect(awake(plain)).toBe(false)
    const dead = enemyTurn(fight([], (b) => {
      b.player.hp = 51
      for (const enemy of b.enemies) enemy.power = 99
    }))
    expect(dead.phase).toBe('defeat')
    expect(awake(dead)).toBe(false)
  })
  it('覚醒した瞬間に専用の演出が1回だけ出て、足元に印が付く', () => {
    const { battle } = play(fight(['roll-call']))
    const { popups } = battle!
    const index = popups.findIndex(({ tone }) => tone === 'awaken')
    expect(popups.filter(({ tone }) => tone === 'awaken')).toHaveLength(1)
    expect(awakenAt(popups)).toBe(hitAt(popups, index))
    expect(awakenAt([])).toBeNull()
    const shown = renderToStaticMarkup(createElement(HitEffects, { popups, unit: 'player' }))
    for (const part of ['fx-awaken-pillar', 'popup-awaken', 'ヒーロー覚醒']) expect(shown).toContain(part)
    const marks = renderToStaticMarkup(createElement(UnitStatus, { name: '', unit: battle!.player, powers: { [AWAKENING]: 1 } }))
    expect(marks).toContain('#6dff8e')
  })
})

describe('専用カード', () => {
  it('有給休暇は10ブロックで、次のターンに引く枚数だけが1枚減る', () => {
    const state = play(fight(['paid-leave']))
    expect(state.battle!.player.block).toBe(10)
    const next = enemyTurn(state)
    expect(next.battle!.hand).toHaveLength(4)
    expect(enemyTurn(next).battle!.hand).toHaveLength(5)
    const twice = play(fight(['paid-leave', 'paid-leave']), 9000, 9001)
    expect(enemyTurn(twice).battle!.hand).toHaveLength(3)
  })
  it('ぼやきは、敵全体に脱力2', () => {
    expect(play(fight(['past-glory'])).battle!.enemies.map(({ statuses }) => statuses.weak)).toEqual([2, 2])
  })
  it('嫉妬は、デバフを受けるたびに筋力2。敵に与えたデバフと、自分へのバフでは増えない', () => {
    const envy = play(fight(['red-envy', 'past-glory', 'shady-potion', 'roll-call']))
    expect(strength(play(envy, 9001))).toBe(0)
    // 敵からのデバフ
    const enemyWeak = (powers: Record<string, number>) => {
      let state = fight([], (b) => {
        b.powers = powers
        Object.assign(b.player, { hp: 9000, maxHp: 9000 })
      }, 'ocean', 'lamp-jelly')
      let suffered = 0
      for (let turn = 0; turn < 8; turn++) {
        state = enemyTurn(state)
        suffered += state.battle!.popups.filter(({ unit, tone, by }) => unit === 'player' && tone === 'debuff' && by !== undefined).length
      }
      return [suffered, strength(state)]
    }
    const [times, gained] = enemyWeak({ 'red-envy': 2 })
    expect(times).toBeGreaterThan(0)
    expect(gained).toBe(times * 2)
    expect(enemyWeak({ 'red-envy': 4 })[1]).toBe(times * 4)
  })
  it('ヒーロー着地は全体に10、覚醒中は20ダメージで光る', () => {
    const plain = fight(['hero-landing'])
    expect(lost(play(plain))).toEqual([10, 10])
    const ready = fight(['hero-landing'], awakened)
    expect(lost(play(ready))).toEqual([20, 20])
    const shine = (s: GameState) => shines(s.battle!, handCard(s.battle!, s.battle!.hand[0]))
    expect([shine(plain), shine(ready)]).toEqual([false, true])
  })
  it('戦隊名乗りは、デバフをすべて解いてから覚醒し、2枚引く。覚醒済みでも、解除とドローは働く', () => {
    const cursed = (b: Battle) => (b.player.statuses = { weak: 2, vulnerable: 1, poison: 3, strength: 1 })
    const state = play(fight(['roll-call'], cursed))
    expect(state.battle!.player.statuses).toEqual({ strength: 5 })
    expect(state.battle!.hand).toHaveLength(2)
    expect(awake(state)).toBe(true)
    const again = play(fight(['roll-call'], (b) => {
      cursed(b)
      awakened(b)
    }))
    expect(again.battle!.player.statuses).toEqual({ strength: 1 })
    expect(again.battle!.hand).toHaveLength(2)
  })
  it('ダンジョンの解けない呪いは、名乗っても1残る', () => {
    const state = play(fight(['roll-call'], (b) => (b.player.statuses = { curse: 3, weak: 2 }), 'dungeon'))
    expect(state.battle!.player.statuses).toEqual({ curse: 1, strength: 4 })
  })
  it('合体バズーカは32ダメージ。手札に他の攻撃カードがなければ1コストになる', () => {
    const cost = (...hand: string[]) => {
      const { battle } = fight(['lonely-bazooka', ...hand])
      return handCard(battle!, battle!.hand[0]).cost
    }
    expect([cost(), cost('brace', 'past-glory'), cost('brace', 'lazy-chop'), cost('lonely-bazooka')]).toEqual([1, 1, 3, 3])
    const state = play(fight(['lonely-bazooka', 'brace'], (b) => (b.energy = 1)))
    expect([lost(state)[0], state.battle!.energy]).toEqual([32, 0])
    const crowded = fight(['lonely-bazooka', 'harpoon'], (b) => (b.energy = 2))
    expect(previewCard(crowded, 9000)).toBeNull()
  })
  it('グリーン・スパークは全体に15。覚醒中だけ、弱体3と脱力3も付く', () => {
    const plain = play(fight(['green-spark'])).battle!
    expect(plain.enemies.map(({ hp, statuses }) => [200 - hp, statuses])).toEqual([[15, {}], [15, {}]])
    const spark = play(fight(['green-spark'], awakened)).battle!
    expect(spark.enemies.map(({ hp, statuses }) => [200 - hp, statuses])).toEqual(Array(2).fill([15, { vulnerable: 3, weak: 3 }]))
  })
  it('説明文に、条件と用語の補足が付く', () => {
    expect(describeCard(CARDS['lonely-bazooka'])).toEqual(['32ダメージ', '手札に他の攻撃カードがなければ1コスト'])
    expect(describeCard(CARDS['hero-landing'])).toEqual(['全体に10ダメージ', 'ヒーロー覚醒中なら全体に20ダメージ'])
    expect(describeCard(CARDS['roll-call'])).toEqual(['自分のデバフをすべて解除', '即座にヒーロー覚醒', '2枚引く'])
    for (const id of ['roll-call', 'hero-landing', 'green-spark']) expect(cardTerms(CARDS[id])).toContain('awaken')
  })
})
