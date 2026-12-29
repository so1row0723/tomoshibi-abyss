import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GuideModal } from '../components/GuideModal'
import { HomeScreen } from '../components/HomeScreen'
import { RecordsModal } from '../components/RecordsModal'
import { SetupModal } from '../components/SetupModal'
import { TitleScreen } from '../components/TitleScreen'
import { CARDS } from '../data/cards'
import { CURSES } from '../data/curses'
import { ENCOUNTER_POOLS, ENCOUNTERS, ENEMIES } from '../data/enemies'
import { PURGATORY_BOSSES, PURGATORY_ROUTE } from '../data/purgatory'
import { ROLE_LIST } from '../data/roles'
import { themeOf } from '../data/themes'
import { BOSS_TIERS, ENEMY_TIERS } from '../data/voyage'
import { layersOf, WORLDS } from '../data/worlds'
import { autoPlay, depart, setSail, winRate } from './autoplay'
import { canPlay, startBattle } from './battle'
import { canUpgrade, cardOf } from './deck'
import { describeCard } from './describe'
import { initialState, reducer, repairAmount } from './engine'
import { pickableCards } from './events'
import { enemyTier } from './map'
import { advanceRecords, clearKey, clearProgress, EMPTY_RECORDS, isWorldLocked, parseRecords, type Records, unlockSecret } from './records'
import { openShop, removalPrice } from './rewards'
import { DEFAULT_SETUP } from './setup'
import type { GameState, RoleId, WorldType } from './types'

const NAME = '深淵の煉獄（超ハードモード）'
const none = () => {}
const won = (...worlds: WorldType[]): Records => ({ ...EMPTY_RECORDS, clears: Object.fromEntries(worlds.map((id) => [clearKey('pirate', id), 1])) })
/** 記録のある人が、家に帰ったとき */
const home = (records: Records) => advanceRecords(records, initialState, reducer(initialState, { type: 'GO_HOME' }))
const opened = unlockSecret(EMPTY_RECORDS, 'purgatory')

/** 最後の幕のボス戦 */
function throne(role: RoleId = 'pirate') {
  const state = structuredClone(setSail(1, 'purgatory', role))
  const { map } = state.run
  state.run.path = [map.nodes.at(-1)!.id]
  startBattle(state, map.bosses.at(-1)!)
  return state
}
/** 今の敵を、次の一撃で倒す */
function finish(state: GameState) {
  const ready = structuredClone(state)
  for (const enemy of ready.battle!.enemies) Object.assign(enemy, { hp: 1, block: 0, shell: false })
  ready.battle!.hand = [{ uid: 9000, cardId: 'harpoon' }]
  return [ready, reducer(ready, { type: 'PLAY_CARD', uid: 9000, target: 0 })] as const
}

describe('解放条件', () => {
  it('世紀末と超ロングの両方を制覇すると、ゲートが開く。片方だけでは開かない', () => {
    expect(isWorldLocked(EMPTY_RECORDS, 'purgatory')).toBe(true)
    expect(isWorldLocked(home(won('wasteland', 'ocean', 'dungeon', 'fantasy')), 'purgatory')).toBe(true)
    expect(isWorldLocked(home(won('odyssey')), 'purgatory')).toBe(true)
    const both = home(won('wasteland', 'odyssey'))
    expect(isWorldLocked(both, 'purgatory')).toBe(false)
    expect(isWorldLocked(parseRecords(JSON.stringify(both)), 'purgatory')).toBe(false)
    // 制覇した役職は、別々でもよい
    const mixed = { ...EMPTY_RECORDS, clears: { [clearKey('pirate', 'wasteland')]: 1, [clearKey('engineer', 'odyssey')]: 1 } }
    expect(isWorldLocked(home(mixed), 'purgatory')).toBe(false)
  })

  it('開くまでは名前を伏せて選べず、制覇の数にも入らない', () => {
    const setup = (records: Records) => renderToStaticMarkup(createElement(SetupModal, { records, setup: DEFAULT_SETUP, onChange: none, onUnlock: none, onDepart: none, onClose: none }))
    const book = (records: Records) => renderToStaticMarkup(createElement(RecordsModal, { records, onClose: none }))
    expect(setup(EMPTY_RECORDS)).toContain('（世紀末＆超ロングの両方を制覇で解放）')
    expect(setup(EMPTY_RECORDS)).not.toContain('value="purgatory"')
    for (const html of [setup(EMPTY_RECORDS), book(EMPTY_RECORDS), renderToStaticMarkup(createElement(GuideModal, { onClose: none }))]) expect(html).not.toContain('煉獄')
    expect(setup(opened)).toContain('value="purgatory"')
    expect(setup(opened).replace(/<[^>]+>/g, '')).toContain(`💀 ${NAME}`)
    expect(setup(opened)).not.toContain('世紀末＆超ロングの両方を制覇で解放')
    expect(book(opened)).toContain('煉獄制覇・神話の王冠')
    expect(clearProgress(opened).total).toBeGreaterThan(clearProgress(EMPTY_RECORDS).total)
  })
})

