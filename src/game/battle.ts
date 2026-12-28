/** 1回の戦闘の進行。戦闘が終わると、HPだけを run に書き戻す。 */

import { ENCOUNTERS, ENEMIES } from '../data/enemies'
import { ARM_NAME } from '../data/keywords'
import { POWERS } from '../data/powers'
import { ROLES } from '../data/roles'
import { cardOf, isCurse } from './deck'
import { advanceStatuses, allEnemiesDown, applyEffects, countTrick, drawCards, emit, exhaustCard, HAND_LIMIT, intoHand, popup, reapRuined, retarget, STAR_LIMIT, TRAP_LIMIT, wakeIfReady } from './effects'
import { foeTier } from './map'
import { flashRule, handCard, hasRule, heatCard, ruleRate, ruleSum, starPrice, willEcho } from './relicRules'
import { nextEnemyMove, upcomingUltimate } from './moves'
import { closeShells, passiveOf, scaleDamage } from './passives'
import { grantReward } from './rewards'
import { pick, shuffle } from './rng'
import { chargeByCard, soulOf } from './soul'
import { randomSpot, stampChoices } from './stamps'
import { effectDamage } from './statuses'
import type { BattleState, CardDef, CardInstance, Effect, GameState, RunState } from './types'
import { carriedEnergy, foeRate, worldBattleStart, worldTurnEnd, worldTurnStart } from './worldRules'

export const ENERGY_PER_TURN = 3
export const DRAW_PER_TURN = 5

// ---------------------------------------------------------------- 参照用（UIからも使う）

export { nextEnemyMove, upcomingUltimate }

/** 毎ターンのエナジー */
export const maxEnergy = (run: RunState) => ENERGY_PER_TURN + ruleSum(run.relics, 'maxEnergy')

/** 手札にある、ほかのカードより先に使わなければならないカード */
export const compellingCard = ({ hand }: BattleState) => hand.find((card) => cardOf(card).compels)

/** 手札を1枚選んで使うカードなら、選べるカード。ほかのカードなら null */
export function pickCandidates(battle: BattleState, uid: number): CardInstance[] | null {
  const card = battle.hand.find((c) => c.uid === uid)
  if (!card) return null
  const others = battle.hand.filter((c) => c.uid !== uid)
  for (const { kind } of cardOf(card).effects) {
    if (kind === 'exhaustPick') return others
    if (kind === 'split') {
      // 分解できる使い切りがなければ、選ばずに使える
      const cuttable = others.filter((c) => handCard(battle, c).exhaust)
      return cuttable.length > 0 ? cuttable : null
    }
  }
  return null
}

const has = ({ effects }: CardDef, kind: Effect['kind']) => effects.some((e) => e.kind === kind)

/** エナジーのほかの条件を、すべて満たしているか */
function usable(battle: BattleState, card: CardInstance, gold: number): boolean {
  const def = handCard(battle, card)
  if (def.unplayable || pickCandidates(battle, card.uid)?.length === 0 || stampChoices(battle, card.uid)?.length === 0) return false
  if (has(def, 'trap') && battle.traps.length >= TRAP_LIMIT) return false
  if (has(def, 'force') && forceCandidates(battle, card.uid, gold).length === 0) return false
  return starPrice(battle, def) <= battle.stars && (def.goldCost ?? 0) <= gold
}

/** 『つかう』で勝手に使われるかもしれない手札 */
function forceCandidates(battle: BattleState, uid: number, gold: number): CardInstance[] {
  const hand = battle.hand.filter((c) => c.uid !== uid)
  return hand.filter((c) => !has(cardOf(c), 'force') && usable({ ...battle, hand }, c, gold))
}

/** gold は航海の所持金（run.gold） */
export function canPlay(battle: BattleState, uid: number, gold: number): boolean {
  const card = battle.hand.find((c) => c.uid === uid)
  if (battle.active !== 'player' || battle.scry > 0 || !card) return false
  const def = handCard(battle, card)
  if (!def.compels && compellingCard(battle)) return false
  return def.cost <= battle.energy && usable(battle, card, gold)
}

