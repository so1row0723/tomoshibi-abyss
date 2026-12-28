import type { ReactNode } from 'react'
import { RELICS } from '../data/relics'
import type { BaseWorld, CardType, NodeType } from '../game/types'

/** 敵以外の絵。すべてSVGで描く（敵は EnemyArt.tsx）。 */

interface ArtProps {
  className?: string
}

const ICONS = {
  attack: <path d="M4 20 16 8M12 4l8-1-1 8zM8 12l4 4" />,
  block: <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z" />,
  buff: <path d="M12 20V5M6 11l6-6 6 6" />,
  debuff: <path d="M12 4v15M6 13l6 6 6-6" />,
  // 状態異常（名前は StatusId と同じ）
  strength: <path d="M5 13 12 6l7 7M5 20l7-7 7 7" />,
  vulnerable: <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6zM13 4l-3 6 4 3-3 7" />,
  weak: <path d="M5 4v7a7 7 0 0 0 14 0V9M19 20v-4M15.500 17.500 19 21l3.500-3.500M9 4v5" />,
  doom: <path d="M6 21V9a6 6 0 0 1 12 0v12M3 21h18M12 8v7M9.500 10.500h5" />,
  poison: <path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM10 13h.01M14 13h.01M10 17h4" />,
  curse: <path d="M12 3a8 8 0 0 0-8 8c0 3 1.500 5 4 6v3h8v-3c2.500-1 4-3 4-6a8 8 0 0 0-8-8zM9 11h.01M15 11h.01M12 14v1" />,
  ruin: (
    <>
      <path fill="currentColor" d="M12 3c-5 0-8.500 3.500-8.500 8 0 2.700 1.200 4.500 3.500 5.800V20.500h10v-3.700c2.300-1.300 3.500-3.100 3.500-5.800 0-4.500-3.500-8-8.500-8z" />
      <path fill="#14051f" stroke="#14051f" strokeWidth="1.500" d="M7 10l3.200 1.200-.4 2.300-2.600-.4zM17 10l-3.200 1.200.4 2.300 2.600-.4zM12 14.500l-.8 1.500h1.600zM10 18.500v2M14 18.500v2" />
    </>
  ),
  // 航海中の操作
  deck: <path d="M8 3h12v14H8zM4 7v14h12M12 8h4" />,
  coin: <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v10M9 9h6M9 15h6" />,
  repair: <path d="m3 21 10-10M13 11l-3-3 5-5 6 6-5 5zM4 5h4M6 3v4M18 17h3" />,
  hone: <path d="M4 20 18 4l2 6L8 20zM3 14l3 1M15 20h6M18 17v6" />,
  discard: <path d="M3 17q3-3 6 0t6 0 6 0M3 21q3-3 6 0t6 0 6 0M9 3h7v9l-7-1zM12 5v3" />,
}

