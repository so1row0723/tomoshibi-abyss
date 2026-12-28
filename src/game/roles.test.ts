import { describe, expect, it } from 'vitest'
import { CARDS, rewardPool } from '../data/cards'
import { relicPool, RELICS } from '../data/relics'
import { ROLE_LIST } from '../data/roles'
import { WORLD_LIST } from '../data/worlds'
import { autoPlay, openChest, rateCeiling, setSail, winRate } from './autoplay'
import { startBattle } from './battle'
import { cardOf } from './deck'
import { describeCard } from './describe'
import { reducer } from './engine'
import { previewCard } from './preview'
import { handCard } from './relicRules'
import type { CardInstance, GameState, RoleId } from './types'

/** 手札とレリックを決めた戦闘。敵のHPは40にそろえる */
function fight(role: RoleId, hand: string[], edit: (state: GameState) => void = () => {}, encounterId = 'lamp-jelly') {
  const state = structuredClone(setSail(1, 'ocean', role))
  state.run.relics = []
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, encounterId)
  state.battle!.energy = 9
  state.battle!.hand = hand.map((cardId, i): CardInstance => ({ uid: 9000 + i, cardId }))
  for (const enemy of state.battle!.enemies) enemy.hp = 40
  edit(state)
  return state
}
const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const enemy = (state: GameState, index = 0) => state.battle!.enemies[index]
const endTurn = (state: GameState) => reducer(reducer(state, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })

describe('役職', () => {
  it('役職ごとに、最大HP・初期レリック・初期デッキが違う', () => {
    const starts = ROLE_LIST.map(({ id }) => openChest(1, 'ocean', id).run)
    expect(starts.map(({ maxHp, hp }) => [maxHp, hp])).toEqual([[75, 75], [65, 65], [70, 70], [65, 65], [60, 60], [64, 64], [75, 75]])
    expect(starts.map(({ relics }) => relics[0])).toEqual(['pirate-compass', 'shadow-whetstone', 'autoload-gear', 'star-compass', 'cursed-lantern', 'silver-scissors', 'dying-bracelet'])
    for (const { id, deck, relic } of ROLE_LIST) {
      // 基本の攻撃4〜5枚と防御4枚に、専用カードは入門の1〜2枚だけ
      const count = (cardId: string) => deck.filter((c) => c === cardId).length
      const intro = deck.filter((c) => CARDS[c].owner === id)
      expect([4, 5]).toContain(count('harpoon'))
      expect(count('brace')).toBe(4)
      expect([1, 2]).toContain(intro.length)
      expect(deck).toHaveLength(count('harpoon') + 4 + intro.length)
      expect(deck).toHaveLength(10)
      // 入門カードも、報酬で2枚目以降を集められる
      for (const c of intro) {
        expect(CARDS[c].rarity).not.toBe('rare')
        expect(rewardPool(id)).toContain(c)
      }
      expect(RELICS[relic.id].starterOf).toBe(id)
      // ほかの役職の専用カードは混ざらない
      for (const cardId of deck) expect(['common', id]).toContain(CARDS[cardId].owner)
    }
  })

  it('どの世界とも組み合わせられ、世界のルールも効く', () => {
    for (const role of ROLE_LIST) {
      for (const world of WORLD_LIST) {
        const { run } = openChest(1, world.id, role.id)
        expect([run.role, run.worldType, run.maxHp]).toEqual([role.id, world.id, role.maxHp + (world.rules.maxHpChange ?? 0)])
      }
    }
  })

  it('報酬の候補は、共通カードと自分の役職の専用カードだけ', () => {
    const sizes: Record<RoleId, number> = { pirate: 22, assassin: 26, engineer: 19, stargazer: 25, summoner: 16, trickster: 13, ranger: 8 }
    expect(ROLE_LIST.map(({ id }) => id)).toEqual(Object.keys(sizes))
    for (const { id } of ROLE_LIST) {
      const pool = rewardPool(id)
      // 軽量ナイフと潮の聖剣は報酬に出ない
      expect(pool.filter((cardId) => CARDS[cardId].owner === id)).toHaveLength(sizes[id])
      expect(new Set(pool.map((cardId) => CARDS[cardId].owner))).toEqual(new Set(['common', id]))
      expect(relicPool(id).every((relic) => !RELICS[relic].starterOf)).toBe(true)
    }
  })

  it('航海中の報酬と闇市にも、ほかの役職のカードは出ない', () => {
    for (const { id } of ROLE_LIST) {
      const seen = new Set<string>()
      for (let seed = 1; seed <= 15; seed++) {
        autoPlay(seed, 'ocean', ({ reward, shop }) => {
          for (const cardId of [...(reward?.cards ?? []), ...(shop?.cards ?? []).map((item) => item.id)]) seen.add(CARDS[cardId].owner)
        }, id)
      }
      expect(seen).toEqual(new Set(['common', id, 'careful']))
    }
  }, 120_000)
})