/** レリックで手札に戻せる、使い切りになったカード。呪いと邪魔カードと、カードではないものは戻さない */
export const retrievable = ({ exhaustPile }: BattleState) => exhaustPile.filter((card) => !card.fake && !isCurse(card) && cardOf(card).type !== 'snare')

/** 今、使い切りのカードを回収できるか */
export const canRetrieve = ({ run, battle }: GameState) =>
  !!battle && hasRule(run.relics, 'retrieve') && battle.active === 'player' && battle.scry === 0 && !battle.retrieved && battle.hand.length < HAND_LIMIT && retrievable(battle).length > 0

/** 占いで見ている、山札の上のカード。次に引くものから順に並べる */
export const scriedCards = ({ drawPile, scry }: BattleState) => (scry > 0 ? drawPile.slice(-scry).reverse() : [])

/** 勝ったときに、残った星屑スターのうち次の戦闘へ引き継ぐ割合（%） */
const legacyRate = ({ powers }: BattleState) => Math.min(100, Object.entries(powers).reduce((sum, [id, amount]) => (POWERS[id].bequeaths ? sum + amount : sum), 0))

// ---------------------------------------------------------------- 進行

export function startBattle(state: GameState, encounterId: string) {
  const { run } = state
  const armHp = ROLES[run.role].arm
  const tier = foeTier(run)
  const rate = foeRate(run)
  state.phase = 'battle'
  state.battle = {
    encounterId,
    turn: 0,
    active: 'player',
    energy: 0,
    stars: run.stars,
    scry: 0,
    forge: 0,
    player: { hp: run.hp, maxHp: run.maxHp, block: 0, statuses: {} },
    arm: armHp ? { hp: armHp, maxHp: armHp } : null,
    enemies: ENCOUNTERS[encounterId].enemies.map(({ id, startMove = 0 }) => {
      const maxHp = Math.round(ENEMIES[id].maxHp * tier.hp * rate)
      return { enemyId: id, moveIndex: startMove, power: tier.attack * rate, hp: maxHp, maxHp, block: 0, statuses: {} }
    }),
    target: 0,
    // 戦闘中だけの書き換えが、デッキのカードに残らないよう写しを使う
    drawPile: shuffle(state, run.deck).map((card) => ({ ...card })),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    strayCuts: 0,
    cardsThisTurn: 0,
    skillsThisTurn: 0,
    attacksThisTurn: 0,
    attacksThisBattle: 0,
    freeCards: [],
    costs: {},
    fleeting: [],
    energyDebt: 0,
    drawDebt: 0,
    attackRate: ruleRate(run.relics, 'attackRate'),
    vulnerableThisTurn: false,
    hurtThisTurn: false,
    picked: null,
    stampOn: null,
    vanished: [],
    powers: {},
    traps: [],
    tricks: 0,
    relicCount: run.relics.length,
    retrieved: false,
    hotCard: null,
    hotCardTurn: 1,
    popups: [],
    activations: [],
  }
  if (armHp) popup(state, 'arm', ARM_NAME, 'summon', armHp)
  if (run.stars > 0) popup(state, 'player', `引き継いだスター +${run.stars}`, 'star', run.stars)
  run.stars = 0
  startPlayerTurn(state)
}

function startPlayerTurn(state: GameState) {
  const battle = state.battle!
  battle.turn++
  battle.active = 'player'
  battle.energy = Math.max(0, maxEnergy(state.run) + carriedEnergy(state) - battle.energyDebt)
  battle.energyDebt = 0
  closeShells(battle)
  battle.cardsThisTurn = 0
  battle.skillsThisTurn = 0
  battle.attacksThisTurn = 0
  battle.vulnerableThisTurn = false
  battle.hurtThisTurn = false
  battle.retrieved = false
  const kept = Math.min(battle.player.block, ruleSum(state.run.relics, 'keepBlock'))
  battle.player.block = kept
  if (kept > 0) flashRule(state, 'keepBlock')
  advanceStatuses(state, 'player', 'turnStart')
  if (resolveOutcome(state)) return
  if (battle.turn === 1) {
    worldBattleStart(state)
    emit(state, { type: 'battleStart' })
  }
  worldTurnStart(state)
  emit(state, { type: 'turnStart', turn: battle.turn })
  for (const id of Object.keys(battle.powers)) if (POWERS[id].once) delete battle.powers[id]
  drawCards(state, Math.max(0, DRAW_PER_TURN - battle.drawDebt), true)
  battle.drawDebt = 0
  emit(state, { type: 'handDrawn' })
  heatCard(state)
  resolveOutcome(state)
}