/** レリックの絵。キーは data/relics.ts の id */
const RELIC_ART: Record<string, ReactNode> = {
  'old-lantern': <path d="M11 8a5 5 0 0 1 10 0M9 11h14v14H9zM7 28h18M16 14c3 3 3 7 0 8-3-1-3-5 0-8z" />,
  'pirate-compass': (
    <path d="M27 18a11 11 0 1 1-22 0 11 11 0 0 1 22 0M16 7V3M13 3h6M20 12l-2 8-6 4 2-8zM16 18h.01M8 18h1M23 18h1M16 26v-1" />
  ),
  'whalebone-flute': <path d="M5 24 24 5l4 4L9 28zM13 19h.01M17 15h.01M21 11h.01M5 24l-1 5 5-1" />,
  'salted-chart': <path d="m4 8 8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19M7 15l2 2m0-2-2 2M23 12l2 2m0-2-2 2" />,
  'tide-bottle': <path d="M13 4h6M14 4v7l-6 5v12h16V16l-6-5V4M8 20q4-3 8 0t8 0" />,
  'spiral-shell': <path d="M27 24c3-10-3-19-12-19S2 13 5 20s13 8 16 2-3-11-8-9-3 8 1 7M5 27h23" />,
  'rusty-chain': <path d="M12 12 8 16a5 5 0 0 0 7 7l3-3M20 20l4-4a5 5 0 0 0-7-7l-3 3M12 19l8-7" />,
  'urchin-buckle': (
    <path d="M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0M16 10V3M16 29v-7M10 16H3M29 16h-7M12 12 7 7M25 25l-5-5M12 20l-5 5M25 7l-5 5" />
  ),
  'sea-snake-fang': <path d="M8 5q8-3 16 0c0 10-4 18-9 23-1-7-6-13-7-23zM12 10q4 2 8 0M25 22c2 3 2 5 0 6-2-1-2-3 0-6z" />,
  'cracked-lens': <path d="M27 14a11 11 0 1 1-22 0 11 11 0 0 1 22 0M16 3l-3 8 6 3-4 11M10 29h12" />,
  'obsidian-ring': <path d="M26 20a10 10 0 1 1-20 0 10 10 0 0 1 20 0M22 20a6 6 0 1 1-12 0 6 6 0 0 1 12 0M16 10l-5-4 2-3h6l2 3zM11 6h10" />,
  'storm-bell': <path d="M16 3v3M7 22c3-3 2-14 9-16 7 2 6 13 9 16zM13 22a3 3 0 0 0 6 0M17 10l-3 5h4l-3 5M3 12q2 3 0 6M29 12q-2 3 0 6M6 29h20" />,
  'twin-hourglass': <path d="M3 5h12M3 27h12M4 5c0 6 5 7 5 11s-5 5-5 11M14 5c0 6-5 7-5 11s5 5 5 11M17 5h12M17 27h12M18 5c0 6 5 7 5 11s-5 5-5 11M28 5c0 6-5 7-5 11s5 5 5 11M7 25h4M21 25h4" />,
  'star-crown': <path d="M5 24 3 12l7 5 6-10 6 10 7-5-2 12zM5 28h22M16 17l1 2.500 2.500.5-2 1.500.5 2.500-2-1.500-2 1.500.5-2.500-2-1.500 2.500-.5zM16 4V3M3 9V8M29 9V8" />,
  'pearl-of-dawn': <path d="M21 15a5 5 0 1 1-10 0 5 5 0 0 1 10 0M4 18q12 14 24 0M4 18q3 10 12 10t12-10M16 6V3M7 9 5 7M25 9l2-2" />,
}

/** 絵のないレリックに使う、宝石の形 */
const PLAIN_RELIC = 'M10 5h12l6 8-12 15L4 13zM4 13h24M10 5l3 8 3 15 3-15 3-8'

/** 32×32の枠に、線だけで描く絵 */
export function LineArt({ path, children, className }: ArtProps & { path?: string; children?: ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {path ? <path d={path} /> : children}
    </svg>
  )
}

export function RelicArt({ id, className }: ArtProps & { id: string }) {
  return (
    <LineArt path={RELICS[id].art} className={className}>
      {RELIC_ART[id] ?? <path d={PLAIN_RELIC} />}
    </LineArt>
  )
}

export function Icon({ name, className }: ArtProps & { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name]}
    </svg>
  )
}

const CARD_ART: Record<CardType, ReactNode> = {
  // 銛と水しぶき
  attack: (
    <>
      <path d="M10 42 46 12M38 9l14-3-5 13M44 22l-8-9" />
      <path d="M52 32q5 3 4 8M60 24q7 4 6 12M18 14q-5 1-7 6" opacity=".5" />
    </>
  ),
  // 巻き貝
  skill: (
    <>
      <path d="M62 38c4-18-8-31-24-30S14 22 16 33s14 16 23 11 9-17 0-19-13 8-7 11" />
      <path d="M16 38h52" opacity=".5" />
    </>
  ),
  // 錨の鎖につながれた髑髏
  curse: (
    <>
      <path d="M40 6a15 14 0 0 0-15 14c0 6 3 9 6 11v7h18v-7c3-2 6-5 6-11A15 14 0 0 0 40 6zM37 38v-5M43 38v-5" />
      <path d="M34 19a3 3 0 1 0 .1 0M46 19a3 3 0 1 0 .1 0M4 30q8-6 14 0t10 0M76 30q-8-6-14 0t-10 0" opacity=".6" />
    </>
  ),
  // 絡みつく糸
  snare: (
    <>
      <path d="M14 8c20 2 34 12 30 24s-20 8-16-2 24-12 38 4M66 8C46 10 32 20 36 32" />
      <path d="M8 24q10 4 14 16M72 24q-10 4-14 16M40 4v8M40 40v6" opacity=".5" />
    </>
  ),
  // 炎
  power: (
    <>
      <path d="M40 5c12 12 17 18 17 27a17 13 0 0 1-34 0c0-6 4-10 8-14 1 5 3 7 5 7 5-5 5-12 4-20z" />
      <path d="M40 30c4 4 5 6 5 9a5 5 0 0 1-10 0c0-3 1-5 5-9z" opacity=".6" />
    </>
  ),
}