describe('初期レリック', () => {
  it('海蛇の牙は、毒を与えた敵に毒を1足し、暗殺者にも出る', () => {
    expect(relicPool('assassin')).toContain('sea-snake-fang')
    const state = play(fight('assassin', ['poison-knife'], (s) => (s.run.relics = ['sea-snake-fang'])))
    expect(enemy(state).statuses.poison).toBe(3)
  })

  it('羅針盤は3・6ターン目に筋力を1増やす', () => {
    let state = fight('pirate', [], (s) => {
      s.run.relics = ['pirate-compass']
      s.battle!.player.hp = 999
    })
    const strength = [2, 3, 4, 5, 6].map(() => (state = endTurn(state)).battle!.player.statuses.strength ?? 0)
    expect(strength).toEqual([0, 1, 1, 1, 2])
  })
})

describe('灯台守から受け継いだカード', () => {
  it('ブロックの値だけダメージを与え、ブロックは減らない', () => {
    const state = play(fight('engineer', ['great-beacon'], (s) => (s.battle!.player.block = 14)))
    expect(enemy(state).hp).toBe(40 - 14)
    expect(state.battle!.player.block).toBe(14)
  })

  it('盾ごと体当たりは、先に得たブロックも足し、説明の数字も同じになる', () => {
    const before = fight('engineer', ['shield-ram'], (s) => (s.battle!.player.block = 3))
    expect(enemy(play(before)).hp).toBe(40 - 10)
    const { player, enemies } = before.battle!
    expect(describeCard(CARDS['shield-ram'], { self: player, foe: enemies[0] })[1]).toContain('10ダメージ')
  })

})

describe('毒術師から受け継いだカード', () => {
  it('毒を倍にし、毒がなければ何も起きない', () => {
    expect(enemy(play(fight('assassin', ['concentrate'], (s) => (enemy(s).statuses.poison = 7)))).statuses.poison).toBe(14)
    expect(enemy(play(fight('assassin', ['concentrate']))).statuses.poison ?? 0).toBe(0)
  })

  it('毒の発作は、ブロックを無視してすぐ効き、毒は減らない', () => {
    const state = play(
      fight('assassin', ['flare-up'], (s) => {
        enemy(s).statuses.poison = 5
        enemy(s).block = 20
      }),
    )
    expect(enemy(state)).toMatchObject({ hp: 40 - 7, block: 20, statuses: { poison: 7 } })
  })

  it('毒の発作で倒しても勝利になる', () => {
    const state = play(fight('assassin', ['flare-up'], (s) => Object.assign(enemy(s), { hp: 5, statuses: { poison: 9 } })))
    expect(state.phase).toBe('reward')
  })

  it('ナイフの雨は、このターンに使った枚数だけ当たる', () => {
    let state = fight('assassin', ['throwing-knives', 'light-knife', 'knife-storm'])
    state = play(play(state, 9000), 9001)
    const hp = enemy(state).hp
    expect(enemy(play(state, 9002)).hp).toBe(hp - 3 * 3)
  })
})

