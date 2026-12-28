import { useEffect, useRef } from 'react'
import { CARDS } from '../data/cards'
import { isCurse } from '../game/deck'
import { allEnemiesDown } from '../game/effects'
import { layersOf } from '../data/worlds'
import { currentNode, realmHere, themeHere } from '../game/map'
import type { GameState, Phase } from '../game/types'
import { beatAt, fallStart, hitAt, isHurt, strayCutAt } from './impact'
import { sfx } from './sound'
import { dealDelay, sweepDelay } from './timing'

const FALL_SOUND = { ocean: 'drown', dungeon: 'snuff', fantasy: 'scatter', wasteland: 'bury' } as const

/** 戦闘中の1手で起きたことに合う音を鳴らす。 */
function playBattleStep(before: GameState, after: GameState) {
  const battle = after.battle
  // popups が同じなら、狙いを変えただけか戦闘以外の操作
  if (!battle || before.battle?.popups === battle.popups) return

  battle.popups.forEach((popup, i) => {
    const at = hitAt(battle.popups, i) / 1000
    if (popup.tone === 'damage') sfx[isHurt(popup) ? 'hurt' : 'hit'](at, popup.amount)
    else if (popup.tone === 'slice') sfx.slice(at, popup.amount)
      else sfx[popup.tone === 'cost' ? 'debuff' : popup.tone](at)
  })
  if (battle.strayCuts > (before.battle?.strayCuts ?? 0)) sfx.nip(strayCutAt(battle.popups) / 1000)
  for (const { at } of battle.activations) sfx.relic(hitAt(battle.popups, at) / 1000)
  if (after.phase === 'defeat') sfx[FALL_SOUND[realmHere(after.run).world]](fallStart(battle.popups) / 1000)
  else if (allEnemiesDown(battle)) sfx.sink(hitAt(battle.popups, battle.popups.length) / 1000)

  const sameTurn = before.battle?.turn === battle.turn
  const oldHand = new Set(sameTurn ? before.battle!.hand.map((card) => card.uid) : [])
  if (sameTurn && battle.active === 'player') sfx.play()
  if (after.run.gold < before.run.gold) sfx.pay()
  // ターンの終わりの、手札の回収
  if (sameTurn && battle.active === 'enemy') {
    const { hand } = before.battle!
    hand.forEach((_, i) => sfx.draw(sweepDelay(hand.length, i) / 1000))
  }
  battle.hand
    .filter((card) => !oldHand.has(card.uid))
    .forEach((_, i) => sfx.draw(dealDelay(beatAt(battle.popups, battle.popups.length), i) / 1000))
}

const upgradedCount = (state: GameState) => state.run.deck.reduce((sum, card) => sum + (card.upgraded ? 1 : 0) + (card.extra ?? 0), 0)

const curseCount = (state: GameState) => state.run.deck.filter(isCurse).length

/** 航海図と、戦闘以外のマスでの出来事に合う音を鳴らす。 */
function playVoyageStep(before: GameState, after: GameState) {
  // タイトルの扉は、開く動きに合わせて TitleScreen が鳴らす
  if (after.phase === 'home' && before.phase !== 'home' && before.phase !== 'title') sfx.door()
  if (after.run.relics.length > before.run.relics.length) sfx.relic(0.05)
  if (after.run.path.length > before.run.path.length) {
    const { run } = after
    // 転移の音は、演出に合わせて MapScreen が鳴らす
    const warped = themeHere(run).bossWarp && currentNode(run)!.layer === layersOf(run.worldType) - 1
    if (!warped) sfx[({ ocean: 'wave', dungeon: 'steps', fantasy: 'breeze', wasteland: 'gust' } as const)[realmHere(run).world]]()
  }
  if (after.run.gold < before.run.gold && before.phase === 'shop') sfx.coin(0)
  if (upgradedCount(after) > upgradedCount(before)) sfx.hone()
  const chosen = before.phase === 'event' || before.phase === 'blessing'
  if (curseCount(after) > curseCount(before)) sfx.debuff(0.35)
  if (before.phase === 'rest' && curseCount(after) < curseCount(before)) sfx.sparkle(0)
  if ((before.phase === 'rest' || chosen) && after.run.hp > before.run.hp) sfx.heal(0)
  if (before.phase === 'event' && after.run.hp < before.run.hp) sfx.hurt(0, before.run.hp - after.run.hp)
  if ((chosen || before.phase === 'chest') && after.run.gold !== before.run.gold) sfx.coin(0.1)
  if (chosen && after.run.deck.length > before.run.deck.length) sfx.draw(0.1)
}

export function useSounds(state: GameState, shownPhase: Phase) {
  const previous = useRef(state)
  useEffect(() => {
    if (previous.current === state) return
    // structuredClone で参照が変わるので、戦闘の音は戦闘中の操作のときだけ調べる
    if (previous.current.phase === 'battle' || state.phase === 'battle') playBattleStep(previous.current, state)
    playVoyageStep(previous.current, state)
    previous.current = state
  }, [state])

  const previousPhase = useRef(shownPhase)
  useEffect(() => {
    if (previousPhase.current === shownPhase) return
    previousPhase.current = shownPhase
    if (shownPhase === 'reward') {
      sfx.fanfare(false)
      if (state.reward?.gold) sfx.coin(0.5)
    }
    if (shownPhase === 'encore') sfx.reap(0)
    if (shownPhase === 'victory') sfx.fanfare(true)
    if (shownPhase === 'defeat') sfx.defeat()
  }, [shownPhase])

  // レリックを選び終えてカードが並んだとき、レアがあれば知らせる
  const { reward } = state
  const rareShown =
    shownPhase === 'reward' &&
    !!reward &&
    reward.relics.length === 0 &&
    reward.cards.some((id) => CARDS[id].rarity === 'rare')
  useEffect(() => {
    if (rareShown) sfx.sparkle(0.3)
  }, [rareShown])

  // すべてのボタン共通のクリック音
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('button, [data-click-sound]')) sfx.click()
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}
