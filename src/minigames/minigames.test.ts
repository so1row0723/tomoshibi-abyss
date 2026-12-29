import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ForbiddenGame } from '../components/ForbiddenGame'
import { STAGE_VIEWS } from '../components/ForbiddenStages'
import { HomeScreen } from '../components/HomeScreen'
import { WORLD_LIST } from '../data/worlds'
import { initialState, reducer } from '../game/engine'
import { clearKey, EMPTY_RECORDS, hasGhostShip, parseRecords, type Records, unlockGhostShip } from '../game/records'
import { DEFAULT_SETUP } from '../game/setup'
import { advance, type Cargo, COURSE, deliveryScore, type Dive, startDive } from './delivery'
import { formatTime, improve, NO_SCORES, parseScores } from './scores'
import { STAGES, type StageId } from './stages'

/** 先読み用の写し。少し先までに届かない障害物と、無事に関わらない真珠は省く */
const copy = (dive: Dive): Dive => ({ ...dive, pearls: [], obstacles: dive.obstacles.filter(({ x }) => Math.abs(x - dive.x) < 600) })

/** 少し先まで試して、いちばん無事な押し方を選ぶ自動操縦 */
function autopilot(cargo: Cargo, seed: number): Dive {
  const dive = startDive(cargo, seed)
  const plans = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]]
  const run = (target: Dive, rising: boolean, seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) advance(target, rising, 1 / 60)
  }
  for (let turn = 0; turn < 900 && dive.status === 'diving'; turn++) {
    const worth = (plan: number[]) => {
      const trial = copy(dive)
      for (const rising of plan) run(trial, rising === 1, 0.45)
      return trial.hull * 1000 + trial.health * 10 - Math.abs(trial.y - 140) * 0.3 - Math.abs(trial.swing) * 60
    }
    const best = plans.map((plan) => ({ plan, value: worth(plan) })).reduce((a, b) => (b.value > a.value ? b : a))
    run(dive, best.plan[0] === 1, 0.1)
  }
  return dive
}

describe('深海の宅配便', () => {
  // 時間がかかるので、4コースずつに分ける
  it.each([1, 5, 9, 13])('どのコースも、上手に操縦すれば爆弾でも届けられ、1分ほどで着く（%i番から4つ）', (first) => {
    for (let seed = first; seed < first + 4; seed++) {
      const dive = autopilot('bomb', seed)
      expect([seed, dive.status]).toEqual([seed, 'delivered'])
      expect(dive.time).toBeGreaterThan(44)
      expect(dive.time).toBeLessThan(65)
      expect(deliveryScore(dive)).toBeGreaterThan(0)
    }
  })
  it('何もしないか、押しっぱなしでは届かない', () => {
    for (const rising of [false, true]) {
      for (let seed = 1; seed <= 10; seed++) {
        const dive = startDive('treasure', seed)
        while (dive.status === 'diving') advance(dive, rising)
        expect(dive.status).not.toBe('delivered')
        expect(dive.x).toBeLessThan(COURSE)
        expect(deliveryScore(dive)).toBe(0)
      }
    }
  })
  it('一定の間隔で揺らし続けると爆弾は爆発するが、宝箱は無事。小刻みに押せば爆弾も揺れない', () => {
    const shake = (cargo: Cargo, period: number) => {
      const dive = { ...startDive(cargo, 1), obstacles: [], pearls: [] }
      while (dive.status === 'diving') advance(dive, dive.time % period < period / 2)
      return dive
    }
    expect(shake('bomb', 2.3).status).toBe('exploded')
    expect(shake('treasure', 2.3).status).toBe('delivered')
    expect(shake('bomb', 0.5)).toMatchObject({ status: 'delivered', health: 100 })
  })
  it('同じ種なら同じコースになり、終わったあとは動かない', () => {
    expect(startDive('bomb', 5)).toEqual(startDive('bomb', 5))
    expect(startDive('bomb', 5).obstacles).not.toEqual(startDive('bomb', 6).obstacles)
    const dive = { ...startDive('bomb', 1), status: 'sunk' as const }
    expect(advance(dive, true)).toEqual([])
    expect(dive.time).toBe(0)
  })
})

