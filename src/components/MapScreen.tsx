import { type Dispatch, useEffect, useRef, useState } from 'react'
import { ENCOUNTERS } from '../data/enemies'
import { NODE_ORDER, themeOf } from '../data/themes'
import { ACT_LAYERS, actOf, LANES } from '../data/voyage'
import { actsOf, layersOf, realmOf, WORLDS } from '../data/worlds'
import { sfx } from '../fx/sound'
import { ASCEND_MS, reducedMotion } from '../fx/timing'
import { summarizeDeck } from '../game/deck'
import { currentNode, enemyTier, mapAct, reachableNodes } from '../game/map'
import type { Action, BaseWorld, MapNode, RunState, WorldType } from '../game/types'
import { ActTitle } from './ActTitle'
import { CompassArt, NodeArt } from './Art'
import { ClimbScenery } from './FantasyScenery'
import { SkyWarp } from './SkyWarp'
import { TopBar } from './TopBar'
import { WorldEmblem } from './World'

const ROW = 104
const TOP = 140
const HEIGHT = TOP + ROW * ACT_LAYERS

/** 海図の描き方。world は模様のもとになる世界で、up なら下から上へ登る */
interface Drawing {
  world: BaseWorld
  up: boolean
}

/** 層の高さ（px）。海図には1つの幕だけを広げる。登る世界では、最初の層が一番下になる */
const rowY = (layer: number, up: boolean) => {
  const row = layer % ACT_LAYERS
  return TOP + ROW * (up ? ACT_LAYERS - 1 - row : row)
}

/** 手描きの海図らしく、マスを格子から少しずらす。x は幅に対する%、y はpx */
function position({ id, layer, lane, type }: MapNode, up: boolean) {
  const y = rowY(layer, up)
  if (type === 'boss') return { x: 50, y }
  const jitter = (n: number) => ((id * n) % 11) - 5
  return { x: 14 + (72 / (LANES - 1)) * lane + jitter(37), y: y + jitter(53) * 2 }
}

/** マスとマスを結ぶ線。迷宮の通路だけはまっすぐに引く */
function routeLine(from: MapNode, to: MapNode, { world, up }: Drawing) {
  const a = position(from, up)
  const b = position(to, up)
  if (world === 'dungeon') return `M${a.x} ${a.y}L${b.x} ${b.y}`
  const bend = b.y > a.y ? 45 : -45
  return `M${a.x} ${a.y}C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`
}

/** 迷宮の通路や空への道。先に縁をすべて描いてから床を重ねて、交わる所をつなげる */
function Trails({ run, shown, drawing }: { run: RunState; shown: MapNode[]; drawing: Drawing }) {
  const { nodes } = run.map
  const lines = shown.flatMap((from) => from.next.map((to) => routeLine(from, nodes[to], drawing))).join('')
  return (
    <>
      <path d={lines} vectorEffect="non-scaling-stroke" className="trail-edge" />
      <path d={lines} vectorEffect="non-scaling-stroke" className="trail-floor" />
    </>
  )
}

