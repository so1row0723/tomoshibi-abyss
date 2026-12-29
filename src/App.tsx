import { useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { BattleScreen } from './components/BattleScreen'
import { BlessingScreen } from './components/BlessingScreen'
import { ChestScreen } from './components/ChestScreen'
import { Crown } from './components/Crown'
import { DungeonTorches } from './components/DungeonTorches'
import { EventScreen } from './components/EventScreen'
import { FallScene } from './components/FallScene'
import { SkyBackdrop } from './components/FantasyScenery'
import { HomeScreen } from './components/HomeScreen'
import { MapScreen } from './components/MapScreen'
import { MessageScreen } from './components/MessageScreen'
import { MuteButton } from './components/MuteButton'
import { PurgatoryVeil } from './components/PurgatoryVeil'
import { RestScreen } from './components/RestScreen'
import { RewardScreen } from './components/RewardScreen'
import { SecretCutIn } from './components/SecretCutIn'
import { SeaBackdrop } from './components/SeaBackdrop'
import { ShopScreen } from './components/ShopScreen'
import { SkyWarp } from './components/SkyWarp'
import { TitleScreen } from './components/TitleScreen'
import { TreasureScreen } from './components/TreasureScreen'
import { WastelandBackdrop } from './components/WastelandScenery'
import { WorldMedal } from './components/WorldMedal'
import { ENCOUNTERS } from './data/enemies'
import { ROLES } from './data/roles'
import { themeOf } from './data/themes'
import { ACT_LAYERS } from './data/voyage'
import { layersOf, realmOf, WORLD_LIST, WORLDS } from './data/worlds'
import { enemyDelay, fallStart, outcomeDelay } from './fx/impact'
import { sfx } from './fx/sound'
import { useSounds } from './fx/useSounds'
import { initialState, reducer } from './game/engine'
import { actHere, currentNode, mapAct } from './game/map'
import { clearedRoles, clearKey, clearProgress } from './game/records'
import { DEFAULT_SETUP } from './game/setup'
import type { Phase } from './game/types'
import { clearScores } from './minigames/scores'
import { useRecords } from './useRecords'

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { run, battle } = state
  const { records, unlock, callGhostShip, reset } = useRecords(state)
  /** 乱入の演出を見せ終えた隠し役職 */
  const [greeted, setGreeted] = useState(records.unlocked)
  /** 家で選んでいる役職・性格・行き先。航海が終わっても覚えておく */
  const [setup, setSetup] = useState(DEFAULT_SETUP)
  const enemyActing = state.phase === 'battle' && battle?.active === 'enemy'

  const enemyWait = enemyActing ? enemyDelay(battle!.popups) : 0
  // ターン終了から少し間を置いて敵が動く
  useEffect(() => {
    if (!enemyActing) return
    const timer = setTimeout(() => dispatch({ type: 'ENEMY_ACT' }), enemyWait)
    return () => clearTimeout(timer)
  }, [enemyActing, enemyWait])

  // 決着したら、とどめや敗北の演出を見せてから結果画面に切り替える。宝箱のカード選びには戦闘がないので、待たない
  const [revealed, setRevealed] = useState(false)
  const decided = !!battle && (state.phase === 'reward' || state.phase === 'encore' || state.phase === 'victory' || state.phase === 'defeat')
  const revealMs = decided ? outcomeDelay(state.phase, battle!.popups) : 0
  useEffect(() => {
    if (!decided) return setRevealed(false)
    const timer = setTimeout(() => setRevealed(true), revealMs)
    return () => clearTimeout(timer)
  }, [decided, revealMs])
  // 隠し役職を解放したら、とどめの演出のあと、結果画面のかわりに乱入の演出を見せる
  const newcomer = records.unlocked.find((id) => ROLES[id]?.secret && !greeted.includes(id))
  const cutIn = state.phase === 'home' || (state.phase === 'victory' && revealed) ? newcomer : undefined
  const shownPhase: Phase = decided && (!revealed || cutIn) ? 'battle' : state.phase
  useSounds(state, shownPhase)

  // 画面が替わったら先頭から見せる（海図は自分で現在地まで送る）
  useEffect(() => {
    if (shownPhase !== 'map') window.scrollTo(0, 0)
  }, [shownPhase])

  const node = currentNode(run)
  const act = shownPhase === 'map' ? mapAct(run) : actHere(run)
  const theme = themeOf(run.worldType, act)
  // 世界を巡る旅では、幕が変わると、ここから先の景色と色がまるごと替わる
  const { world, look } = realmOf(run.worldType, act)
  const { badge, route } = WORLDS[run.worldType]
  const lastFloor = node?.layer === layersOf(run.worldType) - 1
  const finale = run.worldType === 'odyssey' && lastFloor && shownPhase !== 'map'
  // 色と模様は、この印を見て CSS が切り替える（家では大海原に戻る）
  useLayoutEffect(() => {
    Object.assign(document.documentElement.dataset, { world, act: `${look}`, finale: finale ? 'on' : 'off' })
  }, [world, look, finale])
  const stage = theme.climb?.stage(shownPhase === 'map' ? Math.max(node?.layer ?? 0, act * ACT_LAYERS) : (node?.layer ?? 0))

  /** この航海で、ゲートの開いた世界 */
  const opened = WORLD_LIST.find(({ id, secret }) => secret && records.unlocked.includes(id) && !greeted.includes(id))
  const greet = (...ids: string[]) => setGreeted((known) => [...known, ...ids])
  const goHome = () => {
    if (opened) greet(opened.id)
    dispatch({ type: 'GO_HOME' })
  }
  /** 記録をすべて消す。まだ解放していない役職を選んだままにならないよう、選択も戻す */
  const resetAll = () => {
    reset()
    clearScores()
    setGreeted([])
    setSetup(DEFAULT_SETUP)
  }
  const summonShip = () => {
    callGhostShip()
    sfx.summon(0)
  }
  const startRun = () => {
    // 家にいる間に開いたゲートは、もう目にしている
    if (opened) greet(opened.id)
    dispatch({ type: 'START_RUN', seed: Math.floor(Math.random() * 2 ** 31), ...setup })
  }
  const gateNews = opened && (
    <b className="mt-4 block text-coral">
      異世界ゲートの奥で、赤黒い炎が燃え上がった……。
      <br />
      {opened.badge?.mark} 「{opened.name}」に挑めるようになった！
    </b>
  )
  // 泡は、戦闘中は戦っている主人公の、海図の上では航海中のHPに合わせる
  const vitals = shownPhase === 'battle' ? battle!.player : run
  const foe = battle ? ENCOUNTERS[battle.encounterId].name : ''

  const renderScreen = () => {
    switch (shownPhase) {
      case 'title':
        return <TitleScreen onEnter={goHome} jesterClears={records.jesterClearCount} mythic={clearedRoles(records, 'purgatory').length > 0} />
      case 'home':
        return <HomeScreen records={records} setup={setup} onSetup={setSetup} onUnlock={unlock} onReset={resetAll} onTitle={() => dispatch({ type: 'GO_TITLE' })} onGhostShip={summonShip} onDepart={startRun} />
      case 'blessing':
        return <BlessingScreen run={run} blessing={state.blessing!} dispatch={dispatch} />
      case 'treasure':
        return <TreasureScreen theme={theme} relics={state.reward!.relics} dispatch={dispatch} />
      case 'map':
        return <MapScreen run={run} dispatch={dispatch} />
      case 'battle':
        return <BattleScreen key={`${run.path.length}/${battle!.encounterId}`} state={state} dispatch={dispatch} />
      case 'reward':
        return <RewardScreen run={run} reward={state.reward!} encounterId={battle?.encounterId} dispatch={dispatch} />
      case 'rest':
        return <RestScreen run={run} dispatch={dispatch} />
      case 'shop':
        return <ShopScreen run={run} shop={state.shop!} dispatch={dispatch} />
      case 'event':
        return <EventScreen run={run} event={state.event!} dispatch={dispatch} />
      case 'chest':
        return <ChestScreen run={run} chest={state.chest!} dispatch={dispatch} />
      case 'encore':
        return (
          <MessageScreen title="まだ、終わらない" button="立ち向かう" onClick={() => dispatch({ type: 'FACE_ENCORE' })}>
            {foe}が崩れ落ちた、その奥で——
            <br />
            <b className="text-lg text-coral">もう1体の大ボス「{ENCOUNTERS[run.map.encore!].name}」が目を覚ました。</b>
            <br />
            傷を癒やす時間はない。HPは {run.hp} / {run.maxHp} のまま。
          </MessageScreen>
        )
      case 'victory':
        return (
          <MessageScreen title={theme.victory.title} button="家に帰る" onClick={goHome}>
            {theme.victory.text(foe)}
            <br />
            残りHP {run.hp}、カード{run.deck.length}枚、レリック{run.relics.length}個、金貨{run.gold} G。
            {badge && (
              <span className="mt-4 block">
                <span className="badge-earned">
                  <WorldMedal world={run.worldType} />{badge.mark} {badge.name}を獲得！
                </span>
              </span>
            )}
            <span className="mt-4 flex items-center justify-center gap-2 font-bold text-[#ffd34d]">
              <Crown className="shrink-0" />
              <span>
                {records.clears[clearKey(run.role, run.worldType)] === 1 && '初制覇！ '}
                {ROLES[run.role].name}で{WORLDS[run.worldType].name}を制覇（全{clearProgress(records).total}のうち{clearProgress(records).done}）
              </span>
            </span>
            {gateNews}
          </MessageScreen>
        )
      case 'defeat':
        return (
          <MessageScreen title={theme.defeat.title} button="家に帰る" onClick={goHome}>
            {theme.defeat.text(theme.area(currentNode(run)!.layer), foe)}
          </MessageScreen>
        )
    }
  }

  return (
    <>
      {stage && <SkyBackdrop key={stage} stage={stage} />}
      {world === 'wasteland' && <WastelandBackdrop />}
      {world === 'ocean' && (shownPhase === 'battle' || shownPhase === 'map') && (
        <SeaBackdrop hp={vitals.hp} maxHp={vitals.maxHp} />
      )}
      {renderScreen()}
      {theme.bossWarp && lastFloor && shownPhase === 'battle' && <SkyWarp phase="out" text={battle?.encounterId === run.map.encore ? '2体目の大ボスが、立ちはだかる…！' : theme.bossWarp} dark={!!route} />}
      {state.phase === 'defeat' && (
        <FallScene
          key={shownPhase}
          world={world}
          phase={shownPhase === 'battle' ? 'in' : 'out'}
          delay={fallStart(battle!.popups)}
        />
      )}
      {world === 'dungeon' && <DungeonTorches />}
      {run.worldType === 'purgatory' && <PurgatoryVeil />}
      {cutIn && (
        <SecretCutIn
          key={cutIn}
          role={cutIn}
          onDone={() => {
            greet(cutIn)
            goHome()
          }}
        >
          {state.phase === 'victory' && badge && (
            <p className="text-lamp">
              {badge.mark} {badge.name}も獲得！
            </p>
          )}
          {state.phase === 'victory' && gateNews}
        </SecretCutIn>
      )}
      <MuteButton />
    </>
  )
}