describe('出発と旅程', () => {
  it('全3幕・30階層。呪い1枚と深淵の枷を持って始まる', () => {
    const { run } = depart(1, 'purgatory')
    expect(layersOf('purgatory')).toBe(30)
    expect(run.deck.slice(-2).map(({ cardId }) => cardId)).toEqual(['deep-weight', 'abyss-shackle'])
    expect(run.deck).toHaveLength(depart(1, 'ocean').run.deck.length + 2)
    expect(themeOf('purgatory', 2).nodes.rest.description).toContain('10%')
  })

  it('ボスは、もう1体の大ボスまで含めて、同じ航海では重ならない', () => {
    const pools = Object.values(ENCOUNTER_POOLS)
    expect([...PURGATORY_BOSSES].sort()).toEqual(pools.flatMap(({ boss }) => boss).sort())
    expect(PURGATORY_ROUTE[0].bosses.map(({ id }) => id).sort()).toEqual(pools.flatMap(({ gate }) => gate).sort())
    const encores = new Set<string>()
    for (let seed = 1; seed <= 80; seed++) {
      const { bosses, encore } = depart(seed, 'purgatory').run.map
      expect(new Set([...bosses, encore]).size).toBe(4)
      encores.add(encore!)
    }
    expect(encores.size).toBe(PURGATORY_BOSSES.length)
    expect(depart(1, 'odyssey').run.map.encore).toBeUndefined()
  })

  it('敵の強さは、ふつうの3幕の段階に1.4倍を重ねたもの', () => {
    expect(enemyTier(25, 'purgatory')).toEqual(ENEMY_TIERS.at(-1))
    const { enemies, encounterId } = throne().battle!
    expect(enemies[0].maxHp).toBe(Math.round(ENEMIES[ENCOUNTERS[encounterId].enemies[0].id].maxHp * BOSS_TIERS[2].hp * 1.4))
    expect(enemies[0].power).toBeCloseTo(BOSS_TIERS[2].attack * 1.4)
  })
})

