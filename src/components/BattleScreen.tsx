import { type CSSProperties, type Dispatch, useEffect, useMemo, useRef, useState } from 'react'
import { useCameraJolt } from '../fx/camera'
import { type DragState, useCardDrag } from '../fx/cardDrag'
import { useCardFollow } from '../fx/cardFollow'
import { playMotion, sweepCards, tearCard, useHandMotion } from '../fx/cardMotion'
import { awakenAt, beatAt, fallStart, hitAt, hurtSpan, isUnleashed, reapTimes, strayCutAt } from '../fx/impact'
import { useHandHover } from '../fx/handHover'
import { useInputLock, useScreenShake } from '../fx/motion'
import { crossShields, hurlRelics, shudder, slamStamp, sliceNumber, snatchIcon } from '../fx/trickMotion'
import { useUnitMotion } from '../fx/unitMotion'
import { RELICS } from '../data/relics'
import { AWAKENING } from '../data/powers'
import { ROLES } from '../data/roles'
import { canPlay, canRetrieve, compellingCard, maxEnergy, pickCandidates } from '../game/battle'
import { cardOf } from '../game/deck'
import { pickOutcome } from '../game/describe'
import { drawBlocker } from '../game/effects'
import { lootOf } from '../game/loot'
import { realmHere } from '../game/map'
import { previewCard } from '../game/preview'
import { armBonus, awakenRule, chainBonus, handCard, hasRule, hotRate, starPrice, willEcho } from '../game/relicRules'
import { stampLabel } from '../game/stampMath'
import { canUnleash, soulOf } from '../game/soul'
import { picksIcon, sameSpot, stampChoices, stampOf } from '../game/stamps'
import { shines } from '../game/synergy'
import type { Action, BattleState, CardDef, CardInstance, Effect, GameState, StampTarget } from '../game/types'
import { turnsToBonusEnergy, worldRules } from '../game/worldRules'
import { AimArrow } from './AimArrow'
import { BattleGround } from './BattleGround'
import { Card } from './Card'
import { Devices } from './Devices'
import { EnemyUnit } from './EnemyUnit'
import { GhostArm } from './GhostArm'
import { HitEffects, WideSlashes } from './HitEffects'
import { HeroArt } from './HeroArt'
import { SoulCutIn, SoulGauge } from './HeroSoul'
import { RetrieveModal } from './RetrieveModal'
import { ScryModal } from './ScryModal'
import { StampSpots } from './StampSpots'
import { StarOrb } from './Stars'
import { TouchTerms } from './Terms'
import { TopBar } from './TopBar'
import { Traps } from './Traps'
import { UnitStatus } from './UnitStatus'

/** 扇の中での傾きと、端ほど下がる量。枚数が増えても、端の傾きは7度以内に収める */
function fanStyle(index: number, count: number) {
  const tilt = (index - (count - 1) / 2) * Math.min(3, 14 / count)
  return { '--tilt': `${tilt}deg`, '--drop': `${tilt * tilt * 0.4}px` } as CSSProperties
}

/** 触れたカード（at 番目）から押しのけられる向きと強さ。遠いカードほど小さくする。at が -1 なら動かない */
function awayFrom(at: number, index: number) {
  const distance = index - at
  return at < 0 || distance === 0 ? 0 : Math.sign(distance) * 0.8 ** (Math.abs(distance) - 1)
}

/** 敵を1体選んで使うカードか */
const needsAim = ({ type, effects }: CardDef) =>
  type === 'attack' ? !effects.some((effect) => effect.kind === 'damage' && (effect.all || effect.random)) : effects.some((effect) => (effect.kind === 'steal' && !effect.any) || effect.kind === 'swapBlock')

/** 手札を選んで使うカードの、選んでいる間の案内 */
const PICK_NOTES: Partial<Record<Effect['kind'], string>> = {
  exhaustPick: '使い切りにするカードを1枚選んでください',
  split: '分解する「使い切り」のカードを1枚選んでください',
}
const pickNote = (card: CardDef) => {
  if (picksIcon(card)) return '引っこ抜くアイコンを選んでください'
  const stamp = stampOf(card)?.stamp
  if (stamp?.op === 'divide') return '分解する「使い切り」か、真っ二つにする数字を選んでください'
  return stamp ? `${stampLabel(stamp)}に改ざんする数字を選んでください` : card.effects.flatMap(({ kind }) => PICK_NOTES[kind] ?? [])[0]
}

