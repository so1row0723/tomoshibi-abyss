import type { CSSProperties } from 'react'
import { hitAt } from '../fx/impact'
import { GAP_MS } from '../fx/timing'
import type { Popup } from '../game/types'
import { Ink, Tone } from './artParts'

/** 三脚に載った、右を狙う砲台 */
function TurretArt() {
  return (
    <svg viewBox="0 0 80 70" className="w-full overflow-visible" aria-hidden>
      <Tone id="dv-steel" c={['#e8f3ff', '#8fa8c0', '#44586e']} tilt />
      <Tone id="dv-brass" c={['#ffdf9f', '#c07a34', '#6a3a1a']} tilt />
      <Ink>
        <path d="M32 44 16 66h9l12-14 12 14h9L42 44z" fill="url(#dv-brass)" />
      </Ink>
      <g className="device-gun">
        <Ink>
          <path d="M44 18h28v9H44zM70 15h7v15h-7z" fill="url(#dv-steel)" />
          <path d="M14 24c0-14 34-18 38-2v14c0 12-38 12-38 0z" fill="url(#dv-steel)" />
          <path d="M14 34h38v6c-6 7-32 7-38 0z" fill="url(#dv-brass)" />
        </Ink>
        <circle cx="34" cy="25" r="5" fill="#5cb8ff" stroke="#0a0e16" strokeWidth="2.500" />
        <path d="M20 21c3-5 8-7 13-7M48 21h18" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".8" />
      </g>
      <path className="device-flash" d="M77 22l7-12 3 8 13-4-8 8 8 8-13-4-3 8z" fill="#bfe8ff" />
    </svg>
  )
}

/** 盾の印を付けて浮かぶ、2つの羽根のドローン */
function DroneArt() {
  return (
    <svg viewBox="0 0 80 56" className="w-full overflow-visible" aria-hidden>
      <Ink>
        <path d="M22 24 14 14M58 24l8-10" fill="none" />
        <path d="M2 12c0-5 26-5 26 0s-26 5-26 0zM52 12c0-5 26-5 26 0s-26 5-26 0z" fill="#bfe8ff" />
        <path d="M18 30c0-14 44-14 44 0 0 16-10 20-22 20s-22-4-22-20z" fill="url(#dv-steel)" />
        <path d="M40 24l10 3c0 10-3 15-10 18-7-3-10-8-10-18z" fill="#3f9bff" />
      </Ink>
      <path d="M36 30v6" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  )
}

/** 絵を並べるのはここまで。正しい数は、HPの下の印に出る */
const SHOWN = 3
const places = (count = 0) => Array.from({ length: Math.min(SHOWN, count) }, (_, i) => i)

/** プレイヤーのそばに置く、砲台とドローン。shots は、ターンの終わりに砲台が動いた手の popups（それ以外は空） */
export function Devices({ powers, shots }: { powers: Record<string, number>; shots: Popup[] }) {
  const fired = shots.flatMap((popup, i) => (popup.wide && !popup.joined && popup.by === undefined ? [hitAt(shots, i)] : []))
  const style = { '--delay': `${fired[0] ?? 0}ms`, '--shots': fired.length, '--gap': `${GAP_MS}ms` } as CSSProperties
  return (
    <div aria-hidden className="devices" style={style}>
      {places(powers['defense-drone']).map((i) => (
        <div key={`drone-${i}`} className="device device-drone" style={{ '--i': i } as CSSProperties}>
          <DroneArt />
        </div>
      ))}
      {places(powers['auto-turret']).map((i) => (
        <div key={`turret-${i}-${fired.length > 0 ? shots[0].id : ''}`} data-firing={fired.length > 0 || undefined} className="device device-turret" style={{ '--i': i } as CSSProperties}>
          <TurretArt />
        </div>
      ))}
    </div>
  )
}
