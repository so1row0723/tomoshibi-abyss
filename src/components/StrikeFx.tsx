/** 当たった瞬間に絵へ重ねるSVG。中心が (0,0)、絵の端がおよそ ±70。動きと色は strike.css */

import type { CSSProperties, ReactNode } from 'react'
import { isHeavy } from '../fx/impact'
import type { Popup } from '../game/types'

/** 中心から放射状に伸びる、とがった火花 */
function spikes(count: number, inner: number, outer: number, width: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.16
    const reach = outer * (i % 2 ? 0.62 : 1)
    const at = (r: number, side = 0) =>
      `${(Math.cos(angle) * r - Math.sin(angle) * side).toFixed(1)} ${(Math.sin(angle) * r + Math.cos(angle) * side).toFixed(1)}`
    const middle = inner + (reach - inner) * 0.3
    return `M${at(inner)}L${at(middle, width)}L${at(reach)}L${at(middle, -width)}z`
  }).join('')
}
const SPARKS = spikes(11, 22, 92, 3.4)
const STAR = spikes(8, 0, 40, 6)

const Layer = ({ name, children }: { name: string; children: ReactNode }) => (
  <svg viewBox="-100 -100 200 200" className={`fx-layer ${name}`}>
    {children}
  </svg>
)

const Sparks = () => (
  <>
    <Layer name="fx-sparks">
      <path d={SPARKS} className="fx-tint" />
    </Layer>
    <Layer name="fx-star">
      <path d={STAR} fill="#fff" />
    </Layer>
  </>
)

/** 当たった所から飛び散る、小さな光の粒。向きと距離は、1発ごとに変わる */
function Chips({ popup }: { popup: Popup }) {
  const heavy = isHeavy(popup)
  return Array.from({ length: heavy ? 14 : 8 }, (_, i) => {
    const angle = (i * 137.5 + popup.id * 47) % 360
    const far = (heavy ? 92 : 60) + ((i * 53 + popup.id * 29) % 58)
    return <i key={i} className="fx-chip" style={{ '--turn': `${angle}deg`, '--far': `${far}px`, '--size': heavy ? 1.5 : 1 } as CSSProperties} />
  })
}

/** 続けて斬るたびに、太刀筋の向きを変える */
const CUTS = [-24, 38, -62, 12, 74]

/** 鋭い三日月の太刀筋 */
function Slash({ popup, order }: { popup: Popup; order: number }) {
  const size = 0.9 + Math.min(0.5, popup.amount * 0.018)
  // 敵の攻撃は右から左へ斬る
  const flip = typeof popup.unit === 'number' ? 1 : -1
  return (
    <div className="absolute inset-0" style={{ transform: `scale(${size * flip}, ${size}) rotate(${CUTS[order % CUTS.length]}deg)` }}>
      <Layer name="fx-slash">
        <path className="fx-tint" d="M-98 44C-62-34 34-74 99-34 44-46-28-14-98 44z" />
        <path fill="#fff" d="M-84 31C-46-30 34-62 92-35 40-41-26-16-84 31z" />
      </Layer>
      <Layer name="fx-slash fx-slash-late">
        <path className="fx-tint" d="M-70 58C-38 12 26-20 78-4 32-6-20 16-70 58z" opacity=".8" />
      </Layer>
      <Sparks />
    </div>
  )
}

/** 全体攻撃。敵の並びの端から端までを走る、横一閃の太刀筋 */
export const WideSlash = () => (
  <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="fx-wide">
    <path className="fx-tint" d="M0 92C110 24 290 10 400 40 300 34 130 56 0 92z" />
    <path fill="#fff" d="M18 82C120 32 290 18 388 38 290 32 140 48 18 82z" />
    <path className="fx-tint" d="M40 104C150 66 280 56 372 66 270 68 150 82 40 104z" opacity=".7" />
  </svg>
)

