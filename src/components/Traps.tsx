import type { CSSProperties } from 'react'
import { TRAPS } from '../data/traps'
import { describeTrap } from '../game/describe'
import type { TrapId, TrapState } from '../game/types'
import { Ink, Tone } from './artParts'
import { RichText } from './RichText'
import { Tooltip } from './Tooltip'

/** 口を開けたトラバサミ */
function BearTrapArt() {
  return (
    <svg viewBox="0 0 90 50" className="w-full overflow-visible" aria-hidden>
      <Tone id="tp-steel" c={['#f2f6ff', '#9aa8bf', '#4b566d']} tilt />
      <Ink>
        <path d="M6 32C10 14 26 6 45 6s35 8 39 26l-9-8-4 11-8-13-6 12-7-14-5 13-5-13-7 14-6-12-8 13-4-11z" fill="#66738b" />
        <ellipse cx="45" cy="36" rx="40" ry="10" fill="#39435a" />
        <ellipse cx="45" cy="35" rx="15" ry="4.500" fill="#ffcf3f" />
        <path d="M5 34c4 10 22 14 40 14s36-4 40-14l-8 3-5-9-7 12-7-10-7 12-6-11-6 11-7-12-7 10-7-12-5 9z" fill="url(#tp-steel)" />
      </Ink>
    </svg>
  )
}

/** 導火線に火の付いた煙玉 */
function SmokeBombArt() {
  return (
    <svg viewBox="0 0 90 62" className="w-full overflow-visible" aria-hidden>
      <Tone id="tp-bomb" c={['#a78be0', '#5a3d96', '#2a1a52']} tilt />
      <g className="trap-fume" fill="#cdbcf2" opacity=".75">
        <circle cx="22" cy="18" r="9" />
        <circle cx="12" cy="26" r="6" />
        <circle cx="33" cy="9" r="6" />
      </g>
      <Ink>
        <path d="M54 22c2-10 8-14 16-12" fill="none" stroke="#d8b06a" strokeWidth="5" />
        <circle cx="46" cy="41" r="19" fill="url(#tp-bomb)" />
        <path d="M46 31l4 7 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1z" fill="#ffcf3f" />
      </Ink>
      <path className="flame" d="M71 2l3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1z" fill="#ffb02e" />
    </svg>
  )
}

const ART: Record<TrapId, () => React.JSX.Element> = { bear: BearTrapArt, smoke: SmokeBombArt }

/** 主人公の足元に仕掛けてある罠。左から順に働く */
export function Traps({ traps }: { traps: TrapState[] }) {
  if (traps.length === 0) return null
  return (
    <div role="group" aria-label="仕掛けてある罠" className="traps">
      <span className="trap-label crisp">罠 設置中</span>
      {traps.map((trap, i) => {
        const Art = ART[trap.trap]
        return (
          <Tooltip key={trap.id} title={TRAPS[trap.trap].name} text={<RichText text={`${describeTrap(trap)}。`} />} className="trap">
            <span style={{ '--i': i } as CSSProperties}>
              <Art />
            </span>
          </Tooltip>
        )
      })}
    </div>
  )
}
