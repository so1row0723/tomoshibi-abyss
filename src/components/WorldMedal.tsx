import type { WorldType } from '../game/types'
import { MythicCrownShape } from './MythicCrownArt'
import { TrophyShape } from './TrophyArt'
import { WorldEmblem } from './World'

/** 特別な世界を制覇した証。lit でなければ、まだの印として影だけを出す */
export function WorldMedal({ world, lit = true }: { world: WorldType; lit?: boolean }) {
  if (world === 'odyssey') {
    return (
      <svg aria-hidden viewBox="-6 -8 92 112" className="badge-trophy overflow-visible">
        <TrophyShape lit={lit} />
      </svg>
    )
  }
  if (world === 'purgatory') {
    return (
      <svg aria-hidden viewBox="-6 -10 112 112" className="badge-trophy overflow-visible">
        <MythicCrownShape lit={lit} />
      </svg>
    )
  }
  return (
    <span aria-hidden className={`badge-medal relative inline-grid aspect-square place-items-center ${lit ? 'badge-medal-lit' : ''}`}>
      <svg viewBox="0 0 60 60" className="absolute inset-0 size-full">
        {/* 歯車の縁 */}
        <path
          d="M25 3h10l1.500 6 5.500 2.300 5.300-3.200 7 7-3.200 5.300L53.500 26l6 1.500v5L53.500 34l-2.400 5.600 3.200 5.300-7 7-5.300-3.200-5.500 2.300L35 57H25l-1.500-6-5.500-2.300-5.300 3.200-7-7 3.200-5.300L6.500 34l-6-1.500v-5l6-1.500 2.400-5.600-3.200-5.300 7-7L18 11.300 23.500 9z"
          fill={lit ? '#a8501c' : 'rgb(255 255 255 / 0.08)'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="30" r="18" fill={lit ? '#1c0c06' : 'none'} stroke="currentColor" strokeWidth="1.500" />
      </svg>
      <WorldEmblem id={world} className="relative size-1/2" />
    </span>
  )
}
