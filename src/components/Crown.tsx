import { clearKey, openWorlds, type Records } from '../game/records'
import type { RoleId } from '../game/types'
import { WORLD_COLOR } from './World'

/** 制覇の王冠。lit でなければ、まだの印として影だけを出す */
export function Crown({ lit = true, className = '' }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 20" className={`crown ${lit ? 'crown-lit' : ''} ${className}`} aria-hidden>
      <path d="M3 17 1.500 5l6 4.500L12 2l4.500 7.500 6-4.500L21 17z" />
    </svg>
  )
}

export const isCleared = ({ clears }: Records, role: RoleId, world: string) => (clears[clearKey(role, world)] ?? 0) > 0

/** 1つの役職が制覇した世界。世界ごとの色の王冠が並ぶ */
export function RoleCrowns({ records, role }: { records: Records; role: RoleId }) {
  const worlds = openWorlds(records)
  const done = worlds.filter(({ id }) => isCleared(records, role, id))
  return (
    <span
      role="img"
      aria-label={done.length > 0 ? `制覇：${done.map(({ name }) => name).join('、')}` : 'まだ制覇した世界はない'}
      className={`role-crowns ${done.length === worlds.length ? 'role-crowns-all' : ''}`}
    >
      {worlds.map(({ id }) => (
        <Crown key={id} lit={isCleared(records, role, id)} className={WORLD_COLOR[id]} />
      ))}
    </span>
  )
}
