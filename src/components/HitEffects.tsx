import { type CSSProperties, useState } from 'react'
import { hitAt, isHeavy, isHurt } from '../fx/impact'
import { reducedMotion } from '../fx/timing'
import type { Popup, UnitRef } from '../game/types'
import { StrikeFx, WideSlash } from './StrikeFx'

const TONE: Record<Popup['tone'], string> = {
  damage: 'text-coral',
  guard: 'text-shield italic',
  poison: 'text-venom',
  heal: 'text-kelp',
  block: 'text-shield',
  buff: 'text-lamp',
  debuff: 'text-kelp',
  cost: 'text-coral',
  star: 'text-[#ffe27a]',
  forge: 'text-[#bfe9ff]',
  whet: 'text-[#ffe27a]',
  summon: 'text-[#a8ecff]',
  reap: 'popup-reap',
  trick: 'text-[#ffe27a]',
  snip: 'text-[#e9f3ff]',
  slice: 'text-[#e9f3ff]',
  snap: 'popup-snap',
  miss: 'popup-miss',
  awaken: 'popup-awaken',
  soul: '',
}

/** 連続攻撃の数字が重ならないように、1発ごとに飛び出す場所を変える */
const SCATTER = [
  [0, 0],
  [46, -24],
  [-44, -38],
  [28, -66],
  [-30, -84],
]

/** 続けてカードを使っても、前の演出を最後まで見せる手数 */
const KEPT = 4

function fontSize(popup: Popup) {
  const { tone, amount } = popup
  if (isHeavy(popup)) return Math.min(86, 46 + amount * 1.5)
  if (tone === 'damage') return Math.min(68, 32 + amount * 1.6) + (isHurt(popup) ? 12 : 0)
  if (tone === 'guard' || tone === 'poison' || tone === 'heal' || tone === 'cost') return 30
  if (tone === 'reap') return 58
  if (tone === 'star' || tone === 'forge' || tone === 'whet') return 25
  if (tone === 'summon') return 21
  if (tone === 'snap') return 46
  if (tone === 'miss') return 50
  if (tone === 'awaken') return 27
  if (tone === 'trick' || tone === 'snip') return 24
  // 割れる数字のほうを大きく見せるので、文は控えめにする
  if (tone === 'slice') return Math.min(30, 22 + amount * 0.2)
  return 18
}

const isHit = ({ tone }: Popup) => tone === 'damage' || tone === 'guard'

function PopupText({ popup, delay, at }: { popup: Popup; delay: string; at?: number[] }) {
  return (
    <span
      style={{ animationDelay: delay, fontSize: fontSize(popup), ...(at && { translate: `calc(${at[0]}px - 50%) calc(${at[1]}px - 50%)` }) }}
      className={`popup animate-popup leading-none font-black whitespace-nowrap [text-shadow:0_2px_0_black,0_0_10px_black] ${at ? 'absolute' : ''} ${isHurt(popup) ? 'popup-hurt' : TONE[popup.tone]}`}
    >
      {popup.text}
    </span>
  )
}

/** 弾き飛ぶ先。[横, 高さ]。1発ごとに向きを変えて、連続攻撃の数字を散らす */
const FLINGS = [
  [66, 84],
  [-54, 100],
  [98, 62],
  [-88, 74],
  [30, 116],
]

/** 敵に当たった数字。横は一定の速さ、縦は跳ねて落ちる動きに分けると、放物線になる */
function FlungText({ popup, delay, order }: { popup: Popup; delay: string; order: number }) {
  const [x, y] = FLINGS[order % FLINGS.length]
  return (
    <span className="popup-fling" style={{ '--delay': delay, '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
      <span
        style={{ fontSize: fontSize(popup) }}
        className={`popup-hop leading-none font-black whitespace-nowrap ${isHeavy(popup) ? 'popup-heavy' : `popup-light ${popup.tone === 'damage' ? '' : TONE[popup.tone]}`}`}
      >
        {popup.text}
      </span>
    </span>
  )
}

/** 1手の分の演出 */
function Batch({ popups, unit }: { popups: Popup[]; unit: UnitRef }) {
  const mine = popups.map((popup, i) => ({ popup, delay: `${hitAt(popups, i)}ms` })).filter((e) => e.popup.unit === unit)
  const hits = mine.filter((e) => isHit(e.popup))
  const notes = mine.filter((e) => !isHit(e.popup))
  return (
    <>
      <div className="fx">
        {mine.map(({ popup, delay }, i) => (
          <div key={popup.id} style={{ '--delay': delay } as CSSProperties}>
            <StrikeFx popup={popup} order={i} />
          </div>
        ))}
      </div>
      <div className="absolute top-1/2 left-1/2 z-20">
        {hits.map(({ popup, delay }, i) =>
          unit === 'player' || reducedMotion() ? (
            <PopupText key={popup.id} popup={popup} delay={delay} at={SCATTER[i % SCATTER.length]} />
          ) : (
            <FlungText key={popup.id} popup={popup} delay={delay} order={i} />
          ),
        )}
        <div className={`absolute flex -translate-x-1/2 flex-col items-center ${hits.length > 0 ? 'top-6' : '-translate-y-1/2'}`}>
          {notes.map(({ popup, delay }) => (
            <PopupText key={popup.id} popup={popup} delay={delay} />
          ))}
        </div>
      </div>
    </>
  )
}

/** 今の手と、まだ演出が続いているかもしれない前の手 */
function useRecent(popups: Popup[]) {
  const [recent, setRecent] = useState([popups])
  if (recent.at(-1) !== popups) setRecent([...recent, popups].slice(reducedMotion() ? -1 : -KEPT))
  return recent
}

/** 全体攻撃の横一閃。敵の並び全体に重ねる */
export function WideSlashes({ popups }: { popups: Popup[] }) {
  return (
    <div aria-hidden className="fx-row fx-damage">
      {useRecent(popups).flatMap((batch) =>
        batch.map(
          (popup, i) =>
            popup.wide &&
            !popup.joined && (
              <div key={popup.id} style={{ '--delay': `${hitAt(batch, i)}ms` } as CSSProperties}>
                <WideSlash />
              </div>
            ),
        ),
      )}
    </div>
  )
}

/** 当たった場所に出るエフェクトと数字。位置の基準になる relative な親の中に置く。 */
export function HitEffects({ popups, unit }: { popups: Popup[]; unit: UnitRef }) {
  const recent = useRecent(popups)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      {recent.map((batch) => batch.length > 0 && <Batch key={batch[0].id} popups={batch} unit={unit} />)}
    </div>
  )
}
