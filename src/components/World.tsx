import type { ReactNode } from 'react'
import { WORLDS } from '../data/worlds'
import type { WorldDef, WorldType } from '../game/types'
import { Tooltip } from './Tooltip'

/** 世界の紋章と、世界ごとの色 */
const EMBLEMS: Record<WorldType, ReactNode> = {
  ocean: <path d="M3 27q5-5 10 0t11 0 11 0 10 0M3 36q5-5 10 0t11 0 11 0 10 0M9 20C12 8 25 4 34 11c-7-1-11 3-9 9" />,
  dungeon: <path d="M6 42V22C6 11 14 5 24 5s18 6 18 17v20zM15 42V25c0-6 4-9 9-9s9 3 9 9v17M6 24h9M33 24h9M10 11l7 7M38 11l-7 7M24 5v11M15 36h6v-5h6v-5h5" />,
  fantasy: <path d="M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM39 6v7M35.500 9.500h7M9 35v7M5.500 38.500h7" />,
  // 放射能の標識
  wasteland: (
    <>
      <circle cx="24" cy="24" r="20" />
      <path d="M24 24 17 12a14 14 0 0 1 14 0zM24 24h14a14 14 0 0 1-7 12zM24 24l-7 12a14 14 0 0 1-7-12z" fill="currentColor" strokeWidth="1.500" />
      <circle cx="24" cy="24" r="4" fill="#1c0c06" strokeWidth="2" />
    </>
  ),
  // 渦巻く銀河
  odyssey: (
    <>
      <circle cx="24" cy="24" r="3" fill="currentColor" />
      <path d="M24 17c8-4 15 3 12 11-4 10-20 12-27 3C2 19 12 5 27 5M24 31c-7 4-14-1-13-9C13 12 28 9 36 15c9 8 4 24-10 28" />
      <path d="M41 7h.01M7 40h.01M43 39h.01M8 9h.01" strokeWidth="4" />
    </>
  ),
  // 炎を背負った髑髏
  purgatory: (
    <>
      <path d="M9 27C5 17 13 13 13 4c6 3 7 7 8 10 1-4 3-7 4-11 5 4 6 8 6 12 2-1 4-4 4-7 6 6 6 13 3 19" />
      <path d="M24 18c-9 0-14 6-14 13 0 5 2 7 5 9v5h18v-5c3-2 5-4 5-9 0-7-5-13-14-13zM21 45v-4M27 45v-4" />
      <path d="M18.500 31h.01M29.500 31h.01" strokeWidth="7" />
    </>
  ),
}

export const WORLD_COLOR: Record<WorldType, string> = {
  ocean: 'text-shield',
  dungeon: 'text-curse',
  fantasy: 'text-[#ffb3dc]',
  wasteland: 'text-[#ffa94a]',
  odyssey: 'text-[#84f0dc]',
  purgatory: 'text-[#ff6a4a]',
}

export function WorldEmblem({ id, className }: { id: WorldType; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {EMBLEMS[id]}
    </svg>
  )
}

/** メリットとデメリット。ゲート・バッジ・遊び方で共用する */
export function WorldRuleList({ world }: { world: WorldDef }) {
  if (!world.merit && !world.demerit) return <span className="block">特別なルールはありません。</span>
  return (
    <>
      <span className="block">
        <b className="text-kelp">メリット</b>
        <br />
        {world.merit}
      </span>
      <span className="mt-1 block">
        <b className="text-coral">デメリット</b>
        <br />
        {world.demerit}
      </span>
    </>
  )
}

/** 画面上部に常に出る、今いる世界の印。触れるとルールが出る */
export function WorldBadge({ worldType }: { worldType: WorldType }) {
  const world = WORLDS[worldType]
  return (
    <Tooltip title={world.name} text={<WorldRuleList world={world} />} className={`shrink-0 ${WORLD_COLOR[worldType]}`}>
      <span className="flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border border-current bg-black/40 font-bold lg:px-3">
        <WorldEmblem id={worldType} className="size-5" />
        <span className="hidden lg:inline">{world.route ? world.short : world.name}</span>
      </span>
    </Tooltip>
  )
}
