import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BattleScreen } from '../components/BattleScreen'
import { SoulCutIn } from '../components/HeroSoul'
import { AWAKENING } from '../data/powers'
import { ROLE_LIST } from '../data/roles'
import { jolts } from '../fx/camera'
import { hitAt, inputLockMs, outcomeDelay } from '../fx/impact'
import { FINISH_MS, impactDelay, SOUL_BURST_MS } from '../fx/timing'
import { autoPlay, setSail } from './autoplay'
import { startBattle } from './battle'
import { initialState, reducer } from './engine'
import type { CardInstance, GameState, RoleId } from './types'

type Edit = (battle: NonNullable<GameState['battle']>, state: GameState) => void

/** 敵2体のHPは200、自分のHPは100。山札は身構え10枚 */
function fight(soul: number, hand: string[] = [], edit: Edit = () => {}, role: RoleId = 'ranger') {
  const state = structuredClone(setSail(1, 'ocean', role))
  state.run.relics = ['dying-bracelet']
  state.run.soul = soul
  state.run.path = [state.run.map.nodes[0].id]
  startBattle(state, 'moray-pair')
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
const play = (state: GameState, uid = 9000) => reducer(state, { type: 'PLAY_CARD', uid })
const unleash = (state: GameState) => reducer(state, { type: 'UNLEASH_SOUL' })
const screen = (state: GameState) => renderToStaticMarkup(createElement(BattleScreen, { state, dispatch: () => {} }))

describe('ヒーロー魂ゲージ', () => {
  it('ふつうのカードで+1%、グリーンの専用カードなら、さらに+2%', () => {
    expect(play(fight(10, ['brace'])).run.soul).toBe(11)
    for (const id of ['past-glory', 'red-envy', 'lazy-chop']) expect(play(fight(10, [id])).run.soul).toBe(13)
  })
  it('敵の攻撃で減ったHPの分だけ増える。防いだ分と、自分で払ったHPと、毒では増えない', () => {
    const hit = (edit: Edit) => {
      const before = fight(0, [], edit)
      const after = reducer(reducer(before, { type: 'END_TURN' }), { type: 'ENEMY_ACT' })
      return [after.run.soul, 100 - after.battle!.player.hp]
    }
    const [gained, lost] = hit(() => {})
    expect(lost).toBeGreaterThan(0)
    expect(gained).toBe(lost)
    expect(hit((b) => (b.player.block = 99))).toEqual([0, 0])
    const [poisoned, dropped] = hit((b) => Object.assign(b.player, { block: 99, statuses: { poison: 5 } }))
    expect([poisoned, dropped > 0]).toEqual([0, true])
    expect(play(fight(0, ['blood-oath'])).run.soul).toBe(1)
  })
  it('100%で止まり、次の戦闘と次のマスへ引き継がれる。新しい航海では0に戻る', () => {
    expect(play(fight(98, ['past-glory'])).run.soul).toBe(100)
    const won = play(fight(40, ['harpoon'], (b) => {
      b.enemies[1].hp = 0
      b.enemies[0].hp = 1
    }))
    expect([won.phase, won.run.soul]).toEqual(['reward', 41])
    const next = structuredClone(won)
    startBattle(next, 'moray-pair')
    expect(next.run.soul).toBe(41)
    expect(initialState.run.soul).toBe(0)
    expect(setSail(1, 'ocean', 'ranger').run.soul).toBe(0)
  })
  it('グリーンのときだけ、ゲージが出てたまる', () => {
    expect(screen(fight(47))).toContain('47%')
    for (const { id } of ROLE_LIST.filter(({ id }) => id !== 'ranger')) {
      const state = fight(0, ['brace'], undefined, id)
      expect(play(state).run.soul).toBe(0)
      expect(screen(state)).not.toContain('soul-gauge')
      const full = fight(100, [], undefined, id)
      expect(unleash(full)).toBe(full)
    }
  })
})

describe('超必殺技', () => {
  it('100%でボタンに変わり、エナジーを使わず、ゲージが0に戻る。同じターンに2度は放てない', () => {
    expect(screen(fight(99))).not.toContain('soul-button')
    const state = fight(100, ['brace'], (b) => (b.energy = 0))
    expect(screen(state).replace(/<[^>]+>/g, '')).toContain('⚡ 変身・必殺技発動！')
    const after = unleash(state)
    expect([after.run.soul, after.battle!.energy, after.battle!.hand.length, after.battle!.cardsThisTurn]).toEqual([0, 0, 1, 0])
    expect(unleash(after)).toBe(after)
  })
  it('覚醒し、敵全体に50ダメージ・弱体3・脱力3・破滅20', () => {
    const { battle } = unleash(fight(100))
    expect([battle!.powers[AWAKENING], battle!.player.statuses.strength]).toEqual([1, 4])
    for (const enemy of battle!.enemies) {
      expect([enemy.hp, enemy.statuses]).toEqual([150, { vulnerable: 3, weak: 3, ruin: 20 }])
    }
  })
  it('ダメージは筋力や脱力で変わらない。覚醒中に放っても、筋力は重ならない', () => {
    const { battle } = unleash(fight(100, [], (b) => {
      b.powers[AWAKENING] = 1
      b.player.statuses = { strength: 9, weak: 2 }
      b.enemies[0].statuses = { vulnerable: 2 }
    }))
    expect(battle!.enemies.map(({ hp }) => hp)).toEqual([150, 150])
    expect(battle!.player.statuses.strength).toBe(9)
  })
  it('99%や敵のターンには放てない', () => {
    const low = fight(99)
    expect(unleash(low)).toBe(low)
    const enemyTurn = reducer(fight(100), { type: 'END_TURN' })
    expect(unleash(enemyTurn)).toBe(enemyTurn)
  })
  it('全員を倒せば勝ち、ゲージは0のまま次へ進む', () => {
    const won = unleash(fight(100, [], (b) => b.enemies.forEach((enemy) => (enemy.hp = 50))))
    expect([won.phase, won.run.soul]).toEqual(['reward', 0])
    // カットインの分だけ、結果の画面に切り替えるのを待つ
    expect(outcomeDelay(won.phase, won.battle!.popups)).toBeGreaterThan(SOUL_BURST_MS + FINISH_MS / 2)
  })
  it('数字と音と操作の受付は、カットインが終わるのを待つ。爆発と命中で大きく揺れる', () => {
    const { popups } = unleash(fight(100)).battle!
    expect(popups[0]).toMatchObject({ tone: 'soul', text: '' })
    expect(hitAt(popups, 0)).toBe(0)
    expect(hitAt(popups, 1)).toBeGreaterThan(SOUL_BURST_MS)
    expect(inputLockMs(popups)).toBeGreaterThan(SOUL_BURST_MS)
    const shakes = jolts(popups)
    expect(shakes).toHaveLength(2)
    expect(shakes[0].at).toBe(SOUL_BURST_MS)
    for (const { power } of shakes) expect(power).toBeGreaterThan(1.5)
    // ふだんの手は、今までどおり
    expect(hitAt(play(fight(0, ['harpoon'])).battle!.popups, 0)).toBe(impactDelay(0))
  })
  it('カットインには、文字が一切ない', () => {
    const html = renderToStaticMarkup(createElement(SoulCutIn))
    expect(html.replace(/<[^>]+>/g, '').trim()).toBe('')
    expect(html).toContain('tg-suit')
    // 敵に当たった数字は、ブラウザでしか描けないので外す
    const shown = unleash(fight(100))
    shown.battle!.popups.length = 1
    expect(screen(shown)).toContain('soul-cut')
    expect(screen(play(fight(100, ['brace'])))).not.toContain('soul-cut')
  })
  it('航海の間ずっと、ゲージは0から100に収まり、実際に放たれる', () => {
    let used = 0
    let last = 0
    autoPlay(3, 'ocean', ({ run }) => {
      expect(run.soul).toBeGreaterThanOrEqual(0)
      expect(run.soul).toBeLessThanOrEqual(100)
      if (last === 100 && run.soul === 0) used++
      last = run.soul
    }, 'ranger')
    expect(used).toBeGreaterThan(1)
  })
})