describe('暗殺者のカード', () => {
  const names = (state: GameState) => state.battle!.hand.map(({ cardId }) => cardId)

  it('影の砥石で、最初の手札が軽量ナイフ1枚分増える', () => {
    const state = structuredClone(setSail(1, 'ocean', 'assassin'))
    state.run.relics = ['shadow-whetstone']
    state.run.path = [state.run.map.nodes[0].id]
    startBattle(state, 'lamp-jelly')
    expect(names(state)).toHaveLength(6)
    expect(names(state).filter((id) => id === 'light-knife')).toHaveLength(1)
    // デッキには入らない
    expect(state.run.deck.some(({ cardId }) => cardId === 'light-knife')).toBe(false)
  })

  it('剣の舞とポーション大釜は手札にカードを加え、10枚を超えた分は加わらない', () => {
    expect(names(play(fight('assassin', ['blade-dance'])))).toEqual(Array(3).fill('light-knife'))
    expect(names(play(fight('assassin', ['potion-cauldron'])))).toEqual(Array(2).fill('shady-potion'))
    expect(names(play(fight('assassin', ['blade-dance', ...Array<string>(9).fill('brace')])))).toHaveLength(10)
  })

  it('軽量ナイフは0コストで使え、使い切りになる', () => {
    const { battle } = play(fight('assassin', ['light-knife'], (s) => (s.battle!.energy = 0)))
    expect(battle!.enemies[0].hp).toBe(37)
    expect(battle!.exhaustPile).toHaveLength(1)
  })

  it('毒の調合と残像の構えは、攻撃カードを使うたびに働き、重ねると数値が増える', () => {
    let state = fight('assassin', ['poison-brew', 'poison-brew', 'afterimage', 'light-knife', 'brace'])
    for (const uid of [9000, 9001, 9002]) state = play(state, uid)
    expect(state.battle!.powers).toEqual({ 'poison-brew': 4, afterimage: 1 })
    // パワーを使っただけでは働かない
    expect(enemy(state).statuses.poison ?? 0).toBe(0)
    state = play(state, 9003)
    expect(enemy(state)).toMatchObject({ hp: 37, statuses: { poison: 4 } })
    expect(state.battle!.player.block).toBe(1)
    expect(enemy(play(state, 9004)).statuses.poison).toBe(4)
    // 次のターンも続く
    expect(endTurn(state).battle!.powers).toEqual({ 'poison-brew': 4, afterimage: 1 })
  })

  it('追撃の呪印は、弱体を与えた敵それぞれに3ダメージ', () => {
    let state = play(fight('assassin', ['pursuit-sigil', 'shady-potion', 'twist-of-fate'], undefined, 'moray-pair'))
    state = play(state, 9001)
    expect(state.battle!.enemies.map(({ hp }) => hp)).toEqual([37, 40])
    expect(enemy(state).statuses.vulnerable).toBe(10)
    state = play(state, 9002)
    expect(state.battle!.enemies.map(({ hp }) => hp)).toEqual([34, 37])
  })

  it('弱点看破は、弱体の敵の数だけ引く', () => {
    const drawn = (weakened: number) =>
      names(
        play(
          fight('assassin', ['weak-spot'], (s) => s.battle!.enemies.slice(0, weakened).forEach((e) => (e.statuses.vulnerable = 1)), 'moray-pair'),
        ),
      ).length
    expect([0, 1, 2].map(drawn)).toEqual([0, 1, 2])
  })
})