describe('ハイスコア', () => {
  it('良くなったときだけ更新し、壊れた記録は0に戻す', () => {
    const first = improve(NO_SCORES, { delivery: 700, conquest: 90_000, stage: 20 })
    expect(first).toEqual({ ...NO_SCORES, delivery: 700, conquest: 90_000, stage: 20 })
    expect(improve(first, { delivery: 500, conquest: 95_000, stage: 3 })).toEqual(first)
    expect(improve(first, { delivery: 900, conquest: 60_000 })).toEqual({ ...NO_SCORES, delivery: 900, conquest: 60_000, stage: 20 })
    expect(parseScores(JSON.stringify(first))).toEqual(first)
    for (const broken of [null, '', '{', 'null', '3', '{"delivery":-4,"conquest":"x"}']) expect(parseScores(broken)).toEqual(NO_SCORES)
    expect(formatTime(65_390)).toBe('1:05.3')
  })
  it('やり直しのなかった頃の「押すなボタン」の記録は引き継がず、宅配便の記録は残す', () =>
    expect(parseScores('{"delivery":800,"forbidden":37755,"reached":10}')).toEqual({ ...NO_SCORES, delivery: 800 }))
})

describe('絶対押すなボタン', () => {
  const noop = () => {}
  const html = (id: StageId) => renderToStaticMarkup(createElement(STAGE_VIEWS[id], { onPass: noop, onFail: noop, onFlip: noop }))
  it('全22ステージ。同じステージは2度出ず、最後は最終決戦', () => {
    expect(STAGES).toHaveLength(22)
    expect(new Set(STAGES.map(({ id }) => id)).size).toBe(22)
    expect(STAGES.at(-1)!.id).toBe('finale')
  })
  it('どのステージも、始まった時に押せるものがある', () => {
    for (const { id } of STAGES) expect([id, html(id).includes('<button')]).toEqual([id, true])
  })
  it('言葉の罠には「押すな」と「押せ」が1つずつ、偽ボタンの中に本物は1つだけ', () => {
    for (let i = 0; i < 20; i++) {
      expect(html('words').match(/>押すな</g)).toHaveLength(1)
      expect(html('words').match(/>押せ</g)).toHaveLength(1)
      expect(html('impostors').match(/>押すな</g)).toHaveLength(1)
      expect(html('cursors').match(/>押すな</g)).toHaveLength(1)
    }
  })
  it('トロフィーは、完全制覇した人の受付にだけ飾られる', () => {
    const lobby = (best: number) => renderToStaticMarkup(createElement(ForbiddenGame, { best, onRecord: noop, onCloseTrap: noop }))
    expect(lobby(0)).not.toContain('UI完全制覇トロフィー')
    expect(lobby(90_000)).toContain('UI完全制覇トロフィー')
  })
})

describe('窓の幽霊船', () => {
  const home = (records: Records) =>
    renderToStaticMarkup(createElement(HomeScreen, { records, setup: DEFAULT_SETUP, onSetup: () => {}, onUnlock: () => {}, onReset: () => {}, onTitle: () => {}, onGhostShip: () => {}, onDepart: () => {} }))
  const cleared = (role: string, world: string): Records => ({ ...EMPTY_RECORDS, clears: { [clearKey(role, world)]: 1 } })
  it('幽霊船の召喚士でどれかの世界を制覇すると、ヨットが幽霊船に変わる。ほかの役職では変わらない', () => {
    for (const { id } of WORLD_LIST) expect(hasGhostShip(cleared('summoner', id))).toBe(true)
    expect(hasGhostShip(cleared('pirate', 'ocean'))).toBe(false)
    expect(hasGhostShip({ ...EMPTY_RECORDS, clears: { [clearKey('summoner', 'ocean')]: 0 } })).toBe(false)
    expect(home(EMPTY_RECORDS)).toContain('data-boat="yacht"')
    expect(home(EMPTY_RECORDS)).not.toContain('幽霊船を覗く')
    expect(home(cleared('summoner', 'ocean'))).toContain('data-boat="ghost"')
    expect(home(cleared('summoner', 'ocean'))).toContain('幽霊船を覗く（ミニゲーム）')
  })
  it('テスト用の解放は、保存して読み戻しても残る', () => {
    const unlocked = parseRecords(JSON.stringify(unlockGhostShip(EMPTY_RECORDS)))
    expect(hasGhostShip(unlocked)).toBe(true)
    expect(unlocked.clears).toEqual({})
  })
})

it('家からだけタイトルに戻れて、また家に入れる', () => {
  const home = reducer(initialState, { type: 'GO_HOME' })
  const title = reducer(home, { type: 'GO_TITLE' })
  expect(title.phase).toBe('title')
  expect(reducer(title, { type: 'GO_HOME' }).phase).toBe('home')
  const sailing = reducer(home, { type: 'START_RUN', seed: 1, ...DEFAULT_SETUP })
  expect(reducer(sailing, { type: 'GO_TITLE' })).toBe(sailing)
})