export function CardArt({ type, className }: ArtProps & { type: CardType }) {
  return (
    <svg
      viewBox="0 0 80 50"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {CARD_ART[type]}
    </svg>
  )
}

/** 主人公の角灯 */
export function LanternArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 80 110" className={className} aria-hidden>
      <circle cx="40" cy="62" r="38" fill="#f5b54a" opacity=".16" />
      <path d="M24 28a16 18 0 0 1 32 0" fill="none" stroke="#93b3b5" strokeWidth="4" />
      <path d="M22 38 30 27h20l8 11z" fill="#1c4a59" />
      <rect x="22" y="38" width="36" height="48" rx="3" fill="#0a2530" stroke="#93b3b5" strokeWidth="3" />
      <path d="M40 46c8 10 11 15 11 21a11 11 0 0 1-22 0c0-6 3-11 11-21z" fill="#f5b54a" />
      <path d="M40 60c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z" fill="#fff3d1" />
      <rect x="17" y="86" width="46" height="9" rx="3" fill="#1c4a59" />
    </svg>
  )
}

/** 未知の遭遇と宝箱は、どの世界でもすぐ見分けられるように、同じ絵にする */
const SHARED_NODES = {
  event: <path d="M15 17c0-7 4-11 10-11s10 4 10 10c0 7-10 8-10 16M25 41h.01M7 25l1.500 3.500L12 30l-3.500 1.500L7 35l-1.500-3.500L2 30l3.500-1.500zM42 29v6M39 32h6" />,
  chest: <path d="M6 22h36v19H6zM6 22c0-9 4-14 10-14h16c6 0 10 5 10 14M14 8.500V41M34 8.500V41M20 18h8v10h-8zM24 22v2" />,
}

/** 海図のマスの絵 */
const OCEAN_NODES: Record<NodeType, ReactNode> = {
  ...SHARED_NODES,
  // 交差した銛
  battle: <path d="M8 40 38 10M38 10l-9 1M38 10l-1 9M40 40 10 10M10 10l9 1M10 10l1 9M8 34l6 6M40 34l-6 6" />,
  // 角のある海竜の顔
  elite: (
    <path d="M14 18C8 16 6 10 8 5c4 5 8 6 12 7h8c4-1 8-2 12-7 2 5 0 11-6 13 2 10-2 20-10 25-8-5-12-15-10-25zM18 22l5 3M30 22l-5 3M19 33l3-2 2 3 2-3 3 2" />
  ),
  // ヤシの島
  rest: (
    <path d="M6 38q18-10 36 0M4 43q5-3 10 0t10 0 10 0 10 0M25 33c2-8 1-13-2-19M23 14c-5-6-11-5-14 0 5-1 9 0 14 0zM23 14c1-7 7-10 13-7-4 2-8 4-13 7zM23 14c6-2 11 1 12 7-4-3-8-5-12-7z" />
  ),
  // 金貨の詰まった袋（宝箱と見分けやすい形にする）
  shop: <path d="M18 14h12M19 14C10 20 6 28 6 34c0 6 6 9 18 9s18-3 18-9c0-6-4-14-13-20M18 14l-4-8 6 3 4-4 4 4 6-3-4 8M31 30a7 7 0 1 1-14 0 7 7 0 0 1 14 0M24 27v6" />,
  // 王冠と、その下の波
  boss: <path d="M8 32 5 13l10 8 9-14 9 14 10-8-3 19zM8 37h32M5 43q5-3 10 0t9 0 10 0 9 0" />,
}