describe('幽霊船の召喚士のカード', () => {
  const words = (state: GameState, uid = 9000) => {
    const battle = state.battle!
    const card = handCard(battle, battle.hand.find((c) => c.uid === uid)!)
    return describeCard(card, { self: battle.player, foe: battle.enemies[0], arm: battle.arm!.hp })
  }
  const lantern = (state: GameState) => (state.run.relics = ['cursed-lantern'])
  const arm = (state: GameState) => state.battle!.arm!
  /** ランプクラゲの最初の攻撃は9ダメージ */
  const struck = (hp: number, block = 0) =>
    endTurn(
      fight('summoner', [], (s) => {
        arm(s).hp = hp
        s.battle!.player.block = block
      }),
    )

  it('巨腕は召喚士だけが連れていて、戦闘のたびにHP15で現れる', () => {
    const state = fight('summoner', [])
    expect(arm(state)).toEqual({ hp: 15, maxHp: 15 })
    expect(state.battle!.popups[0]).toMatchObject({ unit: 'arm', tone: 'summon' })
    expect(fight('pirate', []).battle!.arm).toBeNull()
    arm(state).hp = 0
    startBattle(state, 'lamp-jelly')
    expect(arm(state).hp).toBe(15)
  })

  it('敵の攻撃は巨腕が先に引き受け、超えた分だけがブロックとHPに届く', () => {
    const full = fight('summoner', []).battle!.player.hp
    const result = (state: GameState) => [arm(state).hp, full - state.battle!.player.hp]
    expect(result(struck(15))).toEqual([6, 0])
    expect(result(struck(9))).toEqual([0, 0])
    expect(result(struck(4))).toEqual([0, 5])
    expect(result(struck(4, 3))).toEqual([0, 2])
    expect(result(struck(0))).toEqual([0, 9])
    // 巨腕が受けた分と本体に届いた分は、同じ1発
    expect(struck(4).battle!.popups.map(({ unit, amount, joined }) => [unit, amount, !!joined])).toEqual([['arm', 4, false], ['player', 5, true]])
  })

  it('亡霊の鉄槌は、巨腕が8ダメージ。倒れていればHP5で復活してから殴る', () => {
    const state = play(fight('summoner', ['ghost-hammer']))
    expect([enemy(state).hp, arm(state).hp]).toEqual([32, 15])
    expect(state.battle!.popups).toMatchObject([{ unit: 0, tone: 'damage', by: 'arm' }])
    const revived = play(fight('summoner', ['ghost-hammer'], (s) => (arm(s).hp = 0)))
    expect([enemy(revived).hp, arm(revived).hp]).toEqual([32, 5])
    expect(revived.battle!.popups.map(({ tone }) => tone)).toEqual(['summon', 'damage'])
  })

  it('霊体の防壁は、巨腕を最大HPまでの間で10回復し、4ブロックを得る', () => {
    const wall = (hp: number) => play(fight('summoner', ['spirit-wall'], (s) => (arm(s).hp = hp)))
    expect([0, 3, 9, 15].map((hp) => arm(wall(hp)).hp)).toEqual([10, 13, 15, 15])
    expect(wall(15).battle!.player.block).toBe(4)
  })

  it('巨人化は、最大HPを10増やし、巨腕のダメージだけを4増やす。重ねられる', () => {
    const grown = play(fight('summoner', ['giant-arm', 'giant-arm', 'ghost-hammer', 'soul-reap']))
    expect(arm(grown)).toEqual({ hp: 15, maxHp: 25 })
    expect(words(grown, 9002)[0]).toContain('巨腕が12ダメージ')
    expect(enemy(play(grown, 9002)).hp).toBe(28)
    expect(enemy(play(grown, 9003)).hp).toBe(34)
    expect(enemy(play(play(grown, 9001), 9002)).hp).toBe(24)
  })

  it('命の共有は、巨腕の残りHPをすべてブロックに変えて使い切りになり、ランタンも光る', () => {
    const state = fight('summoner', ['shared-life'], (s) => {
      arm(s).hp = 11
      lantern(s)
    })
    expect(words(state)[0]).toBe('11ブロック（巨腕のHPをすべて使う）')
    const { battle } = play(state)
    expect([battle!.arm!.hp, battle!.player.block, battle!.enemies[0].hp]).toEqual([0, 14, 37])
    expect(battle!.exhaustPile).toHaveLength(1)
    expect(play(fight('summoner', ['shared-life'], (s) => (arm(s).hp = 0))).battle!.player.block).toBe(0)
  })

  it('破滅は減らずにたまり、敵のターンの終わりに、残りHP以上なら即死させる', () => {
    let state = play(play(fight('summoner', ['abyss-curse', 'soul-reap'])), 9001)
    expect(enemy(state)).toMatchObject({ hp: 34, statuses: { ruin: 13 } })
    state = endTurn(endTurn(state))
    expect(enemy(state)).toMatchObject({ hp: 34, statuses: { ruin: 13 } })
    const ruined = (hp: number) => endTurn(fight('summoner', [], (s) => Object.assign(enemy(s), { hp, statuses: { ruin: 13 } })))
    expect([enemy(ruined(14)).hp, ruined(14).phase]).toEqual([14, 'battle'])
    const dead = ruined(13)
    expect([enemy(dead).hp, dead.phase]).toEqual([0, 'reward'])
    // 倒れる前に、最後の攻撃はしてくる
    expect(arm(dead).hp).toBe(6)
    expect(dead.battle!.popups.map(({ unit, tone }) => [unit, tone])).toEqual([['arm', 'damage'], [0, 'reap']])
  })

  it('先にこちらが倒れたら、破滅は間に合わない。並んだ敵は、届いた1体だけが倒れる', () => {
    const lost = endTurn(
      fight('summoner', [], (s) => {
        Object.assign(enemy(s), { hp: 5, statuses: { ruin: 9 } })
        arm(s).hp = 0
        s.battle!.player.hp = 1
      }),
    )
    expect(lost.phase).toBe('defeat')
    const pair = endTurn(fight('summoner', [], (s) => (enemy(s).statuses.ruin = 40), 'moray-pair'))
    expect(pair.battle!.enemies.map(({ hp }) => hp)).toEqual([0, 40])
    expect(pair.battle!.target).toBe(1)
  })

  it('死霊の連鎖は、手札1枚を使い切りにして、敵全体に破滅7。ランタンがその1枚に反応する', () => {
    const { battle } = play(fight('summoner', ['death-chain', 'brace', 'brace'], lantern, 'moray-pair'))
    expect(battle!.enemies.map(({ statuses }) => statuses.ruin)).toEqual([7, 7])
    expect([battle!.hand.length, battle!.exhaustPile.length, battle!.player.block]).toEqual([1, 1, 3])
    expect(battle!.enemies.reduce((sum, { hp }) => sum + hp, 0)).toBe(77)
    expect(battle!.activations.map(({ relicId }) => relicId)).toEqual(['cursed-lantern'])
  })

  it('終末の鐘は破滅を2倍にする', () => {
    const state = play(fight('summoner', ['doom-bell'], (s) => (enemy(s).statuses.ruin = 20)))
    expect(enemy(state).statuses.ruin).toBe(40)
    expect(state.battle!.exhaustPile).toHaveLength(1)
    expect(endTurn(state).phase).toBe('reward')
  })
})