describe('深淵の枷と絶望の重圧', () => {
  it('枷は使えず、手札に残ると3ダメージ。祝福やイベントでは混ざらない', () => {
    expect(describeCard(CARDS['abyss-shackle'])).toEqual(['使用不可', '手札に残ると、ターン終了時に3ダメージ', 'デッキから取り除けない'])
    expect(CURSES.map(({ id }) => id)).not.toContain('abyss-shackle')
    expect(canUpgrade({ uid: 1, cardId: 'abyss-shackle' }, true)).toBe(false)
    const state = throne()
    state.battle!.hand = [{ uid: 9000, cardId: 'abyss-shackle' }]
    expect(canPlay(state.battle!, 9000, 0)).toBe(false)
    expect(reducer(state, { type: 'END_TURN' }).battle!.player.hp).toBe(state.battle!.player.hp - 3)
  })

  it('枷は、店・休憩所・イベント・祝福のどれでも取り除けない。ふつうの呪いは取り除ける', () => {
    const base = structuredClone(setSail(1, 'purgatory'))
    base.run.gold = 999
    const uidOf = (state: GameState, id: string) => state.run.deck.find(({ cardId }) => cardId === id)!.uid
    const [shackle, curse] = ['abyss-shackle', 'deep-weight'].map((id) => uidOf(base, id))
    const shop = structuredClone(base)
    openShop(shop)
    const rest: GameState = { ...base, phase: 'rest' }
    for (const [state, type] of [[shop, 'REMOVE_CARD'], [rest, 'PURGE_CURSE']] as const) {
      expect(reducer(state, { type, uid: shackle })).toBe(state)
      expect(reducer(state, { type, uid: curse }).run.deck).toHaveLength(base.run.deck.length - 1)
    }
    const picking = pickableCards(base.run, { label: '', result: '', effects: [{ kind: 'pick', change: 'remove' }] })!
    expect(picking.cards.map(({ uid }) => uid)).not.toContain(shackle)
    expect(picking.cards.map(({ uid }) => uid)).toContain(curse)
    const blessed = structuredClone(depart(1, 'purgatory'))
    blessed.blessing!.options[0] = 'soul-cleansing'
    expect(reducer(blessed, { type: 'CHOOSE_BLESSING', id: 'soul-cleansing', uids: [uidOf(blessed, 'abyss-shackle')] })).toBe(blessed)
  })

  it('どの戦闘でも、1ターン目の手札にだけ『絶望の重圧』が1枚加わる', () => {
    let battles = 0
    autoPlay(3, 'purgatory', ({ phase, battle, run }) => {
      if (phase !== 'battle' || battle!.turn !== 1) return
      if (battle!.cardsThisTurn > 0 || battle!.active !== 'player') return
      battles++
      expect(battle!.hand.filter(({ cardId }) => cardId === 'crushing-despair')).toHaveLength(1)
      expect(run.deck.map(({ cardId }) => cardId)).not.toContain('crushing-despair')
    }, 'ranger')
    expect(battles).toBeGreaterThan(3)
    const despair = cardOf({ cardId: 'crushing-despair' })
    expect([despair.cost, despair.exhaust, despair.effects]).toEqual([1, true, []])
    expect(setSail(1, 'ocean').run.deck.map(({ cardId }) => cardId)).not.toContain('abyss-shackle')
  })
})

describe('休憩所と店', () => {
  it('回復は最大HPの10%、値段は破棄の料金も含めて1.25倍', () => {
    const [hell, sea] = (['purgatory', 'ocean'] as const).map((world) => {
      const state = structuredClone(setSail(1, world))
      state.run.relics = []
      Object.assign(state.run, { hp: 1, maxHp: 80 })
      return state
    })
    expect([repairAmount(hell.run), repairAmount(sea.run)]).toEqual([8, 24])
    expect(removalPrice(hell.run)).toBe(Math.round(removalPrice(sea.run) * 1.25))
    // 乱数をそろえて、同じ品の値段を比べる
    hell.run.path = sea.run.path = []
    hell.rng = sea.rng = 77
    openShop(hell)
    openShop(sea)
    expect(hell.shop!.cards.map(({ id }) => id)).toEqual(sea.shop!.cards.map(({ id }) => id))
    for (const kind of ['cards', 'relics'] as const) hell.shop![kind].forEach(({ price }, i) => expect(Math.abs(price - sea.shop![kind][i].price * 1.25)).toBeLessThanOrEqual(1.2))
  })
})