/** 盾で受け止めた六角の光と、青い火花 */
const Parry = () => (
  <>
    <Layer name="fx-parry">
      <path className="fx-line" d="M0-62 54-31V31L0 62-54 31V-31z" strokeWidth="6" fill="rgb(90 190 255 / .25)" />
      <path className="fx-line" d="M0-40 35-20V20L0 40-35 20V-20z" strokeWidth="2.5" fill="none" opacity=".8" />
    </Layer>
    <Sparks />
  </>
)

const DROPS = [
  [-64, -48, 1],
  [-30, -76, 0.8],
  [12, -84, 1.1],
  [48, -62, 0.75],
  [74, -28, 1],
  [-82, -8, 0.7],
  [62, 22, 0.6],
  [-52, 26, 0.65],
]

/** 毒や呪いの飛沫と、足元に広がる波紋 */
const Splash = () => (
  <>
    {[0, 1].map((i) => (
      <Layer key={i} name={`fx-ripple ${i ? 'fx-ripple-late' : ''}`}>
        <ellipse className="fx-line" cx="0" cy="58" rx="78" ry="20" fill="none" strokeWidth={i ? 3 : 6} />
      </Layer>
    ))}
    <Layer name="fx-splat">
      <path
        className="fx-tint"
        d="M-6-44C6-24 14-34 28-42 24-24 34-20 50-18 34-6 40 4 48 18 30 14 24 20 18 40 8 24-4 24-16 40-18 22-28 18-46 20-34 6-38-4-50-16-32-16-26-24-28-40-16-30-10-28-6-44z"
      />
      <path d="M-14-8q12-14 26-4" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
    </Layer>
    {DROPS.map(([x, y, size], i) => (
      <svg
        key={i}
        viewBox="-100 -100 200 200"
        className="fx-layer fx-drop"
        style={{ '--x': `${x / 2}%`, '--y': `${y / 2}%` } as CSSProperties}
      >
        <g transform={`rotate(${(Math.atan2(y, x) * 180) / Math.PI + 90}) scale(${size})`}>
          <path className="fx-tint" d="M0-17C7-6 10 0 10 6A10 10 0 0 1-10 6C-10 0-7-6 0-17z" />
          <circle cx="-3" cy="5" r="3" fill="#fff" opacity=".8" />
        </g>
      </svg>
    ))}
  </>
)

/** 足元から立ち上がる光の輪。shield を付けると、体を包む青いバリアになる */
const Halo = ({ shield }: { shield?: boolean }) => (
  <>
    {shield && (
      <Layer name="fx-dome">
        <path className="fx-line" d="M-74 58C-84-20-46-84 0-84S84-20 74 58C40 76-40 76-74 58z" fill="rgb(70 170 255 / .22)" strokeWidth="4" />
        <path className="fx-line" d="M0-52 22-39V-14L0-1-22-14V-39zM-22-14V11L0 24 22 11V-14M-22-39-46-50M22-39 46-50M-22 11-50 26M22 11 50 26M0 24V52" fill="none" strokeWidth="2.5" opacity=".75" />
        <path d="M-56 10C-58-24-44-54-24-66" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      </Layer>
    )}
    {[0, 1].map((i) => (
      <Layer key={i} name={`fx-halo ${i ? 'fx-halo-late' : ''}`}>
        <ellipse className="fx-line" cx="0" cy="50" rx="80" ry="22" fill="none" strokeWidth="8" />
        <ellipse cx="0" cy="50" rx="80" ry="22" fill="none" stroke="#fff" strokeWidth="2.5" />
      </Layer>
    ))}
  </>
)

const TWINKLES = [[-34, 8], [30, 14], [-14, -22], [18, -30], [-42, -18], [44, -12], [2, 22], [-26, -40], [36, -42]]