/** 山札などの枚数。id は、カードが出入りする場所を探す印 */
function Pile({ name, count, id }: { name: string; count: number; id?: 'draw' | 'discard' | 'exhaust' }) {
  return (
    <div role="img" aria-label={`${name} ${count}枚`} data-pile={id} className="pile">
      <b className="pile-count">{count}</b>
      <span className="crisp">{name}</span>
    </div>
  )
}

/** 使い切りの山。押すと、中身を見て、手札に戻すカードを選べる。中の偽物が切れると、一瞬震える */
function RetrievePile({ battle, ready, onOpen }: { battle: BattleState; ready: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const count = battle.exhaustPile.length
  const { strayCuts, popups } = battle
  const seen = useRef(strayCuts)
  useEffect(() => {
    if (strayCuts > seen.current && ref.current) shudder(ref.current, strayCutAt(popups))
    seen.current = strayCuts
  }, [strayCuts, popups])
  return (
    <button ref={ref} type="button" data-pile="exhaust" data-ready={ready || undefined} onClick={onOpen} title="使い切りの中身を見る" aria-label={`使い切り ${count}枚${ready ? '。回収できます' : ''}`} className="pile pile-retrieve">
      <b className="pile-count">{count}</b>
      <span className="crisp">{ready ? '回収する' : '使い切り'}</span>
    </button>
  )
}

/** 手札のカードの右上に出す、今だけ増えているダメージ */
const boostText = (bonus: number, rate: number, echoed: boolean) =>
  [bonus > 0 && `+${bonus}`, rate !== 1 && `${rate}倍`, echoed && '2回発動'].filter(Boolean).join(' ')

export function BattleScreen({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const [drag, setDrag] = useState<DragState | null>(null)
  /** キーボードや指で選んでいるカード */
  const [focusedUid, setFocusedUid] = useState<number | null>(null)
  const battle = state.battle!
  const { player, enemies, popups } = battle
  const { gold } = state.run
  // 決着後もとどめの演出が終わるまでこの画面が残る
  const finished = state.phase !== 'battle'
  const playerTurn = battle.active === 'player'

  const bonusIn = turnsToBonusEnergy(state.run, battle.turn)
  const counting = state.run.relics.map((id) => RELICS[id]).find(({ everyCards }) => everyCards)

  const awakened = !!battle.powers[AWAKENING]
  const wokeAt = awakenAt(popups)
  const soul = soulOf(state)
  const unleashed = isUnleashed(popups)
  /** あと何枚使うと覚醒するか。覚醒しているか、覚醒するレリックがなければ0 */
  const cardsToWake = awakened ? 0 : (awakenRule(state.run.relics)?.cards ?? 0) - battle.cardsThisTurn

  const playerRef = useRef<HTMLDivElement>(null)
  useUnitMotion(playerRef, popups, 'player', battle.cardsThisTurn)
  useScreenShake(popups)
  useCameraJolt(popups)
  const hurt = hurtSpan(popups)
  // 研いだ瞬間だけ、手札の研がれたカードを光らせる
  const whetAt = popups.findIndex(({ tone }) => tone === 'whet')
  // 敵の連続攻撃の途中で次の手を打つと、残りの演出が消えてしまうので待ってもらう
  const locked = useInputLock(popups) || finished || battle.scry > 0
  const fallen = state.phase === 'defeat'

  /** 構えている攻撃カードと、矢印を向けている敵 */
  const [aimed, setAimed] = useState<{ uid: number; target: number } | null>(null)
  const aim = aimed && !locked && canPlay(battle, aimed.uid, gold) && enemies[aimed.target].hp > 0 ? aimed : null
  const aiming = aim !== null

  /** 使い切りにする手札を選んでいる途中のカード */
  const [picking, setPicking] = useState<number | null>(null)
  /** スタンプを押そうとして、指している数字 */
  const [spot, setSpot] = useState<StampTarget | null>(null)
  const picker = picking !== null && !locked && canPlay(battle, picking, gold) ? picking : null
  const choosing = aiming || picker !== null
  const spots = useMemo(() => (picker === null ? null : stampChoices(battle, picker)), [battle, picker])
  const picks = picker === null ? [] : (pickCandidates(battle, picker) ?? []).map(({ uid }) => uid)
  /** 手札そのものを押して選ぶ数字。押すと分解されるカードでは、数字のほうに枠を重ねる */
  const cardSpot = (uid: number) => (picks.includes(uid) ? undefined : spots?.find(({ target }) => target.kind === 'card' && target.part === 'number' && target.uid === uid))
  const offers = battle.hand.map(({ uid }) => uid).filter((uid) => picks.includes(uid) || cardSpot(uid))
  // カードを選ばなくなったら、指していた数字も忘れる
  const aimedSpot = spot && spots?.some(({ target }) => sameSpot(target, spot)) ? spot : null

  /** 使い切りのカードを選ぶ画面を開いているか */
  const [retrieving, setRetrieving] = useState(false)
  /** 占いの窓をいったん閉じて、手札や敵を見ているか */
  const [peeking, setPeeking] = useState(false)
  const scrying = battle.scry > 0 && !finished
  const retrieves = hasRule(state.run.relics, 'retrieve')
  const canRescue = retrieves && !locked && canRetrieve(state)

  // 敵とカード以外を押すか、右クリックか Esc で、構えを解く
  useEffect(() => {
    if (!choosing) return
    const cancel = () => {
      setAimed(null)
      setPicking(null)
    }
    const press = (event: PointerEvent) => {
      const at = event.target instanceof Element ? event.target : null
      if (event.button === 2 || !at?.closest('[data-enemy], .hand-card, .stamp-spot')) cancel()
    }
    const key = (event: KeyboardEvent) => event.key === 'Escape' && cancel()
    const menu = (event: Event) => event.preventDefault()
    window.addEventListener('pointerdown', press)
    window.addEventListener('keydown', key)
    window.addEventListener('contextmenu', menu)
    return () => {
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('keydown', key)
      // 右クリックで解いたときのメニューも出さない
      setTimeout(() => window.removeEventListener('contextmenu', menu), 300)
    }
  }, [choosing])


  const handRef = useRef<HTMLDivElement>(null)

  useHandMotion(handRef, battle, beatAt(popups, popups.length))

  const [hoveredUid] = useHandHover(handRef, battle.hand)
  // せり上がりも、押しのけも、結果の予告も、この1枚に合わせる
  const pointedUid = drag?.uid ?? aim?.uid ?? hoveredUid ?? focusedUid ?? picker

  const play = (uid: number, target?: number, pick?: number, stamp?: StampTarget) => {
    const card = battle.hand.find((c) => c.uid === uid)
    const element = handRef.current?.querySelector<HTMLElement>(`[data-uid="${uid}"] .card`)
    if (card && element) {
      const def = cardOf(card)
      playMotion(element, def)
      const foe = target ?? battle.target
      const ink = stampOf(def)?.stamp
      const cut = ink?.op === 'divide' && stamp && stampChoices(battle, uid)?.find((choice) => sameSpot(choice.target, stamp))
      if (cut) sliceNumber(cut.target, cut.from, cut.to)
      else if (ink && stamp) slamStamp(stamp, stampLabel(ink))
      if (stamp?.kind === 'icon') snatchIcon(stamp.unit, stamp.mark)
      for (const effect of def.effects) {
        const loot = effect.kind === 'steal' && !effect.any && lootOf(enemies[foe])
        if (loot) snatchIcon(foe, loot.mark)
        if (effect.kind === 'swapBlock') crossShields(foe)
        if (effect.kind === 'damage' && effect.per === 'relics') hurlRelics(foe)
        if (effect.kind === 'split' && pick !== undefined) {
          const cut = handRef.current?.querySelector<HTMLElement>(`[data-uid="${pick}"] .card`)
          if (cut) tearCard(cut)
        }
      }
      const torn = def.effects.some(({ kind }) => kind === 'split') ? pick : undefined
      // このカードの効果で手札から離れるカードも、行き先の山へ飛ばす
      const next = previewCard(state, uid, target, pick, stamp)
      if (next) {
        const leaving = (pile: CardInstance[]) =>
          battle.hand.flatMap((c) => {
            const other = c.uid !== uid && c.uid !== torn && pile.some((p) => p.uid === c.uid) && handRef.current!.querySelector<HTMLElement>(`[data-uid="${c.uid}"] .card`)
            return other ? [other] : []
          })
        sweepCards(leaving(next.discardPile), 'discard')
        sweepCards(leaving(next.exhaustPile), 'exhaust')
      }
    }
    dispatch({ type: 'PLAY_CARD', uid, target, pick, stamp })
    setPeeking(false)
    setAimed(null)
    setPicking(null)
    setSpot(null)
  }
  /** 攻撃は、まず構えて敵を選ぶ。構えたカードをもう一度押すと、矢印の先の敵に使う */
  const choose = (uid: number, def: CardDef) => {
    if (stampChoices(battle, uid) || pickCandidates(battle, uid)) {
      setAimed(null)
      setPicking(picker === uid ? null : uid)
    } else if (aim?.uid === uid) play(uid, aim.target)
    else if (needsAim(def)) setAimed({ uid, target: battle.target })
    else play(uid)
  }
  const defOf = (uid: number) => {
    const card = battle.hand.find((c) => c.uid === uid)
    return card && cardOf(card)
  }
  // つかんで少し上で放すと使う。敵の上で放せばその敵に、ほかの場所なら、矢印が向いている（今狙っている）敵に
  const { grab, start, cursor } = useCardDrag({
    onStart: (uid) => {
      const def = defOf(uid)
      setPicking(null)
      setAimed(def && needsAim(def) ? { uid, target: battle.target } : null)
    },
    onMove: (next) => {
      setDrag((now) => (now && now.uid === next.uid && now.armed === next.armed && now.over === next.over ? now : next))
      const { over } = next
      if (over !== undefined) setAimed((now) => (now && now.uid === next.uid && now.target !== over ? { ...now, target: over } : now))
    },
    onEnd: ({ uid, armed, over }) => {
      setDrag(null)
      setAimed(null)
      // 引っぱっている間に、使えなくなっていることがある
      if (!armed || locked || !canPlay(battle, uid, gold)) return
      if (stampChoices(battle, uid) || pickCandidates(battle, uid)) setPicking(uid)
      else play(uid, over ?? (aim?.uid === uid ? aim.target : undefined))
    },
  })
  const dragged = drag && defOf(drag.uid)
  useCardFollow(handRef, dragged ? drag.uid : null, !!dragged && needsAim(dragged), start, cursor)

  // 指している（または引っぱっている）カードを使うと、どうなるか
  const pointed = locked ? undefined : battle.hand.find((card) => card.uid === pointedUid)
  const pointedAt = battle.hand.findIndex((card) => card.uid === pointedUid)
  // 手札を選んでいる途中なら、指している手札を選んだときの結果
  const candidate = picker !== null && !!pointed && offers.includes(pointed.uid)
  const after = aimedSpot
    ? previewCard(state, picker!, undefined, undefined, aimedSpot)
    : pointed && (candidate ? previewCard(state, picker, undefined, pointed.uid, cardSpot(pointed.uid)?.target) : previewCard(state, pointed.uid, aim?.target ?? drag?.over))
  const lacking = pointed && !candidate ? Math.max(0, handCard(battle, pointed).cost - battle.energy) : 0
  const lackingStars = pointed && !candidate ? Math.max(0, starPrice(battle, handCard(battle, pointed)) - battle.stars) : 0
  const goldCost = (pointed && !candidate && handCard(battle, pointed).goldCost) || 0
  // 邪魔カードが手札にある間の知らせ
  const compelling = compellingCard(battle)
  const blocker = drawBlocker(battle)
  const notice = picker !== null
    ? `${pickNote(defOf(picker)!)}（ほかの場所を押すとやめます）`
    : compelling
    ? `先に『${cardOf(compelling).name}』を使わないと、ほかのカードを使えません`
    : blocker && `『${cardOf(blocker).name}』がある間は、効果でカードを引けません`
  const energyChange = after ? after.energy - battle.energy : 0

  return (
    <>
    {hurt && (
      <div
        key={popups[0].id}
        aria-hidden
        className="hurt-vignette"
        style={{ '--start': `${hurt.start}ms`, '--length': `${hurt.length}ms` } as CSSProperties}
      />
    )}
    {reapTimes(popups).map((at) => (
      <div key={`${popups[0].id}-${at}`} aria-hidden className="reap-veil" style={{ '--start': `${at}ms` } as CSSProperties} />
    ))}
    {wokeAt !== null && <div key={`awaken-${popups[0].id}`} aria-hidden className="awaken-veil" style={{ '--start': `${wokeAt}ms` } as CSSProperties} />}
    {unleashed && <SoulCutIn key={`soul-${popups[0].id}`} />}
    {aim && <AimArrow uid={aim.uid} target={aim.target} />}
    {spots && !drag && (
      <StampSpots
        choices={spots.filter(({ target }) => !(target.kind === 'card' && target.part === 'number' && cardSpot(target.uid)))}
        onPoint={setSpot}
        onPick={(target) => play(picker!, undefined, undefined, target)}
      />
    )}
    <main
      data-role={state.run.role}
      data-soul={unleashed || undefined}
      data-aiming={aiming || undefined}
      data-dragging={!!drag || undefined}
      className={`battle sea flex min-h-dvh flex-col overflow-x-clip ${fallen ? `falling-${realmHere(state.run).world}` : ''}`}
      style={{ '--at': `${fallStart(popups)}ms` } as CSSProperties}
    >
      <TopBar run={state.run} activations={battle.activations.map((a) => ({ ...a, at: hitAt(popups, a.at) }))} hp={player.hp} goldCost={goldCost} />

      {/* 左に自分、右に敵 */}
      <section
        aria-label="戦いの場"
        className={`battle-stage ${enemies.length > 1 ? 'battle-stage-crowded' : ''} ${drag?.armed ? 'battle-stage-drop' : ''}`}
      >
        <BattleGround run={state.run} />
        <div role="group" aria-label="プレイヤー" className="battle-unit battle-player">
          <div className="unit-art player-art" data-unit="player">
            {awakened && <span aria-hidden className="awaken-aura" style={{ '--awake': `${wokeAt ?? 0}ms` } as CSSProperties} />}
            <div ref={playerRef} data-pose="idle">
              <HeroArt facingFoes role={state.run.role} className={`idle-breathe w-full overflow-visible transition duration-700 ${player.hp <= 0 ? 'brightness-25 grayscale' : ''}`} />
            </div>
            <Devices powers={battle.powers} shots={!playerTurn || finished ? popups : []} />
            <Traps traps={battle.traps} />
            {battle.arm && <GhostArm arm={battle.arm} after={after?.arm} popups={popups} />}
            <HitEffects popups={popups} unit="player" />
            {soul && !fallen && (
              <SoulGauge
                soul={state.run.soul}
                def={soul}
                ready={!locked && canUnleash(state)}
                onUnleash={() => {
                  setAimed(null)
                  setPicking(null)
                  dispatch({ type: 'UNLEASH_SOUL' })
                }}
              />
            )}
          </div>
          <UnitStatus name={ROLES[state.run.role].name} unit={player} after={after?.player} lasting={worldRules(state.run).lastingStatus} powers={battle.powers} />
        </div>

        <div role="group" aria-label="敵" className="battle-foes">
          <div className="battle-foes-row" data-count={enemies.length}>
            {enemies.map((_, index) => (
              <EnemyUnit
                key={index}
                aiming={aiming}
                aimed={aim?.target === index}
                onAim={() => aim && setAimed({ ...aim, target: index })}
                onStrike={() => aim && play(aim.uid, index)}
                battle={battle}
                index={index}
                after={after?.enemies[index]}
                finished={finished}

                onTarget={() => dispatch({ type: 'SET_TARGET', target: index })}

              />
            ))}
          </div>
          <WideSlashes popups={popups} />
          {(enemies.length > 1 || aiming || drag) && playerTurn && !finished && (
            <p className="target-hint crisp text-center text-xs leading-4 text-foam">
              {drag ? (drag.armed ? 'ここで放すと使います' : '少し上へ引いて放すと使えます') : aiming ? '敵をクリックで使います。ほかの場所を押すとやめます' : '敵をクリックすると、狙いを変えられます'}
            </p>
          )}
        </div>
      </section>

      <div className="battle-bottom">
        <div className="battle-energy">
        <div
          role="img"
          aria-label={`残りエナジー ${battle.energy} / ${maxEnergy(state.run)}`}
          title="残りエナジー。カードの上の玉の数字の分だけ使う"
          className={`energy-orb ${battle.energy > 0 ? '' : 'energy-orb-empty'}`}
          style={{ '--rest': `${Math.min(1, (after ?? battle).energy / maxEnergy(state.run)) * 100}%` } as CSSProperties}
        >
          {(energyChange !== 0 || lacking > 0) && (
            <span className={`preview-tag energy-change ${energyChange > 0 ? 'preview-gain' : ''}`}>
              {lacking > 0 ? `あと${lacking}不足` : energyChange > 0 ? `+${energyChange}` : `−${-energyChange}`}
            </span>
          )}
          <span className="crisp flex flex-col items-center leading-none font-black whitespace-nowrap tabular-nums">
            <span className="energy-label">エナジー</span>
            <span className="energy-value">
              {battle.energy}
              {energyChange === 0 ? (
                <small>/{maxEnergy(state.run)}</small>
              ) : (
                <>
                  <small>→</small>
                  <span className="text-[#fff3a6]">{after!.energy}</span>
                </>
              )}
            </span>
          </span>
        </div>
        {ROLES[state.run.role].usesStars && (
          <StarOrb stars={battle.stars} after={(after ?? battle).stars} lacking={lackingStars} popups={popups} />
        )}
        </div>
        <div className="battle-draw">
          <Pile name="山札" id="draw" count={battle.drawPile.length} />
        </div>

        {/* 指で遊ぶ幅では手札が横に動くので、その外に置く */}
        {notice && playerTurn && !finished && (pointedUid === null || picker !== null) && (
          <p role="status" className="hand-notice">
            {notice}
          </p>
        )}
        <section aria-label="手札" className="battle-hand">
          <div ref={handRef} className="hand-fan" style={{ '--gaps': Math.max(1, battle.hand.length - 1) } as CSSProperties}>
            {battle.hand.map((card, i) => {
              // 構えている間は、矢印の先の敵に使ったときの内容にする
              const target = aim?.uid === card.uid ? aim.target : battle.target
              const def = handCard({ ...battle, target }, card)
              const playable = canPlay(battle, card.uid, gold)
              /** 使い切りにする1枚として選べる */
              const offered = offers.includes(card.uid)
              const stamped = cardSpot(card.uid)
              return (
                <div
                  key={card.uid}
                  data-uid={card.uid}
                  data-made={card.made || undefined}
                  data-raised={card.uid === pointedUid || undefined}
                  data-picker={card.uid === picker || undefined}
                  data-offered={offered || undefined}
                  data-held={card.uid === aim?.uid || undefined}
                  data-armed={(drag?.armed && card.uid === drag.uid) || undefined}
                  className="hand-card"
                  style={{ ...fanStyle(i, battle.hand.length), '--away': awayFrom(pointedAt, i) } as CSSProperties}
                >
                  <Card
                    card={def}
                    ctx={{ self: player, foe: enemies[target], cardsThisTurn: battle.cardsThisTurn, forge: battle.forge, arm: battle.arm?.hp }}
                    disabled={!offered && (locked || !playable)}
                    synergy={!offered && playable && shines(battle, def)}
                    whetted={whetAt >= 0 && def.honed ? hitAt(popups, whetAt) : undefined}
                    short={!finished && !offered && def.cost > battle.energy}
                    starShort={!finished && !offered && starPrice(battle, def) > battle.stars}
                    goldShort={!finished && !offered && (def.goldCost ?? 0) > gold}
                    discounted={def.cost < cardOf(card).cost}
                    raised={def.cost > cardOf(card).cost}
                    boost={offered ? (stamped ? `${stamped.from}→${stamped.to}` : pickOutcome(cardOf(battle.hand.find(({ uid }) => uid === picker)!), def)) : (def.lit && def.synergy?.cost !== undefined ? (def.synergy.when.kind === 'loneAttack' ? 'ひとりぼっち！' : 'ペア！') : '') || boostText(chainBonus(battle, card) + (def.forged ? battle.forge : 0) + armBonus(battle, def), hotRate(battle, card), willEcho(battle, def))}
                    onClick={() => (offered ? (stamped ? play(picker!, undefined, undefined, stamped.target) : play(picker!, undefined, card.uid)) : choose(card.uid, def))}
                    pointed={!aiming && !drag && card.uid === hoveredUid}
                    onPreview={(active) => setFocusedUid((now) => (active ? card.uid : now === card.uid ? null : now))}
                    onGrab={offered ? undefined : (event) => grab(event, card.uid)}
                  />
                </div>
              )
            })}
          </div>
        </section>

        <div className="battle-corner">
          <div className="battle-turn">
            <div className="crisp mb-1 text-sm leading-5 font-bold text-white">{battle.turn}ターン目</div>
            <button
              disabled={!playerTurn || locked}
              onClick={() => {
                setAimed(null)
                setPicking(null)
                sweepCards([...handRef.current!.querySelectorAll<HTMLElement>('.card')], 'discard')
                dispatch({ type: 'END_TURN' })
              }}
              className="end-turn"
            >
              {playerTurn ? 'ターン終了' : '敵のターン'}
            </button>
            {counting && playerTurn && (
              <div className="crisp mt-1 text-xs font-bold text-lamp">
                {battle.cardsThisTurn}枚使用・あと{counting.everyCards! - (battle.cardsThisTurn % counting.everyCards!)}枚で発動
              </div>
            )}
            {cardsToWake > 0 && playerTurn && !finished && (
              <div className="crisp mt-1 text-xs font-bold text-[#8dffa6]">あと{cardsToWake}枚で ヒーロー覚醒</div>
            )}
            {bonusIn !== null && (
              <div className="crisp mt-1 text-xs font-bold text-curse">{bonusIn === 0 ? 'エナジー+1のターン' : `あと${bonusIn}ターンで エナジー+1`}</div>
            )}
          </div>
          <div className="battle-used">
            <Pile name="捨て札" id="discard" count={battle.discardPile.length} />
            {/* レリックを手放していても、紛れ込んだものは見られる */}
            {retrieves || battle.exhaustPile.some(({ fake }) => fake) ? (
              <RetrievePile battle={battle} ready={canRescue} onOpen={() => setRetrieving(true)} />
            ) : (
              <Pile name="使い切り" id="exhaust" count={battle.exhaustPile.length} />
            )}
          </div>
        </div>
      </div>
      <TouchTerms cards={battle.hand.map(cardOf)} />
      {scrying && peeking && (
        <button type="button" onClick={() => setPeeking(false)} className="scry-return">
          占いに戻る
        </button>
      )}
      {scrying && !peeking && (
        <ScryModal
          battle={battle}
          onDone={(uids) => dispatch({ type: 'SCRY', uids })}
          onClose={() => setPeeking(true)}
        />
      )}
      {retrieving && (
        <RetrieveModal
          battle={battle}
          able={retrieves}
          ready={canRescue}
          onPick={(uid) => {
            setRetrieving(false)
            dispatch({ type: 'RETRIEVE_CARD', uid })
          }}
          onClose={() => setRetrieving(false)}
        />
      )}
    </main>
    </>
  )
}
