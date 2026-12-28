import type { CSSProperties } from 'react'
import { hitAt } from '../fx/impact'
import type { Popup } from '../game/types'

const STAR = 'M24 2.500 30.600 16 45.500 18 34.700 28.400 37.400 43.200 24 36.100 10.600 43.200 13.300 28.400 2.500 18 17.400 16z'

/** 金色の星。残りの星屑スターと、カードのスター消費に共通で使う */
export function StarMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`star-mark ${className}`} aria-hidden>
      <path d={STAR} className="star-mark-body" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 8 28 18.500 16 24z" fill="#fff" opacity=".7" />
    </svg>
  )
}

/** カードの上に、エナジーの玉と並べて出すスター消費 */
export function StarCost({ cost, short }: { cost: number | 'all'; short: boolean }) {
  return (
    <span
      role="img"
      aria-label={`必要スター ${cost === 'all' ? 'すべて' : cost}${short ? '（足りない）' : ''}`}
      className={`card-star crisp tabular-nums ${short ? 'card-star-short' : ''}`}
    >
      <StarMark className="absolute inset-0 size-full" />
      <span className={`relative ${cost === 'all' ? 'card-star-all' : ''}`}>{cost === 'all' ? '全' : cost}</span>
    </span>
  )
}

interface Props {
  stars: number
  /** 指しているカードを使ったあとの数 */
  after: number
  /** 指しているカードに足りない数 */
  lacking: number
  popups: Popup[]
}

/** エナジーの宝珠の隣に置く、ためた星屑スターの数。ターンが終わっても減らない */
export function StarOrb({ stars, after, lacking, popups }: Props) {
  const change = after - stars
  return (
    <div
      role="img"
      aria-label={`星屑スター ${stars}`}
      title="星屑スター。ターンが終わっても消えない。カードの上の星の数字の分だけ使う"
      className={`star-orb ${stars > 0 ? '' : 'star-orb-empty'}`}
    >
      {(change !== 0 || lacking > 0) && (
        <span className={`preview-tag energy-change ${change > 0 ? 'preview-gain' : ''}`}>
          {lacking > 0 ? `あと${lacking}不足` : change > 0 ? `+${change}` : `−${-change}`}
        </span>
      )}
      <StarMark className="absolute inset-0 size-full" />
      {/* 数が変わるたびに弾む */}
      <span key={stars} className="star-count crisp animate-bump tabular-nums">
        {stars}
      </span>
      <span className="star-label crisp">スター</span>
      {/* 得た瞬間に、まわりから光の粒が吸い込まれる */}
      {popups.map(
        (popup, i) =>
          popup.tone === 'star' && (
            <span key={popup.id} aria-hidden className="star-gain" style={{ '--delay': `${hitAt(popups, i)}ms` } as CSSProperties}>
              <span className="star-flash" />
              {Array.from({ length: 10 }, (_, n) => (
                <i key={n} style={{ '--turn': `${n * 36 + (n % 3) * 9}deg`, '--late': `${(n % 5) * 35}ms`, '--far': `${2.6 + (n % 3) * 0.7}rem` } as CSSProperties} />
              ))}
            </span>
          ),
      )}
    </div>
  )
}