/** 体のまわりで、星がまたたきながら昇っていく */
const Twinkles = () =>
  TWINKLES.map(([x, y], i) => (
    <svg
      key={i}
      viewBox="-100 -100 200 200"
      className="fx-layer fx-twinkle"
      style={{ '--x': `${x}%`, '--y': `${y}%`, '--late': `${(i % 5) * 45}ms` } as CSSProperties}
    >
      <path className="fx-tint" d="M0-24 5-6 24 0 5 6 0 24-5 6-24 0-5-6z" />
      <path fill="#fff" d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3z" />
    </svg>
  ))

const SOULS = [[-26, 10], [20, 16], [4, -20], [-14, -30], [30, -12], [-34, -8], [12, 28], [-4, 4]]

/** 破滅。黒い渦が体を包み、髑髏が浮かんで、紫の魂が吸い取られていく */
const Reap = () => (
  <>
    <Layer name="fx-reap-dark">
      <circle r="78" fill="#0c0216" opacity=".82" />
      <g fill="none" className="fx-line" strokeWidth="7">
        <path d="M0-88C52-84 84-44 78 6M76 44C44 88-14 96-54 64M-80 34C-98-20-66-72-24-82" />
        <path d="M0-62C36-58 58-30 54 6M50 32C28 62-12 66-38 44M-56 22C-66-14-46-50-16-58" strokeWidth="4" stroke="#f0c9ff" />
      </g>
    </Layer>
    {SOULS.map(([x, y], i) => (
      <svg
        key={i}
        viewBox="-100 -100 200 200"
        className="fx-layer fx-soul"
        style={{ '--x': `${x}%`, '--y': `${y}%`, '--late': `${150 + i * 55}ms` } as CSSProperties}
      >
        <path className="fx-tint" d="M-18 0C-18-22 14-26 20-4 24 12 44 8 60 22 38 30 14 28 0 20-12 14-18 10-18 0z" />
        <path fill="#fff" d="M-9 0C-9-12 8-14 11-3 13 6 22 7 30 13 16 15 4 14-2 10-7 7-9 5-9 0z" opacity=".85" />
      </svg>
    ))}
    <Layer name="fx-reap-skull">
      <path d="M0-58C-36-58-56-34-56-4-56 14-46 26-32 34V56H32V34C46 26 56 14 56-4 56-34 36-58 0-58z" fill="#ecd2ff" className="fx-line" strokeWidth="6" />
      <path d="M-36-8-10 2-14 20-34 16zM36-8 10 2 14 20 34 16zM0 22-7 34H7zM-14 44V56M0 44V56M14 44V56" fill="#1a0529" stroke="#1a0529" strokeWidth="5" strokeLinejoin="round" />
    </Layer>
  </>
)

const SUITS = [
  // スペード・ハート・ダイヤ・クラブ
  'M0-20C6-10 18-4 16 6 14 14 5 13 2 8 2 14 4 18 8 20H-8C-4 18-2 14-2 8-5 13-14 14-16 6-18-4-6-10 0-20z',
  'M0 19C-6 11-19 4-18-7-17-17-4-18 0-8 4-18 17-17 18-7 19 4 6 11 0 19z',
  'M0-21 14 0 0 21-14 0z',
  'M0-20a9 9 0 0 1 8 13 9 9 0 1 1-5 13c0 6 2 11 5 13H-8C-5 17-3 12-3 6a9 9 0 1 1-5-13 9 9 0 0 1 8-13z',
]
const FLOURISH = [[-34, -26], [30, -32], [-14, -42], [40, 2], [-42, 8], [14, -14], [-22, 22], [26, 26]]

/** 道化師の仕掛け。トランプの印が、くるくる回りながら舞い散る */
const Flourish = () =>
  FLOURISH.map(([x, y], i) => (
    <svg key={i} viewBox="-100 -100 200 200" className="fx-layer fx-suit" style={{ '--x': `${x}%`, '--y': `${y}%`, '--late': `${(i % 4) * 30}ms` } as CSSProperties}>
      <path d={SUITS[i % 4]} fill={i % 4 === 1 || i % 4 === 2 ? '#ff4f7b' : '#fff4c8'} stroke="#2a1038" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  ))