/** 使い切りになったカードを1枚、手札に戻す */
export function retrieveCard(state: GameState, uid: number): boolean {
  const battle = state.battle!
  const card = retrievable(battle).find((c) => c.uid === uid)
  if (!canRetrieve(state) || !card) return false
  battle.exhaustPile = battle.exhaustPile.filter((c) => c !== card)
  battle.retrieved = true
  countTrick(state)
  flashRule(state, 'retrieve')
  popup(state, 'player', `${cardOf(card).name}を回収！`, 'trick', 1)
  intoHand(state, card)
  return true
}

/** たまった「ヒーロー魂」をすべて使い、超必殺技を放つ */
export function unleashSoul(state: GameState) {
  state.run.soul = 0
  popup(state, 'player', '', 'soul', 1)
  // カードではないので、硬い殻やトゲは反応しない
  applyEffects(state, 'player', state.battle!.target, soulOf(state)!.effects, ['hero-soul'])
  resolveOutcome(state)
}

/** 占いで見ているカードのうち、uids を捨て、その枚数だけスターを得る。見ていないカードが混ざっていれば false */
export function resolveScry(state: GameState, uids: number[]): boolean {
  const battle = state.battle!
  const seen = scriedCards(battle)
  const thrown = seen.filter(({ uid }) => uids.includes(uid))
  if (battle.scry === 0 || thrown.length !== uids.length) return false
  battle.scry = 0
  battle.drawPile = battle.drawPile.filter((card) => !thrown.includes(card))
  battle.discardPile.push(...thrown)
  if (thrown.length > 0) applyEffects(state, 'player', battle.target, [{ kind: 'stars', amount: thrown.length }])
  resolveOutcome(state)
  return true
}

/** 手札からランダムに1枚を、勝手に使う。手札を選ぶカードなら、それもランダムに選ぶ */
function forceCard(state: GameState) {
  const battle = state.battle!
  const candidates = forceCandidates(battle, -1, state.run.gold)
  if (candidates.length === 0) return
  const card = pick(state, candidates)
  const picks = pickCandidates(battle, card.uid)
  battle.picked = picks ? pick(state, picks).uid : null
  battle.stampOn = randomSpot(state, card.uid)
  // 手札と画面の数字のどちらも選べるカードは、どちらかをランダムに選ぶ
  if (battle.picked !== null && battle.stampOn) {
    if (pick(state, [true, false])) battle.picked = null
    else battle.stampOn = null
  }
  popup(state, 'player', `${cardOf(card).name}をつかう！`, 'trick', 1)
  playCard(state, card.uid, true)
}