describe('深海の機械技師のカード', () => {
  const finish = (state: GameState) => reducer(state, { type: 'END_TURN' })
  const devices = (turret: number, drone = 0) => (state: GameState) =>
    (state.battle!.powers = { ...(turret && { 'auto-turret': turret }), ...(drone && { 'defense-drone': drone }) })
  const text = (state: GameState) => {
    const battle = state.battle!
    return describeCard(handCard(battle, battle.hand[0]), { self: battle.player, foe: battle.enemies[0] })
  }

  it('砲台とドローンは、敵が動く前のターン終了時に、置いた数だけ働き、残り続ける', () => {
    let state = fight('engineer', ['deploy-turret', 'deploy-turret', 'deploy-drone'], undefined, 'moray-pair')
    for (const uid of [9000, 9001, 9002]) state = play(state, uid)
    expect(state.battle!.powers).toEqual({ 'auto-turret': 2, 'defense-drone': 1 })
    expect(state.battle!.enemies.map(({ hp }) => hp)).toEqual([40, 40])
    const ended = finish(state)
    expect(ended.battle!.enemies.map(({ hp }) => hp)).toEqual([32, 32])
    expect([ended.battle!.player.block, ended.battle!.active]).toEqual([4, 'enemy'])
    expect(endTurn(state).battle!.powers).toEqual({ 'auto-turret': 2, 'defense-drone': 1 })
  })

  it('砲台のダメージは、筋力や弱体で変わらない', () => {
    const state = fight('engineer', [], devices(1))
    state.battle!.player.statuses.strength = 5
    state.battle!.enemies[0].statuses.vulnerable = 2
    expect(enemy(finish(state)).hp).toBe(36)
  })

  it('砲台で最後の敵が倒れたら、敵は動かず報酬へ進む', () => {
    const state = fight('engineer', [], devices(1))
    state.battle!.enemies[0].hp = 4
    const won = finish(state)
    expect(won.phase).toBe('reward')
    expect(reducer(won, { type: 'ENEMY_ACT' })).toBe(won)
  })

  it('オーバークロックは、そのターンだけ砲台とドローンを2回働かせる', () => {
    const state = play(fight('engineer', ['overclock'], devices(2, 1)))
    const ended = finish(state)
    expect([enemy(ended).hp, ended.battle!.player.block]).toEqual([40 - 16, 8])
    expect(ended.battle!.powers).toEqual({ 'auto-turret': 2, 'defense-drone': 1 })
  })

  it('自動装填ギアは、スキルを2枚以上使ったターンの終わりだけ、全体に5ダメージ', () => {
    const gear = (hand: string[]) => {
      let state = fight('engineer', hand, (s) => (s.run.relics = ['autoload-gear']))
      state.battle!.enemies[0].hp = 90
      for (const i of hand.keys()) state = play(state, 9000 + i)
      const before = enemy(state).hp
      return before - enemy(finish(state)).hp
    }
    expect(gear(['brace'])).toBe(0)
    expect(gear(['brace', 'twin-harpoon', 'deploy-drone'])).toBe(0)
    expect(gear(['brace', 'emergency-repair'])).toBe(5)
    // オーバークロックが増やすのは装置だけ
    expect(gear(['brace', 'overclock'])).toBe(5)
    // 次のターンには持ち越さない
    const state = endTurn(play(play(fight('engineer', ['brace', 'brace'], (s) => (s.run.relics = ['autoload-gear']))), 9001))
    expect(enemy(state).hp - enemy(finish(state)).hp).toBe(0)
  })

  it('エネルギー充填は、今の手札のパワーだけを、そのターンだけ0コストにする', () => {
    const state = play(fight('engineer', ['energy-charge', 'deploy-turret', 'brace']))
    const battle = state.battle!
    expect(battle.player.block).toBe(6)
    expect(battle.hand.map((card) => handCard(battle, card).cost)).toEqual([0, 1])
    battle.energy = 0
    expect(previewCard(state, 9001)!.energy).toBe(0)
    expect(play(state, 9001).battle!.powers).toEqual({ 'auto-turret': 1 })
    expect(play(state, 9002)).toBe(state)
    expect(finish(state).battle!.freeCards).toEqual([])
  })

  it('シールドレーザーは今のブロックと同じダメージで、ブロックは減らない', () => {
    const state = play(fight('engineer', ['shield-laser'], (s) => (s.battle!.player.block = 17)))
    expect([enemy(state).hp, state.battle!.player.block]).toEqual([23, 17])
  })

  it('緊急修理は、次のターンだけエナジーを1増やす', () => {
    const next = endTurn(play(fight('engineer', ['emergency-repair'])))
    expect(next.battle!.energy).toBe(4)
    expect(endTurn(next).battle!.energy).toBe(3)
  })

  it('ハイパービームは、砲台とドローンの合計×4を足して、全体に当たる', () => {
    const state = fight('engineer', ['hyper-beam'], devices(2, 1), 'moray-pair')
    expect(text(state)).toEqual(['全体に26ダメージ（設置3基の分を含む）'])
    expect(play(state).battle!.enemies.map(({ hp }) => hp)).toEqual([14, 14])
    expect(describeCard(CARDS['hyper-beam'])).toEqual(['全体に14ダメージ（設置1基につき+4）'])
  })
})