const JAW = 'M-84 0C-80-44-44-66 0-66S80-44 84 0L70 26 56 0 42 26 28 0 14 26 0 0-14 26-28 0-42 26-56 0-70 26z'

/** 噛み合う罠の顎 */
const Jaws = () => (
  <>
    <Layer name="fx-jaw">
      <path d={JAW} fill="#cfd8e6" stroke="#161a26" strokeWidth="6" strokeLinejoin="round" />
      <path d="M-66-10C-58-38-30-52 0-52" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </Layer>
    <Layer name="fx-jaw fx-jaw-low">
      <path d={JAW} transform="translate(14 0) scale(1 -1)" fill="#8e9bb0" stroke="#161a26" strokeWidth="6" strokeLinejoin="round" />
    </Layer>
    <Sparks />
  </>
)

const PUFFS = [[-30, 10, 46], [26, 14, 44], [-4, -14, 54], [-44, -20, 34], [42, -22, 36], [6, 34, 40]]

/** 攻撃をすり抜けた煙 */
const Smoke = () => (
  <Layer name="fx-smoke">
    {PUFFS.map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#cdbcf2' : '#8f7cc4'} opacity=".62" />
    ))}
  </Layer>
)

const RAYS = spikes(17, 34, 100, 4.5)

/** ヒーロー覚醒。足元から緑の炎が噴き上がり、背中から光が放たれる */
const Awakening = () => (
  <>
    <Layer name="fx-awaken-rays">
      <path d={RAYS} className="fx-tint" />
    </Layer>
    <Layer name="fx-awaken-pillar">
      <path className="fx-tint" opacity=".5" d="M-62 78C-86 34-60 14-66-26-46-10-44-2-40-24-38-58-16-66-10-104 12-78 6-62 26-40 34-50 32-62 32-72 58-44 44-18 56 0 64-10 64-16 66-24 84 16 78 50 62 78 30 92-30 92-62 78z" />
      <path fill="#e9ffd6" opacity=".55" d="M-34 78C-52 44-32 30-34 0-20 10-20 14-16-4-14-26-2-36 2-60 14-40 10-28 20-14 28-20 28-28 28-34 42-12 34 4 40 18 46 14 46 8 46 4 54 34 48 58 36 78 16 86-16 86-34 78z" />
    </Layer>
    <Halo />
    <Twinkles />
  </>
)

/** order は、この1手でこの相手に起きた何番目の出来事か */
export function StrikeFx({ popup, order }: { popup: Popup; order: number }) {
  const { tone } = popup
  return (
    <div className={`fx-one fx-${tone === 'star' ? 'star-gain' : tone} ${typeof popup.unit === 'number' ? '' : 'fx-on-player'}`}>
      {tone === 'damage' && (popup.wide ? <Sparks /> : <Slash popup={popup} order={order} />)}
      {tone === 'damage' && typeof popup.unit === 'number' && popup.amount > 0 && <Chips popup={popup} />}
      {tone === 'guard' && <Parry />}
      {(tone === 'star' || tone === 'forge' || tone === 'whet') && <Twinkles />}
      {(tone === 'forge' || tone === 'whet' || tone === 'slice') && <Sparks />}
      {tone === 'summon' && (
        <>
          <Halo />
          <Twinkles />
        </>
      )}
      {tone === 'reap' && <Reap />}
      {(tone === 'trick' || tone === 'snip') && <Flourish />}
      {tone === 'snap' && <Jaws />}
      {tone === 'awaken' && <Awakening />}
      {tone === 'miss' && <Smoke />}
      {(tone === 'poison' || tone === 'debuff') && <Splash />}
      {(tone === 'block' || tone === 'buff' || tone === 'heal') && <Halo shield={tone === 'block'} />}
    </div>
  )
}