/** forced なら、エナジーが足りなくても使い、あるだけ払う */
export function playCard(state: GameState, uid: number, forced = false) {
  const battle = state.battle!
  const index = battle.hand.findIndex((c) => c.uid === uid)
  const [instance] = battle.hand.splice(index, 1)
  const card = handCard(battle, instance)
  battle.energy -= forced ? Math.min(battle.energy, card.cost) : card.cost
  // スターで強くなるカードの威力は、上の handCard で、使う前の数から決まっている
  const paid = starPrice(battle, card)
  battle.stars -= paid
  state.run.gold -= card.goldCost ?? 0
  // 0コストになるのは1回だけ。同じターンに引き直したら、元のコストに戻っている
  battle.freeCards = battle.freeCards.filter((free) => free !== uid)
  battle.cardsThisTurn++
  chargeByCard(state, instance.cardId)
  const echoed = willEcho(battle, card)
  if (card.type === 'attack') {
    battle.attacksThisTurn++
    battle.attacksThisBattle++
  }
  if (card.type === 'skill') battle.skillsThisTurn++
  const alive = battle.enemies.filter(({ hp }) => hp > 0).length
  applyEffects(state, 'player', battle.target, card.effects)
  if (echoed && !allEnemiesDown(battle)) {
    // 1回目で狙いを倒していたら、残っている敵に向かう
    retarget(battle)
    popup(state, 'player', '影分身', 'buff', 1)
    applyEffects(state, 'player', battle.target, card.effects)
  }
  const kills = alive - battle.enemies.filter(({ hp }) => hp > 0).length
  growCard(state, instance, card, kills)
  if (card.goldOnKill && kills > 0) {
    const gold = card.goldOnKill * kills
    state.run.gold += gold
    popup(state, 'player', `金貨 +${gold}`, 'buff', gold)
  }
  // 最後の敵を倒したときも戻す。次の戦闘へ引き継げることがある
  if (card.refundsStars && kills > 0 && paid > 0) {
    battle.stars = Math.min(STAR_LIMIT, battle.stars + paid)
    popup(state, 'player', `スター +${paid}`, 'star', paid)
  }
  // 効果の処理後に捨てるので、自分のドローで使用中のカードを引き直すことはない
  if (card.exhaust) exhaustCard(state, instance)
  else battle.discardPile.push(instance)
  const { cardsThisTurn, attacksThisBattle } = battle
  const weakens = card.effects.some((e) => e.kind === 'status' && e.target === 'foe' && e.status === 'vulnerable')
  const firstVulnerable = weakens && !battle.vulnerableThisTurn
  if (weakens) battle.vulnerableThisTurn = true
  emit(state, { type: 'cardPlayed', card, cardsThisTurn, attacksThisBattle, firstVulnerable })
  wakeIfReady(state, cardsThisTurn)
  if (card.type === 'attack') reflectAttack(state)
  if (!resolveOutcome(state) && has(card, 'force')) forceCard(state)
}

/** 鏡写しの敵が、攻撃カードを見て筋力を得る */
function reflectAttack(state: GameState) {
  for (const [i, enemy] of state.battle!.enemies.entries()) {
    const passive = passiveOf(enemy)
    if (enemy.hp <= 0 || !passive?.mirror) continue
    applyEffects(state, i, 'player', [{ kind: 'status', target: 'self', status: 'strength', amount: passive.mirror }], [passive.id])
  }
}

/** 天秤の敵が、残った手札の枚数だけ攻めてくる */
function weighHand(state: GameState, cards: number) {
  for (const [i, enemy] of state.battle!.enemies.entries()) {
    const amount = enemy.hp > 0 ? scaleDamage(enemy, cards) : 0
    if (amount > 0) applyEffects(state, i, 'player', [{ kind: 'damage', amount, fixed: true }])
  }
}

/** 敵を倒すと強くなるカードを、戦闘中の1枚と、デッキの中の同じ1枚の両方で育てる */
function growCard(state: GameState, instance: CardInstance, { growOnKill = 0 }: CardDef, kills: number) {
  const gained = growOnKill * kills
  if (gained <= 0) return
  const bonus = (instance.bonus ?? 0) + gained
  instance.bonus = bonus
  const owned = state.run.deck.find(({ uid }) => uid === instance.uid)
  if (owned) owned.bonus = bonus
  popup(state, 'player', `威力 +${gained}`, 'buff', gained)
}