function Routes({ run, shown, reachable, drawing }: { run: RunState; shown: MapNode[]; reachable: number[]; drawing: Drawing }) {
  const { nodes } = run.map
  // 第2幕からは背景が暗い海になるので、線を明るくする
  const deep = mapAct(run) > 0
  // ボスから次の幕へは、海図が替わるので線を引かない
  const starts = shown.filter(({ type }) => type !== 'boss')
  const here = run.path.at(-1)
  const hasTrails = drawing.world !== 'ocean'
  return (
    <svg
      viewBox={`0 0 100 ${HEIGHT}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
      fill="none"
      aria-hidden
    >
      {hasTrails && <Trails run={run} shown={starts} drawing={drawing} />}
      {starts.flatMap((from) =>
        from.next.map((toId) => {
          const step = run.path.indexOf(from.id)
          const traveled = step >= 0 && run.path[step + 1] === toId
          const open = from.id === here && reachable.includes(toId)
          // 道が別に描かれている世界では、通った道と進める道だけに印を付ける
          if (hasTrails && !traveled && !open) return null
          return (
            <path
              key={`${from.id}-${toId}`}
              d={routeLine(from, nodes[toId], drawing)}
              vectorEffect="non-scaling-stroke"
              className={traveled ? 'route route-traveled' : open ? 'route route-open' : deep ? 'route route-deep' : 'route'}
            />
          )
        }),
      )}
    </svg>
  )
}

const strength = (layer: number, worldType: WorldType) => {
  const { hp, attack } = enemyTier(layer, worldType)
  const gain = (name: string, rate: number) => (rate > 1 ? [`${name}+${Math.round((rate - 1) * 100)}%`] : [])
  return [...gain('HP', hp), ...gain('攻撃', attack)].join('・')
}

/** その層から敵が強くなるときの知らせ */
function tierNote(layer: number, worldType: WorldType): string | null {
  const { from } = enemyTier(layer, worldType)
  // 幕の最初の層の強さは、見出しに書く
  return layer % ACT_LAYERS === 0 || from !== layer ? null : `この先の敵 ${strength(layer, worldType)}`
}

export function MapScreen({ run, dispatch }: { run: RunState; dispatch: Dispatch<Action> }) {
  const reachable = reachableNodes(run)
  const here = currentNode(run)
  const act = mapAct(run)
  const theme = themeOf(run.worldType, act)
  const { climb, bossWarp } = theme
  const { world, look } = realmOf(run.worldType, act)
  const up = !!climb && !climb.down
  const drawing: Drawing = { world, up }
  const first = act * ACT_LAYERS
  const shown = run.map.nodes.filter(({ layer }) => actOf(layer) === act)
  /** 幕に入ったばかりで、まだ最初のマスを選んでいない */
  const arriving = !here || actOf(here.layer) !== act
  const [announced] = useState(arriving)
  const focusLayer = here && !arriving ? here.layer - first : 0

  // 次に選ぶマスが見える位置まで海図を送る
  const chart = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const top = chart.current!.getBoundingClientRect().top + window.scrollY
    if (!up) {
      window.scrollTo({ top: focusLayer === 0 ? 0 : top + TOP + ROW * focusLayer - window.innerHeight * 0.35 })
      return
    }
    // 1つ下の層から、今いる層までせり上がる
    const view = (layer: number) => top + rowY(layer, true) - window.innerHeight * 0.65
    window.scrollTo({ top: view(Math.max(0, focusLayer - 1)) })
    if (focusLayer > 0) window.scrollTo({ top: view(focusLayer), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [focusLayer, up])

  // 神殿へは、光に包まれてから移る
  const [warpingTo, setWarpingTo] = useState<number | null>(null)
  useEffect(() => {
    if (warpingTo === null) return
    const timer = setTimeout(() => dispatch({ type: 'TRAVEL', nodeId: warpingTo }), ASCEND_MS)
    return () => clearTimeout(timer)
  }, [warpingTo, dispatch])
  const travel = (node: MapNode) => {
    if (warpingTo !== null) return
    if (node.layer !== layersOf(run.worldType) - 1 || !bossWarp) return dispatch({ type: 'TRAVEL', nodeId: node.id })
    setWarpingTo(node.id)
    sfx.ascend()
  }

  const heading = (
    <div className={`scene-caption mb-4 text-center ${up ? 'mt-6' : ''}`}>
      <p className="text-sm font-bold text-lamp">
        第{act + 1}幕 / 全{actsOf(run.worldType)}幕
      </p>
      <h1 className="font-display text-3xl font-bold">{theme.acts[act].name}</h1>
      <p className="mt-2 text-sm text-mist">{here ? theme.map.next : theme.map.start}</p>
      {act > 0 && <p className="mt-1 text-sm font-bold text-coral">この幕の敵は {strength(first, run.worldType)}</p>}
    </div>
  )

  return (
    <main className="min-h-dvh bg-abyss">
      <TopBar run={run} />
      <div className="mx-auto max-w-2xl px-3 pt-5 pb-16">
        {/* 登る世界では下から始まるので、見出しも地図の下に置く */}
        {!up && heading}

        <div ref={chart} data-act={look} className="chart relative" style={{ height: HEIGHT }}>
          {climb && <ClimbScenery act={look} />}
          {world === 'ocean' ? (
            <CompassArt className="absolute top-5 right-5 size-20 opacity-70" />
          ) : (
            <WorldEmblem id={run.worldType} className="chart-emblem absolute top-6 right-6 size-16 text-lamp opacity-60" />
          )}
          {Array.from({ length: ACT_LAYERS }, (_, row) => first + row).map((layer) => (
            <div
              key={layer}
              aria-hidden
              className={`depth-mark absolute inset-x-3 border-t border-dashed text-[11px] ${
                look === 0 && world === 'ocean' ? 'border-[#5b3d1f]/25 text-[#5b3d1f]' : 'border-foam/20 text-foam/80'
              }`}
              style={{ top: rowY(layer, up) + 46 }}
            >
              {theme.depth(layer)}
              {/* 線は、登る地図では層のすぐ手前に、下る地図では層のすぐ先にある */}
              {layer < first + ACT_LAYERS - 1 && tierNote(up ? layer : layer + 1, run.worldType) && (
                <span className="tier-note">{tierNote(up ? layer : layer + 1, run.worldType)}</span>
              )}
            </div>
          ))}
          <Routes run={run} shown={shown} reachable={reachable} drawing={drawing} />
          {shown.map((node) => {
            const { x, y } = position(node, up)
            const open = reachable.includes(node.id)
            const visited = run.path.includes(node.id)
            const { description } = theme.nodes[node.type]
            const boss = node.type === 'boss' ? ENCOUNTERS[run.map.bosses[act]].name : ''
            const name = boss ? theme.acts[act].boss : theme.nodes[node.type].name
            return (
              <button
                key={node.id}
                disabled={!open}
                onClick={() => travel(node)}
                aria-label={`${theme.area(node.layer)} ${name} ${boss}`.trim()}
                aria-current={node.id === here?.id ? 'location' : undefined}
                title={`${boss || name}：${description}`}
                className={`map-node node-${node.type} ${open ? 'node-open' : ''} ${visited ? 'node-visited' : ''}`}
                style={{ left: `${x}%`, top: y }}
              >
                <NodeArt type={node.type} world={world} className="size-full" />
                {boss && (
                  <span
                    className={`boss-label absolute font-display text-sm font-bold whitespace-nowrap text-foam ${up ? 'boss-label-up' : 'boss-label-down'}`}
                  >
                    <span className="block text-xs text-lamp">{name}</span>
                    {boss}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {up && heading}
        <div className="scene-caption mt-6">
        <ul className="grid gap-x-6 gap-y-2 text-sm text-mist sm:grid-cols-2">
          {NODE_ORDER.map((type) => (
            <li key={type} className="flex items-center gap-2">
              <NodeArt type={type} world={world} className="size-6 shrink-0 text-lamp" />
              <span>
                <b className="text-foam">{theme.nodes[type].name}</b>　{theme.nodes[type].description}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-7 text-mist">
          デッキ（{run.deck.length}枚）：{summarizeDeck(run.deck)}
        </p>
        </div>
      </div>
      {announced && <ActTitle act={act} worldType={run.worldType} />}
      {bossWarp && warpingTo !== null && <SkyWarp phase="in" text={bossWarp} dark={!!WORLDS[run.worldType].route} />}
    </main>
  )
}