describe('潮読みの星詠みのカード', () => {
  const withStars = (count: number) => (state: GameState) => (state.battle!.stars = count)
  const words = (state: GameState, uid = 9000) => {
    const battle = state.battle!
    const card = handCard(battle, battle.hand.find((c) => c.uid === uid)!)
    return describeCard(card, { self: battle.player, foe: battle.enemies[0], forge: battle.forge })
  }

  it('羅針盤でスターを2持って始まり、エナジーと違って次のターンへ持ち越し、99で止まる', () => {
    const state = structuredClone(setSail(1, 'ocean', 'stargazer'))
    state.run.relics = ['star-compass']
    state.run.path = [state.run.map.nodes[0].id]
    startBattle(state, 'lamp-jelly')
    expect(state.battle!.stars).toBe(2)
    const next = endTurn(state)
    expect([next.battle!.stars, next.battle!.energy]).toEqual([2, 3])
    // 次の戦闘には持ち越さない
    startBattle(next, 'lamp-jelly')
    expect(next.battle!.stars).toBe(2)
    expect(play(fight('stargazer', ['star-prayer'], withStars(98))).battle!.stars).toBe(99)
  })

  it('祈りは6ブロックとスター2、斬撃は7ダメージとスター1', () => {
    const prayed = play(fight('stargazer', ['star-prayer', 'star-slash']))
    expect([prayed.battle!.player.block, prayed.battle!.stars]).toEqual([6, 2])
    const slashed = play(prayed, 9001)
    expect([enemy(slashed).hp, slashed.battle!.stars]).toEqual([33, 3])
    expect(slashed.battle!.popups.map(({ tone }) => tone)).toEqual(['damage', 'star'])
  })

  it('スター消費のカードは、エナジーとスターの両方が足りるときだけ使える', () => {
    const two = fight('stargazer', ['meteor-shower', 'astral-barrier'], (s) => Object.assign(s.battle!, { stars: 2, energy: 0 }), 'moray-pair')
    expect(play(two)).toBe(two)
    expect(play(two, 9001)).toBe(two)
    two.battle!.energy = 1
    const guarded = play(two, 9001).battle!
    expect([guarded.player.block, guarded.stars, guarded.energy, guarded.hand.length]).toEqual([14, 0, 0, 3])
    const { battle } = play(fight('stargazer', ['meteor-shower'], (s) => Object.assign(s.battle!, { stars: 4, energy: 0 }), 'moray-pair'))
    expect([battle!.enemies.map(({ hp }) => hp), battle!.stars]).toEqual([[22, 22], 1])
  })

  it('銀河の奔流は、毎ターンの初めにスターを1、重ねれば2得る', () => {
    const one = play(fight('stargazer', ['galaxy-torrent', 'galaxy-torrent']))
    expect(one.battle!.stars).toBe(0)
    expect(endTurn(one).battle!.stars).toBe(1)
    expect(endTurn(endTurn(play(one, 9001))).battle!.stars).toBe(4)
  })

  it('超新星爆発は、スターをすべて使って1つにつき9ダメージ。説明文と予告も同じ数字になる', () => {
    const none = fight('stargazer', ['supernova'])
    expect(play(none)).toBe(none)
    expect(words(none)[0]).toBe('0ダメージ（スター0×9）')
    const four = fight('stargazer', ['supernova'], withStars(4))
    expect(words(four)).toEqual(['36ダメージ（スター4×9）', 'スターをすべて使う'])
    expect(previewCard(four, 9000)).toMatchObject({ stars: 0, energy: 7 })
    expect([enemy(play(four)).hp, play(four).battle!.stars]).toEqual([4, 0])
    expect(describeCard(CARDS.supernova)).toEqual(['スター1につき9ダメージ', 'スターをすべて使う'])
  })

  it('聖剣の鍛造は、手札にないときだけ潮の聖剣を作り、すべての山の聖剣を戦闘の間ずっと強くする', () => {
    const swords = (state: GameState) => state.battle!.hand.filter(({ cardId }) => cardId === 'holy-sword')
    const start = fight('stargazer', ['sword-forge', 'sword-forge', 'sword-forge'], (s) => {
      s.battle!.enemies[0].hp = 200
      s.battle!.discardPile = [{ uid: 50, cardId: 'holy-sword', made: true }]
      s.battle!.drawPile = [{ uid: 51, cardId: 'holy-sword', made: true }]
    })
    expect(words(start)).toEqual(['『潮の聖剣』がなければ手札に1枚', '鍛造+5（8→13）'])
    const once = play(start)
    expect(swords(once)).toHaveLength(1)
    const { uid } = swords(once)[0]
    expect(words(once, uid)).toEqual(['13ダメージ', '鍛造で強くなる'])
    const twice = play(once, 9001)
    expect(swords(twice)).toHaveLength(1)
    expect(words(twice, uid)[0]).toBe('18ダメージ')
    const { battle } = twice
    for (const card of [...battle!.discardPile, ...battle!.drawPile].filter(({ cardId }) => cardId === 'holy-sword'))
      expect(handCard(battle!, card).effects[0]).toMatchObject({ amount: 18 })
    const struck = play(twice, uid)
    expect(enemy(struck).hp).toBe(182)
    // 使っても捨て札に残り、手札になければ、もう1枚作られる
    expect(struck.battle!.discardPile.map((c) => c.uid)).toContain(uid)
    expect(swords(play(struck, 9002))).toHaveLength(1)
    expect(endTurn(struck).battle!.forge).toBe(10)
    // 次の戦闘では元に戻り、デッキには残らない
    startBattle(struck, 'lamp-jelly')
    expect(struck.battle!.forge).toBe(0)
    expect(struck.run.deck.some(({ cardId }) => cardId === 'holy-sword')).toBe(false)
  })

  it('潮の聖剣は、報酬にも店にも出ない', () => {
    expect(rewardPool('stargazer')).not.toContain('holy-sword')
  })

  it('望遠鏡は、1ターンに5枚使うたびに、何度でもエナジー+1と1枚引く', () => {
    let state = fight('stargazer', Array<string>(10).fill('light-knife'), (s) => {
      s.run.relics = ['stargazing-scope']
      s.battle!.enemies[0].hp = 999
      s.battle!.energy = 0
    })
    const gains = Array.from({ length: 10 }, (_, i) => {
      state = play(state, 9000 + i)
      return [state.battle!.energy, state.battle!.hand.length]
    })
    expect(gains.map(([energy]) => energy)).toEqual([0, 0, 0, 0, 1, 1, 1, 1, 1, 2])
    expect([gains[3][1], gains[4][1], gains[8][1], gains[9][1]]).toEqual([6, 6, 2, 2])
    // 次のターンは数え直す
    const next = endTurn(state)
    expect(next.battle!.cardsThisTurn).toBe(0)
  })

})