/** 迷宮図の部屋の絵 */
const DUNGEON_NODES: Record<NodeType, ReactNode> = {
  ...SHARED_NODES,
  // 交差した剣
  battle: <path d="M8 8 34 34M40 8 14 34M29 39l10-10M9 29l10 10M35 35l6 6M13 35l-6 6" />,
  // 角の生えた兜
  elite: (
    <path d="M12 22a12 12 0 0 1 24 0v16l-8 4V31h-8v11l-8-4zM12 20C6 18 4 12 5 6c3 5 6 7 10 8M36 20c6-2 8-8 7-14-3 5-6 7-10 8M24 10v14M16 25h4M28 25h4" />
  ),
  // 焚き火
  rest: <path d="M24 5c8 8 11 13 11 19a11 11 0 0 1-22 0c0-4 2-7 5-10 1 3 2 5 4 5 3-4 3-9 2-14zM8 43l32-7M40 43 8 36" />,
  // 頭巾をかぶり、灯りを提げた行商人
  shop: (
    <path d="M22 6C13 6 10 14 10 23c0 8-3 13-5 19h28c-2-6-2-11-2-19 0-9-3-17-9-17zM15 23c0-6 3-10 6-10s6 4 6 10c-3 4-9 4-12 0zM19 21h.01M24 21h.01M40 17v6M36 23h8v11h-8zM40 27v3M31 22l9-5" />
  ),
  // 玉座
  boss: <path d="M14 42V14l-4-8 8 5 6-7 6 7 8-5-4 8v28M14 28h20M9 42V28h5M39 42V28h-5M7 42h34M24 13l3 4-3 4-3-4z" />,
}

/** 天空への地図のマスの絵 */
const FANTASY_NODES: Record<NodeType, ReactNode> = {
  ...SHARED_NODES,
  // 魔獣の爪跡
  battle: <path d="M12 6c0 14 4 26 12 36M23 5c0 13 3 23 10 32M34 6c0 9 2 16 7 23M6 16c1 9 4 17 9 24" />,
  // 星を刻んだ盾
  elite: <path d="M24 4 8 9v14c0 11 7 17 16 21 9-4 16-10 16-21V9zM24 13l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />,
  // 泉
  rest: <path d="M6 42h36M10 42c0-7 6-10 14-10s14 3 14 10M24 32V14M24 14c-2-8-12-9-14 0v6M24 14c2-8 12-9 14 0v6M24 14V6M10 25v1M38 25v1M17 20v4M31 20v4" />,
  // 魔法の薬瓶
  shop: <path d="M17 5h12M19 5v12L9 35c-2 4 1 8 5 8h18c4 0 7-4 5-8L27 17V5M14 28h18M19 35h.01M26 37h.01M38 7l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z" />,
  // 神殿
  boss: <path d="M4 18 24 5l20 13zM8 18v4h32v-4M12 22v16M20 22v16M28 22v16M36 22v16M7 38h34M4 43h40M24 11v3" />,
}

/** 荒野の地図のマスの絵 */
const WASTELAND_NODES: Record<NodeType, ReactNode> = {
  ...SHARED_NODES,
  // 交差した鉈
  battle: <path d="M6 6l22 24M6 6l2 10 14 18M42 6 20 30M42 6l-2 10-14 18M30 32l10 10M18 32 8 42M27 37l8-7M21 37l-8-7" />,
  // 装甲車
  elite: <path d="M4 34V24l6-6h28l6 8v8zM14 18v-6h14l4 6M14 14H2M18 36a5 5 0 1 1-10 0 5 5 0 0 1 10 0M40 36a5 5 0 1 1-10 0 5 5 0 0 1 10 0M20 26h16" />,
  // 天幕と、焚き火の煙
  rest: <path d="M4 40 20 12l16 28zM20 12l-3-5M20 12l3-5M14 40l6-12 6 12M2 40h44M42 32c4 3 2 8-1 8s-4-4-1-6zM41 26c-3-3 2-5 0-9" />,
  // ドラム缶と、積まれた品
  shop: <path d="M6 14c0-4 20-4 20 0v26c0 4-20 4-20 0zM6 14c0 4 20 4 20 0M6 23c0 4 20 4 20 0M6 32c0 4 20 4 20 0M30 26h14v16H30zM30 33h14M33 26v-8h8v8" />,
  // 鉄骨の冠
  boss: <path d="M8 36 4 10l9 9 5-13 6 11 6-11 5 13 9-9-4 26zM8 42h32M24 24v6M16 26v4M32 26v4" />,
}