describe('ダブルボス戦', () => {
  it('1体目を倒すと、回復せずに2体目と戦い、2体目を倒して初めて制覇になる', () => {
    const first = throne()
    first.run.relics.push('pearl-of-dawn')
    first.battle!.player.hp = 30
    const [ready, between] = finish(first)
    expect([between.phase, between.run.hp, between.reward]).toEqual(['encore', 30, null])
    const encore = between.run.map.encore!
    // 続けて挑むほかには、何もできない
    expect(reducer(between, { type: 'GO_HOME' })).toBe(between)
    expect(reducer(between, { type: 'END_TURN' })).toBe(between)

    const second = reducer(between, { type: 'FACE_ENCORE' })
    expect(second.phase).toBe('battle')
    expect(second.battle).toMatchObject({ encounterId: encore, turn: 1, player: { hp: 30 } })
    expect(second.battle!.hand.map(({ cardId }) => cardId)).toContain('crushing-despair')
    expect(second.battle!.enemies[0].power).toBeCloseTo(BOSS_TIERS[2].attack * 1.4)
    const [last, victory] = finish(second)
    expect(victory.phase).toBe('victory')

    let records = advanceRecords(EMPTY_RECORDS, ready, between)
    expect([records.battlesWon, records.bossKills, records.clears]).toEqual([1, { [first.battle!.encounterId]: 1 }, {}])
    records = advanceRecords(advanceRecords(records, between, second), last, victory)
    expect(records.battlesWon).toBe(2)
    expect(records.bossKills[encore]).toBe(1)
    expect(records.clears).toEqual({ [clearKey('pirate', 'purgatory')]: 1 })
  })

  it('途中の幕のボスと、ほかの世界の最後のボスでは起きない', () => {
    const state = structuredClone(setSail(1, 'purgatory'))
    const { map } = state.run
    state.run.path = [map.nodes.find(({ type }) => type === 'boss')!.id]
    startBattle(state, map.bosses[0])
    expect(finish(state)[1].phase).toBe('reward')
    const sea = structuredClone(setSail(1, 'ocean'))
    sea.run.path = [sea.run.map.nodes.at(-1)!.id]
    startBattle(sea, sea.run.map.bosses.at(-1)!)
    expect(finish(sea)[1].phase).toBe('victory')
  })
})

describe('制覇報酬', () => {
  const champion = { ...opened, clears: { [clearKey('pirate', 'purgatory')]: 1 } }
  it('家の暖炉の上に王冠が飾られ、タイトルにオーラが宿る', () => {
    const house = (records: Records) => renderToStaticMarkup(createElement(HomeScreen, { records, setup: DEFAULT_SETUP, onSetup: none, onUnlock: none, onReset: none, onTitle: none, onGhostShip: none, onDepart: none }))
    expect(house(champion)).toContain('💀 煉獄制覇・神話の王冠')
    expect(house(champion)).toContain('mythic-crown')
    expect(house(opened)).not.toContain('mythic')
    const title = (mythic: boolean) => renderToStaticMarkup(createElement(TitleScreen, { onEnter: none, jesterClears: 0, mythic }))
    expect(title(true)).toContain('title-aura')
    expect(title(false)).not.toContain('title-aura')
    expect(renderToStaticMarkup(createElement(RecordsModal, { records: champion, onClose: none }))).toContain('獲得済み：')
    expect(WORLDS.purgatory.badge!.name).toBe('煉獄制覇・神話の王冠')
  })
})

it('どの役職でも矛盾なく最後まで進み、とても厳しいが、制覇はできる', () => {
  const rates = ROLE_LIST.map(({ id, name }) => {
    const runs = Array.from({ length: 24 }, (_, i) => autoPlay(i + 1, 'purgatory', undefined, id))
    return { name, rate: winRate(runs) }
  })
  console.log('勝率 煉獄', rates.map(({ name, rate }) => `${name} ${Math.round(rate * 100)}%`).join(' / '))
  const average = rates.reduce((sum, { rate }) => sum + rate, 0) / rates.length
  expect(average).toBeGreaterThan(0.02)
  expect(average).toBeLessThan(0.18)
}, 120_000)