describe('海賊船長のカード', () => {
  it('HPを払って筋力を得る。ブロックは減らず、HPは1より下がらない', () => {
    const pay = (hp: number) =>
      play(fight('pirate', ['blood-oath'], (s) => Object.assign(s.battle!.player, { hp, block: 10 }))).battle!.player
    expect(pay(30)).toMatchObject({ hp: 24, block: 10, statuses: { strength: 3 } })
    expect(pay(3).hp).toBe(1)
  })

  it('筋力は連続斬りの1回ごとに乗る', () => {
    const state = play(fight('pirate', ['thousand-cuts'], (s) => (s.battle!.player.statuses.strength = 2)))
    expect(enemy(state).hp).toBe(40 - 5 * 5)
  })

  it('略奪の一撃は、倒すたびに航海の間ずっと強くなる', () => {
    const uid = 9000
    const state = fight('pirate', ['plunder'], (s) => {
      s.run.deck.push({ uid, cardId: 'plunder' })
      enemy(s).hp = 5
    })
    const won = play(state, uid)
    expect(won.phase).toBe('reward')
    const owned = won.run.deck.find((card) => card.uid === uid)!
    expect(owned.bonus).toBe(3)
    expect(cardOf(owned).effects[0]).toMatchObject({ amount: 12 })
    // 倒せなければ増えず、次の戦闘でも増えたまま。同じ1枚を2重に育てない
    const next = structuredClone(won)
    startBattle(next, 'lamp-jelly')
    const { battle } = next
    const all = [...battle!.hand, ...battle!.drawPile]
    battle!.drawPile = all.filter((card) => card.uid !== uid)
    battle!.hand = all.filter((card) => card.uid === uid)
    enemy(next).hp = 13
    const once = play(next, uid)
    expect(enemy(once).hp).toBe(1)
    expect(once.run.deck.find((card) => card.uid === uid)!.bonus).toBe(3)
    enemy(next).hp = 12
    expect(play(next, uid).run.deck.find((card) => card.uid === uid)!.bonus).toBe(6)
  })
})

it.each(ROLE_LIST)('$name は、どの世界でも最後まで進めて勝ち負けの両方が起こる', ({ id, name }) => {
  const worlds = WORLD_LIST.filter(({ route }) => !route) // 超ロングモードは odysseyRates.test.ts
  const rates = worlds.map((world) => winRate(Array.from({ length: 90 }, (_, i) => autoPlay(i + 1, world.id, undefined, id))))
  console.log(`勝率 ${name}`, rates.map((rate, j) => `${worlds[j].name} ${Math.round(rate * 100)}%`).join(' / '))
  for (const rate of rates) {
    expect(rate).toBeGreaterThan(0.08)
    expect(rate).toBeLessThan(rateCeiling(id))
  }
}, 120_000)
