import type { BaseWorld, EventDef } from '../../game/types'
import { DUNGEON_EVENTS } from './dungeon'
import { FANTASY_EVENTS } from './fantasy'
import { OCEAN_EVENTS } from './ocean'
import { WASTELAND_EVENTS } from './wasteland'

/**
 * 「未知の遭遇」で起きるイベント。増やすときは世界ごとのファイルに書き足し、
 * components/EventArt.tsx に同じ id で絵を描く。代償が払えず何も選べないときは、
 * 選ばずに立ち去れるので、すべてを代償つきにしてもよい。
 */
export const EVENT_POOLS: Record<BaseWorld, EventDef[]> = {
  ocean: OCEAN_EVENTS,
  dungeon: DUNGEON_EVENTS,
  fantasy: FANTASY_EVENTS,
  wasteland: WASTELAND_EVENTS,
}

export const EVENTS: Record<string, EventDef> = Object.fromEntries(
  Object.values(EVENT_POOLS)
    .flat()
    .map((event) => [event.id, event]),
)
