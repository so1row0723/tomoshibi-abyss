import type { CSSProperties } from 'react'
import type { EnemyLook } from './artParts'
import { DUNGEON_ENEMY_ART } from './dungeonEnemyArt'
import { FANTASY_ENEMY_ART } from './fantasyEnemyArt'
import { OCEAN_ENEMY_ART } from './oceanEnemyArt'
import { ODYSSEY_ENEMY_ART } from './odysseyEnemyArt'
import { WASTELAND_ENEMY_ART } from './wastelandEnemyArt'

const LOOKS: Record<string, EnemyLook | undefined> = { ...OCEAN_ENEMY_ART, ...DUNGEON_ENEMY_ART, ...FANTASY_ENEMY_ART, ...WASTELAND_ENEMY_ART, ...ODYSSEY_ENEMY_ART }

/** 敵の絵と、大きさ・待機の動き */
export const enemyLook = (id: string) => LOOKS[id]

export function EnemyArt({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  const look = LOOKS[id]
  return (
    <svg
      viewBox={look?.size === 'boss' ? '0 0 320 250' : '0 0 240 220'}
      className={`overflow-visible ${className ?? ''}`}
      style={style}
      aria-hidden
    >
      {look?.art}
    </svg>
  )
}