export function endPlayerTurn(state: GameState) {
  const battle = state.battle!
  const held = battle.hand
  const compelling = held.filter((card) => cardOf(card).compels)
  battle.hand = held.filter((card) => !compelling.includes(card))
  battle.hotCard = null
  battle.freeCards = []
  // 使い切りになったことで引いたカードも、手札といっしょに捨てる
  for (const card of compelling) exhaustCard(state, card)
  battle.discardPile.push(...battle.hand)
  battle.hand = []
  // 砲台などで最後の敵が倒れたら、敵のターンには進まない
  emit(state, { type: 'turnEnd', skillsThisTurn: battle.skillsThisTurn })
  if (resolveOutcome(state)) return
  for (const id of Object.keys(battle.powers)) if (POWERS[id].thisTurn) delete battle.powers[id]
  battle.active = 'enemy'
  advanceStatuses(state, 'player', 'turnEnd')
  // 手札に残した呪いカード。ここで受けた弱りは、次の自分のターンの終わりまで続く
  for (const { cardId, ...card } of held) {
    const effects = cardOf({ cardId, ...card }).held
    if (effects) applyEffects(state, 'player', 'player', effects, [cardId])
  }
  weighHand(state, held.length)
  if (resolveOutcome(state)) return
  worldTurnEnd(state)
}

/** 敵が攻撃してくる直前に、罠を1つ働かせる。そのあとに残る、敵の行動を返す */
function springTrap(state: GameState, index: number, effects: Effect[]): Effect[] {
  const battle = state.battle!
  if (battle.traps.length === 0 || !effects.some(({ kind }) => kind === 'damage')) return effects
  const { effects: caught, dodge } = battle.traps.shift()!
  countTrick(state)
  popup(state, index, 'パチンッ！', 'snap', 1)
  if (dodge) popup(state, 'player', 'MISS！', 'miss', 0)
  applyEffects(state, 'player', index, caught.map((e) => (e.kind === 'damage' ? { ...e, fixed: true } : e)), ['trap'])
  // 避けたときは、敵が自分に使う効果だけが残る
  return dodge ? effects.filter((e) => e.kind === 'block' || e.kind === 'heal' || (e.kind === 'status' && e.target === 'self')) : effects
}

/** 生きている敵が左から順に行動し、プレイヤーの次のターンを始める。 */
export function runEnemyTurn(state: GameState) {
  const battle = state.battle!
  for (const [i, enemy] of battle.enemies.entries()) {
    if (enemy.hp <= 0) continue
    enemy.block = 0
    advanceStatuses(state, i, 'turnStart')
    if (enemy.hp <= 0) continue
    // スタンプで0にされた効果は起きない
    const planned = nextEnemyMove(enemy).effects.filter((e) => (e.kind === 'damage' ? !e.stamps || effectDamage(e, enemy, battle.player) > 0 : !('amount' in e) || e.amount !== 0))
    const effects = springTrap(state, i, planned)
    if (enemy.hp <= 0) continue
    const before = battle.popups.length
    applyEffects(state, i, 'player', effects)
    const hits = battle.popups.slice(before).filter(({ unit }) => unit === 'player')
    const hurt = hits.some(({ tone, amount }) => tone === 'damage' && amount > 0)
    if (!hurt && hits.some(({ tone }) => tone === 'guard')) emit(state, { type: 'attackGuarded' })
    enemy.moveIndex++
    delete enemy.stamps
    advanceStatuses(state, i, 'turnEnd')
    // こちらが先に倒れていたら、破滅は間に合わない
    if (battle.player.hp > 0) reapRuined(state, i)
  }
  if (!resolveOutcome(state)) startPlayerTurn(state)
}

/** 今のボスのあとに、続けて戦うボスがいるか */
const encoreAhead = ({ run: { map }, battle }: GameState) => !!map.encore && battle!.encounterId === map.bosses.at(-1)

/** 決着していれば次の画面に切り替えて true を返す。 */
function resolveOutcome(state: GameState): boolean {
  const battle = state.battle!
  if (battle.player.hp <= 0) {
    state.run.hp = 0
    state.phase = 'defeat'
    return true
  }
  retarget(battle)
  if (!allEnemiesDown(battle)) return false
  state.run.stars = Math.floor((battle.stars * legacyRate(battle)) / 100)
  // 続けて戦うボスがいる間は、まだ勝っていない。勝ったときに働くレリックの回復もない
  if (encoreAhead(state)) {
    state.run.hp = battle.player.hp
    state.phase = 'encore'
    return true
  }
  emit(state, { type: 'battleWon' })
  state.run.hp = battle.player.hp
  grantReward(state)
  return true
}
