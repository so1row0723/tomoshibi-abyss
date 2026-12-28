import { type CSSProperties, useEffect, useState } from 'react'
import { themeOf } from '../data/themes'
import { ACT_LAYERS } from '../data/voyage'
import { realmOf } from '../data/worlds'
import { sfx } from '../fx/sound'
import { ACT_TITLE_MS } from '../fx/timing'
import type { WorldType } from '../game/types'

/** 幕の初めに、海図の上に重ねる章タイトル。しばらくすると消え、押せばすぐ消える */
export function ActTitle({ act, worldType }: { act: number; worldType: WorldType }) {
  const [open, setOpen] = useState(true)
  const { world } = realmOf(worldType, act)
  useEffect(() => {
    sfx[({ ocean: 'wave', dungeon: 'steps', fantasy: 'breeze', wasteland: 'gust' } as const)[world]]()
    const timer = setTimeout(() => setOpen(false), ACT_TITLE_MS)
    return () => clearTimeout(timer)
  }, [world])
  if (!open) return null
  const { name, text } = themeOf(worldType, act).acts[act]
  const first = act * ACT_LAYERS + 1
  return (
    <button className="act-title" style={{ '--act-time': `${ACT_TITLE_MS}ms` } as CSSProperties} onClick={() => setOpen(false)}>
      <span role="status" className="act-title-body">
        <span className="act-title-number">第{act + 1}幕</span>
        <span className="act-title-line" aria-hidden />
        <span className="act-title-name font-display">{name}</span>
        <span className="act-title-line" aria-hidden />
        <span className="act-title-text">{text}</span>
        <span className="act-title-layers">
          {first}〜{first + ACT_LAYERS - 1}階層
        </span>
      </span>
    </button>
  )
}