const NODE_ART: Record<BaseWorld, Record<NodeType, ReactNode>> = {
  ocean: OCEAN_NODES,
  dungeon: DUNGEON_NODES,
  fantasy: FANTASY_NODES,
  wasteland: WASTELAND_NODES,
}

export function NodeArt({ type, world, className }: ArtProps & { type: NodeType; world: BaseWorld }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {NODE_ART[world][type]}
    </svg>
  )
}

/** 海図の羅針盤 */
export function CompassArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="#5b3d1f" strokeWidth="2" aria-hidden>
      <circle cx="50" cy="50" r="34" />
      <circle cx="50" cy="50" r="29" strokeDasharray="2 5" />
      <path d="m50 50 17-17M50 50 33 33M50 50l17 17M50 50 33 67" />
      <path d="m50 4 7 39 39 7-39 7-7 39-7-39-39-7 39-7z" fill="#e6d2a4" />
      <path d="M50 4v46l7-7zM96 50H50l7 7zM50 96V50l-7 7zM4 50h46l-7-7z" fill="#5b3d1f" />
    </svg>
  )
}

/** 宝箱。ふたは手前と裏側の2枚で、index.css が入れ替えて開いたように見せる */
export function ChestArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden>
      <ellipse cx="120" cy="186" rx="104" ry="10" fill="#000" opacity=".4" />
      <g className="chest-lid-back">
        <path d="M30 92c0-46 14-72 34-72h112c20 0 34 26 34 72z" fill="#4a2a16" stroke="#e8b84a" strokeWidth="6" />
        <path d="M46 88c0-34 10-52 24-52h100c14 0 24 18 24 52z" fill="#7a1f2e" />
      </g>
      <g className="chest-treasure">
        <ellipse cx="120" cy="92" rx="84" ry="20" fill="#fff3c4" />
        <g fill="#f5b54a" stroke="#a8701c" strokeWidth="2">
          <circle cx="66" cy="88" r="11" />
          <circle cx="94" cy="80" r="12" />
          <circle cx="126" cy="77" r="13" />
          <circle cx="156" cy="82" r="12" />
          <circle cx="178" cy="89" r="10" />
        </g>
      </g>
      <path d="M30 92h180l-8 90H38z" fill="#7d4a26" />
      <path d="M34 122h172M37 152h166" stroke="#5a3218" strokeWidth="4" />
      <path d="M30 92h180l-1.500 14h-177z" fill="#e8b84a" />
      <path d="M52 92h16l3 90H57zM172 92h16l-5 90h-14z" fill="#c8932f" />
      <g className="chest-lid-front">
        <path d="M26 92c0-48 18-70 42-70h104c24 0 42 22 42 70z" fill="#8f5730" />
        <path d="M32 66h176M46 42h148" stroke="#633919" strokeWidth="4" />
        <path d="M26 92c0-6 0-9 1-14h186c1 5 1 8 1 14z" fill="#e8b84a" />
        <path d="M52 92c0-36 4-56 14-69l14-1c-9 14-12 34-12 70zM188 92c0-36-4-56-14-69l-14-1c9 14 12 34 12 70z" fill="#c8932f" />
      </g>
      <path d="M104 84h32v26q0 12-16 16-16-4-16-16z" fill="#f5d27a" stroke="#8a5c17" strokeWidth="3" />
      <path d="M120 96a5 5 0 0 1 3 9l2 9h-10l2-9a5 5 0 0 1 3-9z" fill="#4a2a16" />
      <path className="chest-weed" d="M44 178q-6-14 2-22 0 8 6 10-2-10 6-14 0 14 4 26z" fill="#3f8f6d" />
    </svg>
  )
}
